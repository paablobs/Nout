import type { ReactNode, Ref } from "react";
import { useIsPresent } from "motion/react";
import * as m from "motion/react-m";

interface NoteListItemProps {
  ref?: Ref<HTMLDivElement>;
  // Positions are only measured when this changes, not on every keystroke.
  order: string;
  children: ReactNode;
}

const NoteListItem = ({ ref, order, children }: NoteListItemProps) => {
  const isPresent = useIsPresent();

  return (
    <m.div
      ref={ref}
      layout="position"
      layoutDependency={order}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      // A note on its way out must not be clicked or focused.
      inert={!isPresent}
      style={{ flexShrink: 0 }}
    >
      {children}
    </m.div>
  );
};

export default NoteListItem;
