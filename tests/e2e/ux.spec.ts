import { test, expect, type Page } from "@playwright/test";
import {
  testId,
  clearLocalStorage,
  makeFolder,
  makeNote,
  seedLocalStorage,
  clickNav,
} from "./helpers";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await clearLocalStorage(page);
});

const storedNote = (page: Page, id: string) =>
  page.evaluate(
    (noteId) => JSON.parse(localStorage.getItem("notes") ?? "{}")[noteId],
    id,
  );

test("undo brings back a trashed note", async ({ page }) => {
  const note = makeNote({ text: "<p>Oops</p>" });
  await seedLocalStorage(page, { notes: { [note.id]: note } });
  await page.reload();

  await page.locator(testId(`three-dot-btn-${note.id}`)).click();
  await page.locator(testId(`trash-btn-${note.id}`)).click();
  await expect(page.locator(testId(`note-card-${note.id}`))).toBeHidden();

  await page.locator(testId("undo-trash-btn")).click();

  await expect(page.locator(testId(`note-card-${note.id}`))).toBeVisible();
  expect((await storedNote(page, note.id)).isTrash).toBe(false);
});

test("a note can be taken out of its folder", async ({ page }) => {
  const note = makeNote({ text: "<p>Filed</p>", folderId: "f1" });
  await seedLocalStorage(page, {
    notes: { [note.id]: note },
    folders: [makeFolder({ id: "f1", name: "Work" })],
  });
  await page.reload();

  await page.locator(testId(`three-dot-btn-${note.id}`)).click();
  await page.locator(testId("move-to-no-folder")).click();

  await expect
    .poll(async () => (await storedNote(page, note.id)).folderId)
    .toBeUndefined();
});

test("a note can be opened with the keyboard", async ({ page }) => {
  const first = makeNote({ text: "<p>First</p>", updatedAt: 2 });
  const second = makeNote({ text: "<p>Second</p>", updatedAt: 1 });
  await seedLocalStorage(page, {
    notes: { [first.id]: first, [second.id]: second },
  });
  await page.reload();

  await page
    .locator(testId(`note-card-${second.id}`))
    .getByRole("button", { name: /Second/ })
    .press("Enter");

  await expect(page.locator(".ProseMirror")).toContainText("Second");
});

test("the toolbar formats text and undoes it", async ({ page }) => {
  await clickNav(page, "scratchpad");
  const editor = page.locator(".ProseMirror");
  await editor.fill("");

  await page.getByRole("button", { name: "Bold" }).click();
  await editor.pressSequentially("strong");
  await expect(editor.locator("strong")).toHaveText("strong");

  await page.getByRole("button", { name: "Undo" }).click();
  await expect(editor).not.toContainText("strong");
});

test("a trashed note is read only and can be restored from the editor", async ({
  page,
}) => {
  const note = makeNote({
    text: "<p>Gone</p>",
    isTrash: true,
    trashedAt: Date.now(),
  });
  await seedLocalStorage(page, { notes: { [note.id]: note } });
  await page.reload();

  await clickNav(page, "trash");
  await page
    .locator(testId(`note-card-${note.id}`))
    .getByRole("button", { name: /Gone/ })
    .click();
  await expect(page.getByRole("toolbar")).toHaveCount(0);

  await page
    .locator(testId("trash-alert"))
    .getByRole("button", { name: "Restore" })
    .click();

  await expect
    .poll(async () => (await storedNote(page, note.id)).isTrash)
    .toBe(false);
});

test("the editor keeps a usable width on every screen", async ({ page }) => {
  const note = makeNote({ text: "<p>Width check</p>" });
  await seedLocalStorage(page, { notes: { [note.id]: note } });
  await page.reload();
  const width = page.viewportSize()!.width;
  if (width < 768) await page.locator(testId(`note-card-${note.id}`)).click();

  const box = await page.locator(testId("tiptap-editor")).boundingBox();

  expect(box!.width).toBeGreaterThan(Math.min(width - 40, 360));
});
