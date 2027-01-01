import type { ReactNode } from "react";
import { useDndContext, useDroppable } from "@dnd-kit/core";
import { alpha, Box } from "@mui/material";

import type { DraggedNote } from "./NoteDrag.types";

interface FolderDropTargetProps {
  folderId: string;
  children: ReactNode;
}

const FolderDropTarget = ({ folderId, children }: FolderDropTargetProps) => {
  const { active } = useDndContext();
  const note = active?.data.current as DraggedNote | undefined;
  const { setNodeRef, isOver } = useDroppable({
    id: folderId,
    // The note is already in this folder.
    disabled: note?.folderId === folderId,
  });

  return (
    <Box
      ref={setNodeRef}
      data-drop-over={isOver ? "true" : undefined}
      sx={(theme) => ({
        ...(isOver && {
          "& .MuiListItemButton-root": {
            bgcolor: alpha(theme.palette.primary.main, 0.16),
            outline: `2px solid ${theme.palette.primary.main}`,
            outlineOffset: -2,
          },
        }),
      })}
    >
      {children}
    </Box>
  );
};

export default FolderDropTarget;
