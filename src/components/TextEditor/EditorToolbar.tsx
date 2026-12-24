import { Box, Divider, IconButton, Stack, Tooltip } from "@mui/material";
import {
  Code,
  DataObject,
  FormatBold,
  FormatItalic,
  FormatListBulleted,
  FormatListNumbered,
  FormatQuote,
  FormatStrikethrough,
  Highlight,
  Redo,
  Title,
  Undo,
} from "@mui/icons-material";
import { useEditorState, type Editor } from "@tiptap/react";

const chain = (editor: Editor) => editor.chain().focus();

interface Command {
  // The mark or node the button toggles. History buttons have none.
  name?: string;
  label: string;
  icon: React.ReactNode;
  run: (editor: Editor) => void;
}

// History comes first so undo is always on screen on a phone.
const GROUPS: Command[][] = [
  [
    { label: "Undo", icon: <Undo />, run: (e) => chain(e).undo().run() },
    { label: "Redo", icon: <Redo />, run: (e) => chain(e).redo().run() },
  ],
  [
    {
      name: "heading",
      label: "Heading",
      icon: <Title />,
      run: (e) => chain(e).toggleHeading({ level: 2 }).run(),
    },
    {
      name: "bold",
      label: "Bold",
      icon: <FormatBold />,
      run: (e) => chain(e).toggleBold().run(),
    },
    {
      name: "italic",
      label: "Italic",
      icon: <FormatItalic />,
      run: (e) => chain(e).toggleItalic().run(),
    },
    {
      name: "strike",
      label: "Strikethrough",
      icon: <FormatStrikethrough />,
      run: (e) => chain(e).toggleStrike().run(),
    },
    {
      name: "highlight",
      label: "Highlight",
      icon: <Highlight />,
      run: (e) => chain(e).toggleHighlight().run(),
    },
  ],
  [
    {
      name: "bulletList",
      label: "Bullet list",
      icon: <FormatListBulleted />,
      run: (e) => chain(e).toggleBulletList().run(),
    },
    {
      name: "orderedList",
      label: "Numbered list",
      icon: <FormatListNumbered />,
      run: (e) => chain(e).toggleOrderedList().run(),
    },
    {
      name: "blockquote",
      label: "Quote",
      icon: <FormatQuote />,
      run: (e) => chain(e).toggleBlockquote().run(),
    },
  ],
  [
    {
      name: "code",
      label: "Inline code",
      icon: <Code />,
      run: (e) => chain(e).toggleCode().run(),
    },
    {
      name: "codeBlock",
      label: "Code block",
      icon: <DataObject />,
      run: (e) => chain(e).toggleCodeBlock().run(),
    },
  ],
];

interface EditorToolbarProps {
  editor: Editor;
  // Phone placement: below the text, with touch sized buttons.
  bottom?: boolean;
}

const EditorToolbar = ({ editor, bottom }: EditorToolbarProps) => {
  const active = useEditorState({
    editor,
    selector: ({ editor: current }) =>
      GROUPS.flat().flatMap(({ name }) =>
        name && current.isActive(name) ? [name] : [],
      ),
  });
  const size = bottom ? 40 : 34;

  return (
    <Stack
      direction="row"
      role="toolbar"
      aria-label="Formatting"
      // Keeps focus in the text, so the phone keyboard stays open.
      onMouseDown={(event) => event.preventDefault()}
      sx={{
        alignItems: "center",
        flexShrink: 0,
        overflowX: "auto",
        scrollbarWidth: "none",
        px: 1,
        py: bottom ? 0.5 : 0.25,
        borderTop: bottom ? 1 : 0,
        borderBottom: bottom ? 0 : 1,
        borderColor: "divider",
        bgcolor: "background.default",
      }}
    >
      {GROUPS.map((group, index) => (
        <Box
          key={group[0].label}
          sx={{ display: "flex", alignItems: "center" }}
        >
          {index > 0 && (
            <Divider orientation="vertical" flexItem sx={{ mx: 0.5, my: 1 }} />
          )}
          {group.map(({ name, label, icon, run }) => {
            const pressed = Boolean(name && active.includes(name));
            return (
              <Tooltip key={label} title={label}>
                <IconButton
                  aria-label={label}
                  aria-pressed={name ? pressed : undefined}
                  color={pressed ? "primary" : "default"}
                  onClick={() => run(editor)}
                  sx={{
                    width: size,
                    height: size,
                    borderRadius: 1.5,
                    "& svg": { fontSize: 20 },
                  }}
                >
                  {icon}
                </IconButton>
              </Tooltip>
            );
          })}
        </Box>
      ))}
    </Stack>
  );
};

export default EditorToolbar;
