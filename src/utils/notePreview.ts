export function stripHtml(html: string): string {
  if (!html) return "";
  return html.replace(/<\/?([a-z][\w-]*)\b[^>]*>/gi, (_, tag: string) =>
    /^(p|br|div|h[1-6]|li|ul|ol|blockquote|pre|hr)$/i.test(tag) ? "\n" : "",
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
