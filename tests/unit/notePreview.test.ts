import { describe, expect, it } from "vitest";
import { getPreviewText, stripHtml } from "../../src/utils/notePreview";

describe("notePreview", () => {
  it("decodes editor text once after stripping markup", () => {
    expect(getPreviewText("<p>&lt;tag&gt; A&nbsp;&amp; B &amp;lt;</p>")).toBe(
      "<tag> A & B &lt;",
    );
  });

  it("strips html tags", () => {
    expect(stripHtml("<p>Hello <b>world</b></p>")).toBe("\nHello world\n");
  });

  it("keeps inline formatting on the preview line", () => {
    expect(getPreviewText("<p>Hello <strong>world</strong><br>Next</p>")).toBe(
      "Hello world",
    );
  });

  it("uses the first non-empty line as the preview", () => {
    expect(getPreviewText("<p><h1></h1></p><p>First real line</p>")).toBe(
      "First real line",
    );
  });

  it("falls back to New note for empty content", () => {
    expect(getPreviewText("")).toBe("New note");
    expect(getPreviewText("<p></p>")).toBe("New note");
  });
});
