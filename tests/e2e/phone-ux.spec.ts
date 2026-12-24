import { test, expect, type Page } from "@playwright/test";
import {
  testId,
  clearLocalStorage,
  clickNav,
  makeFolder,
  makeNote,
  seedLocalStorage,
  type SeedNote,
} from "./helpers";

test.beforeEach(async ({ page, isMobile }) => {
  test.skip(!isMobile, "Phone only");
  await page.goto("/");
  await clearLocalStorage(page);
});

const storedNote = (page: Page, id: string): Promise<SeedNote> =>
  page.evaluate(
    (noteId) => JSON.parse(localStorage.getItem("notes") ?? "{}")[noteId],
    id,
  );

// Real touch input, so the browser also decides between scrolling and swiping.
async function touchDrag(
  page: Page,
  from: { x: number; y: number },
  delta: { x: number; y: number },
) {
  const client = await page.context().newCDPSession(page);
  const send = (type: string, x: number, y: number) =>
    client.send("Input.dispatchTouchEvent", {
      type: type as "touchStart",
      touchPoints: type === "touchEnd" ? [] : [{ x, y }],
    });
  await send("touchStart", from.x, from.y);
  for (let step = 1; step <= 10; step++) {
    await send(
      "touchMove",
      from.x + (delta.x * step) / 10,
      from.y + (delta.y * step) / 10,
    );
  }
  await send("touchEnd", 0, 0);
}

async function openWithNote(page: Page, overrides: Partial<SeedNote> = {}) {
  const note = makeNote({ text: "<p>Swipe me</p>", ...overrides });
  await seedLocalStorage(page, {
    notes: { [note.id]: note },
    folders: [makeFolder({ id: "f1", name: "Work" })],
  });
  await page.reload();
  const card = page.locator(testId(`note-card-${note.id}`));
  await expect(card).toBeVisible();
  const box = (await card.boundingBox())!;
  const center = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  return { note, card, center };
}

test("swiping left trashes a note, and undo brings it back", async ({
  page,
}) => {
  const { note, card, center } = await openWithNote(page);

  await touchDrag(page, center, { x: -140, y: 0 });
  await expect(card).toBeHidden();
  expect((await storedNote(page, note.id)).isTrash).toBe(true);

  await page.locator(testId("undo-trash-btn")).click();
  await expect(card).toBeVisible();
});

test("swiping right marks a favorite without opening the note", async ({
  page,
}) => {
  const { note, card, center } = await openWithNote(page);

  await touchDrag(page, center, { x: 140, y: 0 });

  await expect
    .poll(async () => (await storedNote(page, note.id)).isFav)
    .toBe(true);
  await expect(card).toBeVisible();
  await expect(page.locator(".ProseMirror")).toHaveCount(0);

  // The next tap still works. The browser drops one that lands right after a
  // drag, so try again.
  await expect(async () => {
    await page.touchscreen.tap(center.x - 60, center.y);
    await expect(page.locator(".ProseMirror")).toBeVisible({ timeout: 500 });
  }).toPass();
});

test("short, vertical and edge drags do nothing", async ({ page }) => {
  const { note, card, center } = await openWithNote(page);

  await touchDrag(page, center, { x: -60, y: 0 });
  await touchDrag(page, center, { x: -40, y: 150 });
  await touchDrag(page, { x: 12, y: center.y }, { x: 200, y: 0 });

  await expect(card).toBeVisible();
  const stored = await storedNote(page, note.id);
  expect(stored.isTrash).toBe(false);
  expect(stored.isFav).toBe(false);
});

test("the note menu opens as a sheet and moves the note", async ({ page }) => {
  const { note } = await openWithNote(page);
  const sheet = page.locator(testId("note-actions-sheet"));

  await page.locator(testId(`three-dot-btn-${note.id}`)).click();
  await expect(sheet).toBeVisible();
  await page.locator(testId("move-to-folder-Work")).click();

  await expect(sheet).toBeHidden();
  await expect
    .poll(async () => (await storedNote(page, note.id)).folderId)
    .toBe("f1");
});

test("the system back request closes a sheet", async ({ page }) => {
  await page.addInitScript(() => {
    // Stands in for the Android back button.
    class FakeCloseWatcher extends EventTarget {
      onclose: (() => void) | null = null;
      constructor() {
        super();
        Object.assign(window, { requestBack: () => this.onclose?.() });
      }
      destroy() {
        this.onclose = null;
      }
    }
    Object.assign(window, { CloseWatcher: FakeCloseWatcher });
  });
  const { note } = await openWithNote(page);
  const sheet = page.locator(testId("note-actions-sheet"));
  await page.locator(testId(`three-dot-btn-${note.id}`)).click();
  await expect(sheet).toBeVisible();

  await page.evaluate(() =>
    (window as unknown as { requestBack: () => void }).requestBack(),
  );

  await expect(sheet).toBeHidden();
  await expect(page.locator(testId(`note-card-${note.id}`))).toBeVisible();
});

test("trash opens over the current tab and back returns to it", async ({
  page,
}) => {
  await page.reload();
  await page.locator(testId("nav-favorites")).click();
  await clickNav(page, "trash");
  await expect(page.getByRole("heading", { name: "Trash" })).toBeVisible();
  await expect(page.locator(testId("bottom-nav"))).toHaveCount(0);

  await page.goBack();

  await expect(page.getByRole("heading", { name: "Favorites" })).toBeVisible();
  await expect(page.locator(testId("bottom-nav"))).toBeVisible();
});

test("the account sheet changes the accent in place", async ({ page }) => {
  await page.reload();
  await page.locator('[aria-label="Account"]').click();
  const swatch = page.locator(
    `${testId("account-sheet")} [data-testid^="sheet-accent-"]`,
  );
  await swatch.nth(1).click();

  await expect(swatch.nth(1)).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(testId("account-sheet"))).toBeVisible();
});

test("the folder list shows how many notes are inside", async ({ page }) => {
  await openWithNote(page, { folderId: "f1" });
  await page.locator(testId("nav-folders")).click();

  await expect(page.locator(testId("folder-list-item-Work"))).toContainText(
    "1 note",
  );
});

test("the toolbar fits the screen and keeps focus in the text", async ({
  page,
}) => {
  await page.locator(testId("nav-scratchpad")).click();
  const editor = page.locator(".ProseMirror");
  await editor.fill("");
  const toolbar = page.getByRole("toolbar");
  expect(await toolbar.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );

  await page.getByRole("button", { name: "More formatting" }).click();
  await expect(editor).toBeFocused();
  await page.getByRole("button", { name: "Italic" }).click();
  await expect(editor).toBeFocused();
  await editor.pressSequentially("slanted");

  await expect(editor.locator("em")).toHaveText("slanted");
});
