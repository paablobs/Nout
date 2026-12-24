import { useMemo, useEffect, useRef } from "react";
import { useEditor, EditorContent, EditorContext } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Highlight from "@tiptap/extension-highlight";
import Typography from "@tiptap/extension-typography";
import { all, createLowlight } from "lowlight";
import CodeBlockLowlight from "@tiptap/extension-code-block-lowlight";

import { ColorHighlighter } from "./ColorHighlighter/ColorHighlighter";
import { SmilieReplacer } from "./SmilieReplacer/SmilieReplacer";
import EditorToolbar, { PhoneToolbar } from "./EditorToolbar";
import "./TipTap.css";

interface TiptapProps {
  content: string;
  onChange?: (content: string) => void;
  editable?: boolean;
  toolbar?: "top" | "bottom";
}

// create a lowlight instance
const lowlight = createLowlight(all);

const Tiptap = ({
  content,
  onChange,
  editable = true,
  toolbar,
}: TiptapProps) => {
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        codeBlock: false,
        link: { openOnClick: false },
      }),
      Highlight,
      Typography,
      ColorHighlighter,
      SmilieReplacer,
      CodeBlockLowlight.configure({
        lowlight,
      }),
    ],
    content: content ?? "",
    editable,
    autofocus: "end",
    onUpdate: ({ editor: ed }) => {
      onChangeRef.current?.(ed.getHTML());
    },
    editorProps: {
      attributes: {
        class: "editor",
      },
    },
  });

  useEffect(() => {
    if (!editor) return;
    if (content === undefined) return;
    const current = editor.getHTML();
    if (content === current) return;
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) {
        // A remote change is not something to undo locally.
        editor
          .chain()
          .setMeta("addToHistory", false)
          .setContent(content, { emitUpdate: false })
          .run();
      }
    });
    return () => {
      cancelled = true;
    };
  }, [editor, content]);

  const providerValue = useMemo(() => ({ editor }), [editor]);

  return (
    <EditorContext.Provider value={providerValue}>
      <div data-testid="tiptap-editor" className="editorShell">
        {editor && editable && toolbar === "top" && (
          <EditorToolbar editor={editor} />
        )}
        <div className="editorShell__scroll">
          <EditorContent editor={editor} className="editorShell__content" />
        </div>
        {editor && editable && toolbar === "bottom" && (
          <PhoneToolbar editor={editor} />
        )}
      </div>
    </EditorContext.Provider>
  );
};

export default Tiptap;
