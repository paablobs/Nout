import { test, expect, type Page } from "@playwright/test";
import { testId, clearLocalStorage, clickNav } from "./helpers";

const widthOf = (page: Page) => page.viewportSize()?.width ?? 1280;

async function openSettings(page: Page) {
  const width = widthOf(page);
  if (width < 768) {
    await page.getByRole("button", { name: /^(Account|Cuenta)$/ }).click();
    await page.locator(testId("account-settings")).click();
  } else {
    await page
      .locator(testId(width < 1024 ? "rail-settings" : "settings-btn"))
      .click();
  }
  await expect(page.locator(testId("settings-dialog"))).toBeVisible();
}

const storedLanguage = (page: Page) =>
  page.evaluate(() => localStorage.getItem("language"));

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await clearLocalStorage(page);
  await page.reload();
});

test("picking Spanish in Settings translates the app and persists", async ({
  page,
}) => {
  const search = page.getByPlaceholder("Buscar notas");
  await expect(page.getByPlaceholder("Search notes")).toBeVisible();
  expect(await storedLanguage(page)).toBe(null);

  await openSettings(page);
  await page.locator(testId("language-es")).click();
  await expect(page.locator(testId("language-es"))).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.getByRole("heading", { name: "Ajustes" })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await page.locator(testId("settings-close")).click();
  await expect(search).toBeVisible();

  await page.reload();
  await expect(search).toBeVisible();
  await clickNav(page, "scratchpad");
  await expect(page.locator(testId("tiptap-editor"))).toContainText(
    "Este es tu borrador",
  );
});

test("the language can be changed back to English", async ({ page }) => {
  await page.evaluate(() => localStorage.setItem("language", '"es"'));
  await page.reload();
  await expect(page.getByPlaceholder("Buscar notas")).toBeVisible();

  await openSettings(page);
  await page.locator(testId("language-en")).click();
  await page.locator(testId("settings-close")).click();
  await expect(page.getByPlaceholder("Search notes")).toBeVisible();
});

test.describe("on a device in Spanish", () => {
  test.use({ locale: "es-AR" });

  test("the app starts in Spanish", async ({ page }) => {
    await expect(page.getByPlaceholder("Buscar notas")).toBeVisible();
    expect(await storedLanguage(page)).toBe(null);
  });
});
