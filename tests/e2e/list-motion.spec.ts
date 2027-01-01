import { test, expect, type Page } from "@playwright/test";
import {
  testId,
  clearLocalStorage,
  makeNote,
  seedLocalStorage,
} from "./helpers";

interface Box {
  x: number;
  y: number;
}

const card = (page: Page, id: string) =>
  page.locator(testId(`note-card-${id}`));

async function open(page: Page, count = 3) {
  const now = Date.now();
  const notes = Array.from({ length: count }, (_, index) =>
    makeNote({
      id: `n${index}`,
      text: `<p>Note number ${index}</p>`,
      updatedAt: now - (index + 1) * 60_000,
    }),
  );
  await seedLocalStorage(page, {
    notes: Object.fromEntries(notes.map((note) => [note.id, note])),
    folders: [],
  });
  await page.reload();
  await expect(card(page, "n0")).toBeVisible();
  // The animation engine loads on its own after the first paint.
  await page.waitForLoadState("networkidle");
}

// Records where a card is on every frame until stopRecording.
const startRecording = (page: Page, id: string) =>
  page.evaluate(
    (selector) => {
      const state = { boxes: [] as Box[], on: true };
      Object.assign(window, { recording: state });
      const tick = () => {
        const rect = document.querySelector(selector)?.getBoundingClientRect();
        if (rect) {
          state.boxes.push({ x: Math.round(rect.x), y: Math.round(rect.y) });
        }
        if (state.on) requestAnimationFrame(tick);
      };
      tick();
    },
    testId(`note-card-${id}`),
  );

const stopRecording = (page: Page): Promise<Box[]> =>
  page.evaluate(() => {
    const { recording } = window as unknown as {
      recording: { boxes: Box[]; on: boolean };
    };
    recording.on = false;
    return recording.boxes;
  });

async function recordEditOfLastNote(page: Page) {
  const top = (await card(page, "n0").boundingBox())!.y;
  const start = (await card(page, "n2").boundingBox())!.y;
  await card(page, "n2").click();
  await page.locator(".ProseMirror").click();
  await startRecording(page, "n2");
  await page.keyboard.type("x");
  await expect
    .poll(async () => (await card(page, "n2").boundingBox())!.y)
    .toBeCloseTo(top, 0);
  const boxes = await stopRecording(page);
  return boxes.filter(({ y }) => y > top + 1 && y < start - 1);
}

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await clearLocalStorage(page);
});

test("an edited note slides to the top of the list", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "The phone hides the list while editing");
  await open(page);

  expect((await recordEditOfLastNote(page)).length).toBeGreaterThan(0);
});

test("with reduced motion an edited note moves at once", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "The phone hides the list while editing");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page);

  expect(await recordEditOfLastNote(page)).toEqual([]);
});

test("search results change at once", async ({ page }) => {
  await open(page);
  const cards = page.locator('[data-testid^="note-card-"]');

  await page.locator(testId("notes-search-input")).fill("number 1");
  expect(await cards.count()).toBe(1);

  await page.locator(testId("notes-search-input")).fill("");
  expect(await cards.count()).toBe(3);
});

test("a swiped note leaves in the direction of the swipe", async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, "Phone only");
  await open(page);
  const box = (await card(page, "n1").boundingBox())!;
  const from = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  const client = await page.context().newCDPSession(page);
  const touch = (type: "touchStart" | "touchMove" | "touchEnd", x = 0) =>
    client.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: type === "touchEnd" ? [] : [{ x, y: from.y }],
    });

  await touch("touchStart", from.x);
  for (let step = 1; step <= 10; step++) {
    await touch("touchMove", from.x - 14 * step);
  }
  await expect
    .poll(async () => (await card(page, "n1").boundingBox())!.x)
    .toBeLessThan(box.x - 100);
  await startRecording(page, "n1");
  await touch("touchEnd");
  await expect(card(page, "n1")).toHaveCount(0);

  const boxes = await stopRecording(page);
  expect(Math.max(...boxes.map(({ x }) => x))).toBeLessThan(box.x - 90);

  // Undo puts it back in place, not where the swipe left it.
  await page.locator(testId("undo-trash-btn")).click();
  await expect
    .poll(async () => (await card(page, "n1").boundingBox())?.x)
    .toBe(box.x);
});

test("trashing in a scrolled list keeps the note in place while it fades", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "Uses the card menu");
  await open(page, 20);
  await card(page, "n12").scrollIntoViewIfNeeded();
  await card(page, "n12").hover();
  await page.locator(testId("three-dot-btn-n12")).click();
  const before = (await card(page, "n12").boundingBox())!;

  await startRecording(page, "n12");
  await page.locator(testId("trash-btn-n12")).click();
  await expect(card(page, "n12")).toHaveCount(0);

  for (const { x, y } of await stopRecording(page)) {
    expect(Math.abs(x - before.x)).toBeLessThanOrEqual(1);
    expect(Math.abs(y - before.y)).toBeLessThanOrEqual(1);
  }
});
