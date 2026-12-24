import { describe, expect, it } from "vitest";
import { getNotePreview, stripHtml } from "../../src/utils/notePreview";

describe("notePreview", () => {
  it("strips html tags", () => {
    expect(stripHtml("<p>Hello <b>world</b></p>")).toBe("\nHello world\n");
  });

  it("keeps inline formatting on the preview line", () => {
    expect(
      getNotePreview("<p>Hello <strong>world</strong><br>Next</p>").title,
    ).toBe("Hello world");
  });

  it("uses the first non-empty line as the preview", () => {
    expect(getNotePreview("<p><h1></h1></p><p>First real line</p>").title).toBe(
      "First real line",
    );
  });

  it("falls back to New note for empty content", () => {
    expect(getNotePreview("").title).toBe("New note");
    expect(getNotePreview("<p></p>").title).toBe("New note");
  });
});

describe("getNotePreview body", () => {
  it("joins the lines after the title", () => {
    expect(getNotePreview("<h1>Title</h1><p>One</p><p>Two</p>")).toEqual({
      title: "Title",
      body: "One · Two",
    });
  });

  it("is empty for a one line note", () => {
    expect(getNotePreview("<p>Only</p>").body).toBe("");
  });

  it("shows escaped characters as typed", () => {
    expect(
      getNotePreview("<p>a &amp;&amp; b &lt;c&gt; &amp;lt;</p>").title,
    ).toBe("a && b <c> &lt;");
  });
});
