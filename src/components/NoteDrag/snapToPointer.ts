import type { Modifier } from "@dnd-kit/core";

const OFFSET = 12;

// Places the overlay beside the pointer, wherever the card was grabbed, so it
// never covers the folder under it.
export const snapToPointer: Modifier = ({
  activatorEvent,
  draggingNodeRect,
  transform,
}) => {
  if (!(activatorEvent instanceof MouseEvent) || !draggingNodeRect) {
    return transform;
  }
  return {
    ...transform,
    x: transform.x + activatorEvent.clientX - draggingNodeRect.left + OFFSET,
    y: transform.y + activatorEvent.clientY - draggingNodeRect.top + OFFSET,
  };
};
