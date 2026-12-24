import { type Page } from "@playwright/test";

export const storageKeys = {
  NOTES: "notes",
  FOLDERS: "folders",
  SCRATCHPAD: "scratchpad",
};

export interface SeedNote {
  id: string;
  text: string;
  isFav: boolean;
  isTrash: boolean;
  isHidden: boolean;
  createdAt: number;
  updatedAt: number;
  trashedAt?: number;
  folderId?: string;
}

export interface SeedFolder {
  id: string;
  name: string;
  color?: string;
}

export function testId(id: string) {
  return `[data-testid="${id}"]`;
}

export async function clearLocalStorage(page: Page) {
  await page.evaluate(() => {
    localStorage.clear();
  });
}

export async function seedLocalStorage(
  page: Page,
  data: {
    notes?: Record<string, SeedNote>;
    folders?: SeedFolder[];
    scratchpad?: string;
  },
) {
  await page.evaluate(({ notes, folders, scratchpad }) => {
    if (notes !== undefined) {
      localStorage.setItem("notes", JSON.stringify(notes));
    }
    if (folders !== undefined) {
      localStorage.setItem("folders", JSON.stringify(folders));
    }
    if (scratchpad !== undefined) {
      localStorage.setItem("scratchpad", JSON.stringify(scratchpad));
    }
  }, data);
}

export function makeNote(overrides: Partial<SeedNote> = {}): SeedNote {
  const id = overrides.id ?? crypto.randomUUID();
  return {
    id,
    text: "",
    isFav: false,
    isTrash: false,
    isHidden: false,
    createdAt: 0,
    updatedAt: 0,
    ...overrides,
  };
}

export function makeFolder(overrides: Partial<SeedFolder> = {}): SeedFolder {
  const id = overrides.id ?? crypto.randomUUID();
  return {
    id,
    name: "Test Folder",
    color: "#ff0000",
    ...overrides,
  };
}

// Tablets show a rail; the full sidebar is in a drawer that closes on any pick.
export async function openDrawerIfNeeded(page: Page) {
  const rail = page.locator(testId("sidebar-rail"));
  const nav = page.locator(testId("nav-notes")).first();
  await rail.or(nav).first().waitFor({ state: "visible" });
  if (!(await rail.isVisible())) return;

  const drawer = page.locator(testId("sidebar-drawer"));
  if (await drawer.isVisible()) {
    // It may still be sliding out after the last pick.
    const closed = await drawer
      .waitFor({ state: "hidden", timeout: 1000 })
      .then(() => true)
      .catch(() => false);
    if (!closed) return;
  }
  await page.locator(testId("rail-expand")).click();
  await nav.waitFor({ state: "visible" });
}

const isPhone = (page: Page) => (page.viewportSize()?.width ?? 1280) < 768;

// On phone, trash is a screen opened from the account sheet, without tabs.
async function clickPhoneNav(page: Page, view: string) {
  const topBar = page.locator(testId("phone-top-bar"));
  await topBar.waitFor({ state: "visible" });
  if (view === "trash") {
    await topBar.getByRole("button", { name: "Account" }).click();
    await page.locator(testId("account-trash")).click();
    return;
  }
  if (await page.getByRole("heading", { name: "Trash" }).isVisible()) {
    await topBar.getByRole("button", { name: "Back" }).click();
  }
  await page.locator(testId(`nav-${view}`)).click();
}

export async function clickNav(page: Page, view: string) {
  if (isPhone(page)) return clickPhoneNav(page, view);
  await openDrawerIfNeeded(page);
  await page
    .locator(testId(`nav-${view}`))
    .first()
    .click();
}
