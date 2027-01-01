import { Fragment, type ReactNode } from "react";
import { AnimatePresence, LazyMotion, MotionConfig } from "motion/react";

import type { Note } from "../../repositories/types";
import NoteListItem from "./NoteListItem";

const loadFeatures = () =>
  import("./motionFeatures").then((features) => features.default);

const TRANSITION = { duration: 0.2, ease: [0.23, 1, 0.32, 1] } as const;

interface NoteListProps {
  notes: Note[];
  // Off while searching: results have to change as fast as the typing.
  animated: boolean;
  renderNote: (note: Note) => ReactNode;
}

// Shows where a note goes when the list changes: notes fade in and out, and
// the rest slide to their new place. Mount one per view, so switching views
// shows the new list at once.
const NoteList = ({ notes, animated, renderNote }: NoteListProps) => {
  if (!animated) {
    return notes.map((note) => (
      <Fragment key={note.id}>{renderNote(note)}</Fragment>
    ));
  }

  const order = notes.map((note) => note.id).join();

  return (
    <LazyMotion features={loadFeatures} strict>
      <MotionConfig reducedMotion="user" transition={TRANSITION}>
        <AnimatePresence initial={false} mode="popLayout">
          {notes.map((note) => (
            <NoteListItem key={note.id} order={order}>
              {renderNote(note)}
            </NoteListItem>
          ))}
        </AnimatePresence>
      </MotionConfig>
    </LazyMotion>
  );
};

export default NoteList;
