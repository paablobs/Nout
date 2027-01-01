import { useRef, useState, type PointerEvent, type ReactNode } from "react";
import { Box, Stack, Typography } from "@mui/material";
import { useIsPresent } from "motion/react";
import { yellow } from "@mui/material/colors";
import {
  DeleteOutlineOutlined as DeleteIcon,
  Star as StarIcon,
} from "@mui/icons-material";

import { useTranslation } from "../../contexts/LanguageContext";
import {
  canStartSwipe,
  clampSwipe,
  swipeAction,
  swipeAxis,
} from "../../utils/swipe";

interface SwipeRowProps {
  isFav?: boolean;
  onFav: () => void;
  onTrash: () => void;
  children: ReactNode;
}

// Touch shortcut: right to favorite, left to trash. Both actions are also in
// the card, so nothing depends on the gesture.
const SwipeRow = ({ isFav, onFav, onTrash, children }: SwipeRowProps) => {
  const { t } = useTranslation();
  const [dx, setDx] = useState(0);
  const [dragging, setDragging] = useState(false);
  const start = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const isPresent = useIsPresent();
  const [swipedAway, setSwipedAway] = useState(false);

  const handleDown = (event: PointerEvent) => {
    swiped.current = false;
    const usable =
      event.isPrimary &&
      event.pointerType !== "mouse" &&
      canStartSwipe(event.clientX, window.innerWidth);
    start.current = usable ? { x: event.clientX, y: event.clientY } : null;
  };

  const handleMove = (event: PointerEvent) => {
    if (!start.current) return;
    const moved = event.clientX - start.current.x;
    if (!dragging) {
      const axis = swipeAxis(moved, event.clientY - start.current.y);
      if (axis === "vertical") start.current = null;
      if (axis !== "horizontal") return;
      event.currentTarget.setPointerCapture(event.pointerId);
      swiped.current = true;
      setDragging(true);
    }
    setDx(clampSwipe(moved));
  };

  const reset = () => {
    start.current = null;
    setDragging(false);
    setDx(0);
  };

  const handleUp = (event: PointerEvent) => {
    // Read from the event: the last move may not have rendered yet.
    const action =
      start.current && swiped.current
        ? swipeAction(event.clientX - start.current.x)
        : null;
    reset();
    setSwipedAway(action === "left");
    if (action === "right") onFav();
    if (action === "left") onTrash();
  };

  // Once trashed, the card carries on in the direction it was pushed. Undo
  // brings the note back, so this only holds while it is leaving.
  const leaving = swipedAway && !isPresent;
  const armed = leaving || swipeAction(dx) !== null;
  const toFav = dx > 0;

  return (
    <Box
      // Vertical moves stay with the browser, so the list still scrolls.
      sx={{ position: "relative", flexShrink: 0, touchAction: "pan-y" }}
      onPointerDown={handleDown}
      onPointerMove={handleMove}
      onPointerUp={handleUp}
      onPointerCancel={reset}
      onClickCapture={(event) => {
        // A swipe must not also open the note. Keyboard clicks have no detail.
        if (swiped.current && event.detail > 0) {
          event.preventDefault();
          event.stopPropagation();
        }
        swiped.current = false;
      }}
    >
      {(dx !== 0 || leaving) && (
        <Stack
          direction="row"
          spacing={1}
          aria-hidden
          sx={{
            position: "absolute",
            inset: 0,
            alignItems: "center",
            justifyContent: toFav ? "flex-start" : "flex-end",
            px: 2.5,
            borderRadius: 1,
            // Grey until letting go would do something.
            bgcolor: armed
              ? toFav
                ? yellow[800]
                : "error.main"
              : "action.selected",
            color: armed && toFav ? "common.black" : "common.white",
          }}
        >
          {toFav ? <StarIcon /> : <DeleteIcon />}
          <Typography variant="body2" sx={{ fontWeight: 700 }}>
            {toFav
              ? isFav
                ? t.note.swipeUnfavorite
                : t.note.swipeFavorite
              : t.note.swipeTrash}
          </Typography>
        </Stack>
      )}
      <Box
        sx={{
          position: "relative",
          borderRadius: 1,
          bgcolor: "background.default",
          transition: dragging ? "none" : "transform 160ms ease-out",
          "@media (prefers-reduced-motion: reduce)": { transition: "none" },
        }}
        style={{
          transform: leaving
            ? "translateX(-100%)"
            : dx
              ? `translateX(${dx}px)`
              : undefined,
        }}
      >
        {children}
      </Box>
    </Box>
  );
};

export default SwipeRow;
