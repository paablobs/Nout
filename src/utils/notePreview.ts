export function stripHtml(html: string): string {
  if (!html) return "";
  return html.replace(/<\/?([a-z][\w-]*)\b[^>]*>/gi, (_, tag: string) =>
    /^(p|br|div|h[1-6]|li|ul|ol|blockquote|pre|hr)$/i.test(tag) ? "\n" : "",
  );
}

const ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&nbsp;": " ",
};

// The editor stores HTML, so typed characters such as "&" arrive escaped.
const decodeEntities = (text: string) =>
  text.replace(/&(?:amp|lt|gt|quot|#39|nbsp);/g, (entity) => ENTITIES[entity]);

export interface NotePreview {
  // Empty for a note without text.
  title: string;
  body: string;
}

export function getNotePreview(html: string): NotePreview {
  const [title, ...rest] = stripHtml(html)
    .split(/\r?\n/)
    .flatMap((line) => {
      const trimmed = decodeEntities(line).trim();
      return trimmed ? [trimmed] : [];
    });
  return { title: title ?? "", body: rest.join(" · ") };
}
