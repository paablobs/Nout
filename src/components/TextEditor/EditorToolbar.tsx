import { useState, type MouseEvent } from "react";
import {
  Box,
  Button,
  Divider,
  IconButton,
  Stack,
  Tooltip,
} from "@mui/material";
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
  MoreHoriz,
  Redo,
  Title,
  Undo,
} from "@mui/icons-material";
import { useEditorState, type Editor } from "@tiptap/react";

import { useTranslation } from "../../contexts/LanguageContext";
import type { Translations } from "../../i18n/en";

const chain = (editor: Editor) => editor.chain().focus();

type CommandLabel = keyof Translations["editor"]["commands"];

interface Command {
  // The mark or node the button toggles. History buttons have none.
  name?: string;
  label: CommandLabel;
  icon: React.ReactNode;
  run: (editor: Editor) => void;
}

const GROUPS: Command[][] = [
  [
    { label: "undo", icon: <Undo />, run: (e) => chain(e).undo().run() },
    { label: "redo", icon: <Redo />, run: (e) => chain(e).redo().run() },
  ],
  [
    {
      name: "heading",
      label: "heading",
      icon: <Title />,
      run: (e) => chain(e).toggleHeading({ level: 2 }).run(),
    },
    {
      name: "bold",
      label: "bold",
      icon: <FormatBold />,
      run: (e) => chain(e).toggleBold().run(),
    },
    {
      name: "italic",
      label: "italic",
      icon: <FormatItalic />,
      run: (e) => chain(e).toggleItalic().run(),
    },
    {
      name: "strike",
      label: "strike",
      icon: <FormatStrikethrough />,
      run: (e) => chain(e).toggleStrike().run(),
    },
    {
      name: "highlight",
      label: "highlight",
      icon: <Highlight />,
      run: (e) => chain(e).toggleHighlight().run(),
    },
  ],
  [
    {
      name: "bulletList",
      label: "bulletList",
      icon: <FormatListBulleted />,
      run: (e) => chain(e).toggleBulletList().run(),
    },
    {
      name: "orderedList",
      label: "orderedList",
      icon: <FormatListNumbered />,
      run: (e) => chain(e).toggleOrderedList().run(),
    },
    {
      name: "blockquote",
      label: "blockquote",
      icon: <FormatQuote />,
      run: (e) => chain(e).toggleBlockquote().run(),
    },
  ],
  [
    {
      name: "code",
      label: "code",
      icon: <Code />,
      run: (e) => chain(e).toggleCode().run(),
    },
    {
      name: "codeBlock",
      label: "codeBlock",
      icon: <DataObject />,
      run: (e) => chain(e).toggleCodeBlock().run(),
    },
  ],
];

const COMMANDS = GROUPS.flat();
const QUICK_LABELS: CommandLabel[] = [
  "undo",
  "redo",
  "heading",
  "bold",
  "bulletList",
  "highlight",
];
const QUICK = COMMANDS.filter(({ label }) => QUICK_LABELS.includes(label));
const MORE = COMMANDS.filter(({ label }) => !QUICK_LABELS.includes(label));

const useActiveNames = (editor: Editor) =>
  useEditorState({
    editor,
    selector: ({ editor: current }) =>
      COMMANDS.flatMap(({ name }) =>
        name && current.isActive(name) ? [name] : [],
      ),
  });

// Keeps focus in the text, so the phone keyboard stays open.
const keepFocus = (event: MouseEvent) => event.preventDefault();

const PHONE_BUTTON = { flex: "1 1 0", maxWidth: 52, height: 48 };

// Fits any phone without scrolling: the most used formats, and the rest in a
// panel that is part of the page rather than a sheet, which would take focus
// from the text and close the keyboard.
export const PhoneToolbar = ({ editor }: { editor: Editor }) => {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);
  const active = useActiveNames(editor);
  const isPressed = ({ name }: Command) =>
    Boolean(name && active.includes(name));

  return (
    <Box
      role="toolbar"
      aria-label={t.editor.formatting}
      onMouseDown={keepFocus}
      sx={{
        flexShrink: 0,
        borderTop: 1,
        borderColor: "divider",
        bgcolor: "background.default",
      }}
    >
      {expanded && (
        <Box
          id="more-formatting"
          sx={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 1,
            p: 1,
            pb: 0.5,
          }}
        >
          {MORE.map((command) => (
            <Button
              key={command.label}
              aria-pressed={isPressed(command)}
              variant={isPressed(command) ? "contained" : "outlined"}
              color={isPressed(command) ? "primary" : "inherit"}
              onClick={() => {
                command.run(editor);
                setExpanded(false);
              }}
              sx={{
                flexDirection: "column",
                minWidth: 0,
                px: 0.5,
                py: 0.75,
                borderColor: "divider",
                textTransform: "none",
                fontSize: 12,
                lineHeight: 1.5,
                "& svg": { fontSize: 20 },
              }}
            >
              {command.icon}
              {t.editor.commands[command.label]}
            </Button>
          ))}
        </Box>
      )}
      <Stack direction="row" sx={{ justifyContent: "space-between", px: 0.5 }}>
        {QUICK.map((command) => (
          <IconButton
            key={command.label}
            aria-label={t.editor.commands[command.label]}
            aria-pressed={command.name ? isPressed(command) : undefined}
            color={isPressed(command) ? "primary" : "default"}
            onClick={() => command.run(editor)}
            sx={PHONE_BUTTON}
          >
            {command.icon}
          </IconButton>
        ))}
        <IconButton
          aria-label={t.editor.moreFormatting}
          aria-expanded={expanded}
          aria-controls={expanded ? "more-formatting" : undefined}
          color={expanded || MORE.some(isPressed) ? "primary" : "default"}
          onClick={() => setExpanded(!expanded)}
          sx={PHONE_BUTTON}
        >
          <MoreHoriz />
        </IconButton>
      </Stack>
    </Box>
  );
};

const EditorToolbar = ({ editor }: { editor: Editor }) => {
  const { t } = useTranslation();
  const active = useActiveNames(editor);

  return (
    <Stack
      direction="row"
      role="toolbar"
      aria-label={t.editor.formatting}
      onMouseDown={keepFocus}
      sx={{
        alignItems: "center",
        flexShrink: 0,
        overflowX: "auto",
        scrollbarWidth: "none",
        px: 1,
        py: 0.25,
        borderBottom: 1,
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
              <Tooltip key={label} title={t.editor.commands[label]}>
                <IconButton
                  aria-label={t.editor.commands[label]}
                  aria-pressed={name ? pressed : undefined}
                  color={pressed ? "primary" : "default"}
                  onClick={() => run(editor)}
                  sx={{
                    width: 34,
                    height: 34,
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
