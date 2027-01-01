import type { ReactNode } from "react";
import { useDraggable } from "@dnd-kit/core";
import { Box } from "@mui/material";

import type { DraggedNote } from "./NoteDrag.types";

interface DraggableNoteProps extends DraggedNote {
  disabled: boolean;
  children: ReactNode;
}

// The drag attributes of dnd-kit are left out on purpose: they would add a
// second focus stop around the card for a mouse-only shortcut.
const DraggableNote = ({
  noteId,
  text,
  folderId,
  disabled,
  children,
}: DraggableNoteProps) => {
  const data: DraggedNote = { noteId, text, folderId };
  const { setNodeRef, listeners, isDragging } = useDraggable({
    id: noteId,
    data,
    disabled,
  });

  return (
    <Box
      ref={setNodeRef}
      {...listeners}
      sx={{ flexShrink: 0, opacity: isDragging ? 0.4 : 1 }}
    >
      {children}
    </Box>
  );
};

export default DraggableNote;
