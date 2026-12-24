import { describe, expect, it } from "vitest";
import { countNotes, summarizeFolders } from "../../src/utils/noteCounts";
import type { Note } from "../../src/repositories/types";

const note = (id: string, overrides: Partial<Note> = {}): Note => ({
  id,
  text: "",
  isFav: false,
  isTrash: false,
  isHidden: false,
  createdAt: 0,
  updatedAt: 0,
  ...overrides,
});

describe("countNotes", () => {
  it("counts what each list shows", () => {
    const notes = {
      a: note("a", { isFav: true, folderId: "f1" }),
      b: note("b", { isHidden: true, folderId: "f1" }),
      c: note("c", { isTrash: true, isFav: true, folderId: "f1" }),
    };

    expect(countNotes(notes, [{ id: "f1", name: "Work" }])).toEqual({
      notes: 1,
      favorites: 1,
      trash: 1,
      folders: { f1: 2 },
    });
  });
});

describe("summarizeFolders", () => {
  it("counts each folder and finds its latest edit, ignoring trash", () => {
    const notes = {
      a: note("a", { folderId: "f1", updatedAt: 10 }),
      b: note("b", { folderId: "f1", updatedAt: 30, isHidden: true }),
      c: note("c", { folderId: "f1", updatedAt: 99, isTrash: true }),
    };

    expect(
      summarizeFolders(notes, [
        { id: "f1", name: "Work" },
        { id: "f2", name: "Empty" },
      ]),
    ).toEqual({ f1: { count: 2, updatedAt: 30 }, f2: { count: 0 } });
  });
});
