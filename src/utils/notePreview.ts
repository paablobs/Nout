const editorEntities: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&nbsp;": " ",
};

export function stripHtml(html: string): string {
  if (!html) return "";
  const text = html.replace(/<\/?([a-z][\w-]*)\b[^>]*>/gi, (_, tag: string) =>
    /^(p|br|div|h[1-6]|li|ul|ol|blockquote|pre|hr)$/i.test(tag) ? "\n" : "",
  );
  // Decode after stripping tags so literal text like &lt;p&gt; survives.
  return text.replace(
    /&(?:amp|lt|gt|nbsp);/g,
    (entity) => editorEntities[entity],
  );
}

export function getPreviewText(html: string): string {
  const plain = stripHtml(html).trim();
  if (!plain) return "New note";
  const lines = plain.split(/\r?\n/).flatMap((l) => {
    const trimmed = l.trim();
    return trimmed ? [trimmed] : [];
  });
  return lines.length ? lines[0] : "New note";
}
