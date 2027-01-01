import { test, expect, type Page } from "@playwright/test";
import {
  testId,
  clearLocalStorage,
  makeFolder,
  makeNote,
  seedLocalStorage,
  type SeedNote,
} from "./helpers";

const DESKTOP_WIDTH = 1024;
const isDesktop = (page: Page) =>
  (page.viewportSize()?.width ?? 0) >= DESKTOP_WIDTH;

const storedNote = (page: Page, id: string): Promise<SeedNote> =>
  page.evaluate(
    (noteId) => JSON.parse(localStorage.getItem("notes") ?? "{}")[noteId],
    id,
  );

const preview = (page: Page) => page.locator(testId("note-drag-preview"));

async function centerOf(page: Page, id: string) {
  const box = (await page.locator(testId(id)).boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

async function open(page: Page, overrides: Partial<SeedNote> = {}) {
  const note = makeNote({ id: "n1", text: "<p>Drag me</p>", ...overrides });
  await seedLocalStorage(page, {
    notes: { n1: note },
    folders: [
      makeFolder({ id: "f1", name: "Work" }),
      makeFolder({ id: "f2", name: "Home" }),
    ],
  });
  await page.reload();
  await expect(page.locator(testId("note-card-n1"))).toBeVisible();
}

// Leaves the button pressed, so each test decides where to let go.
async function dragTo(page: Page, target: string) {
  const from = await centerOf(page, "note-card-n1");
  const to = await centerOf(page, target);
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 10 });
}

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await clearLocalStorage(page);
});

test.describe("desktop", () => {
  test.beforeEach(({ page }) => {
    test.skip(!isDesktop(page), "The folders are only on screen on desktop");
  });

  test("dropping a note on a folder moves it there", async ({ page }) => {
    await open(page);

    await dragTo(page, "folder-btn-Work");
    await expect(preview(page)).toHaveText("Drag me");
    await expect(page.locator("[data-drop-over]")).toContainText("Work");
    await page.mouse.up();

    await expect(preview(page)).toHaveCount(0);
    await expect
      .poll(async () => (await storedNote(page, "n1")).folderId)
      .toBe("f1");
    await expect(page.locator(testId("note-card-n1"))).toContainText("Work");
    await expect(page.getByText("Note moved to Work")).toBeAttached();
  });

  test("dropping outside a folder or pressing Escape does nothing", async ({
    page,
  }) => {
    await open(page);

    await dragTo(page, "nav-favorites");
    await page.mouse.up();
    await expect(preview(page)).toHaveCount(0);

    await dragTo(page, "folder-btn-Work");
    await page.keyboard.press("Escape");
    await expect(preview(page)).toHaveCount(0);
    await page.mouse.up();

    expect((await storedNote(page, "n1")).folderId).toBeUndefined();
  });

  test("the folder a note is already in is not a target", async ({ page }) => {
    await open(page, { folderId: "f1" });

    await dragTo(page, "folder-btn-Work");
    await expect(preview(page)).toBeVisible();
    await expect(page.locator("[data-drop-over]")).toHaveCount(0);
    await page.mouse.up();
  });

  test("a click that moves a little still opens the note", async ({ page }) => {
    await open(page);
    const { x, y } = await centerOf(page, "note-card-n1");

    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 4, y);
    await expect(preview(page)).toHaveCount(0);
    await page.mouse.up();

    await expect(page.locator(testId("note-card-n1"))).toContainText("Drag me");
    await expect(page.locator(".ProseMirror")).toBeVisible();
  });
});

test("a note cannot be dragged where the folders are off screen", async ({
  page,
}) => {
  test.skip(isDesktop(page), "Tablet and phone only");
  await open(page);
  const { x, y } = await centerOf(page, "note-card-n1");

  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y + 120, { steps: 5 });

  await expect(preview(page)).toHaveCount(0);
  await page.mouse.up();
});
