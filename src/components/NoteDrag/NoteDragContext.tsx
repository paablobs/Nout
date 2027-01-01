import type { ReactNode } from "react";
import {
  DndContext,
  DragOverlay,
  MouseSensor,
  pointerWithin,
  useDndContext,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
} from "@dnd-kit/core";
import { GlobalStyles, Paper, Typography } from "@mui/material";

import { useTranslation } from "../../contexts/LanguageContext";
import type { Folder } from "../../repositories/types";
import { getNotePreview } from "../../utils/notePreview";
import type { DraggedNote } from "./NoteDrag.types";
import { snapToPointer } from "./snapToPointer";

const DragPreview = () => {
  const { t } = useTranslation();
  const { active } = useDndContext();
  const note = active?.data.current as DraggedNote | undefined;
  if (!note) return null;

  return (
    <>
      <GlobalStyles styles={{ "body *": { cursor: "grabbing !important" } }} />
      <Paper
        data-testid="note-drag-preview"
        elevation={4}
        sx={{
          width: "max-content",
          maxWidth: 220,
          px: 1.5,
          py: 0.75,
          border: 1,
          borderColor: "primary.main",
        }}
      >
        <Typography variant="body2" noWrap sx={{ fontWeight: 700 }}>
          {getNotePreview(note.text).title || t.common.newNote}
        </Typography>
      </Paper>
    </>
  );
};

interface NoteDragContextProps {
  folders: Folder[];
  onMove: (noteId: string, folderId: string) => void;
  children: ReactNode;
}

// Mouse shortcut to move a note into a folder. Keyboard and touch use the
// "Move to" menu of the card, so nothing depends on dragging.
const NoteDragContext = ({
  folders,
  onMove,
  children,
}: NoteDragContextProps) => {
  const { t } = useTranslation();
  // The distance keeps a plain click on the card a click.
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 8 } }),
  );

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    const note = active.data.current as DraggedNote | undefined;
    if (!note || !over) return;
    onMove(note.noteId, String(over.id));
  };

  const announcements: Announcements = {
    onDragStart: () => undefined,
    onDragOver: () => undefined,
    onDragCancel: () => undefined,
    onDragEnd: ({ over }) => {
      const folder = folders.find((item) => item.id === over?.id);
      return folder && t.note.movedTo(folder.name);
    },
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={pointerWithin}
      accessibility={{
        announcements,
        screenReaderInstructions: { draggable: "" },
      }}
      onDragEnd={handleDragEnd}
    >
      {children}
      <DragOverlay dropAnimation={null} modifiers={[snapToPointer]}>
        <DragPreview />
      </DragOverlay>
    </DndContext>
  );
};

export default NoteDragContext;
