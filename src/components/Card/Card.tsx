import { useState } from "react";
import {
  alpha,
  Box,
  Card,
  CardActionArea,
  IconButton,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import { yellow } from "@mui/material/colors";
import {
  MoreVert as MoreIcon,
  RestoreOutlined as RestoreIcon,
  Star as StarIcon,
  StarBorder as StarredIcon,
} from "@mui/icons-material";

import { useTranslation } from "../../contexts/LanguageContext";
import { getNotePreview } from "../../utils/notePreview";
import { formatRelativeTime } from "../../utils/formatRelativeTime";
import NoteActionsMenu from "./NoteActionsMenu";
import SwipeRow from "./SwipeRow";
import type { CustomCardProps } from "./Card.types";

// compact is the phone layout: a one line preview and always visible actions.
const CustomCard = ({
  id,
  text,
  isFav,
  isTrash,
  isHidden,
  updatedAt,
  trashedAt,
  onFav,
  onTrash,
  onRestore,
  onHide,
  folders = [],
  onMoveToFolder,
  folderId,
  onOpenActions,
  onSelect,
  selected,
  compact,
}: CustomCardProps) => {
  const { t, language } = useTranslation();
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const folder = folders.find((item) => item.id === folderId);
  const { title, body } = getNotePreview(text);
  const when = isTrash
    ? [t.note.trashed, formatRelativeTime(trashedAt ?? 0, language)]
    : [folder?.name ?? t.views.notes, formatRelativeTime(updatedAt, language)];
  const meta = when.filter(Boolean).join(isTrash ? " " : " · ");
  const buttonSx = compact
    ? { width: 44, height: 44 }
    : { width: 34, height: 34 };
  const favLabel = isFav ? t.note.removeFavorite : t.note.addFavorite;
  const textInset = compact ? (isTrash ? 6 : 11) : 0;

  const card = (
    <Box
      data-testid={`note-card-${id}`}
      sx={{
        position: "relative",
        flexShrink: 0,
        "&:hover .card-actions, &:focus-within .card-actions": { opacity: 1 },
      }}
    >
      <Card
        variant="outlined"
        data-active={selected ? "true" : undefined}
        sx={
          selected
            ? (theme) => ({
                borderColor: theme.palette.primary.main,
                backgroundColor: alpha(theme.palette.primary.main, 0.16),
              })
            : {}
        }
      >
        <CardActionArea
          aria-current={selected ? "true" : undefined}
          onClick={onSelect ? () => onSelect(id) : undefined}
          sx={{ px: 1.5, py: compact ? 1 : 1.25 }}
        >
          <Typography
            variant="subtitle1"
            component="div"
            noWrap
            sx={{ fontWeight: 700, lineHeight: 1.5, pr: textInset }}
          >
            {title || t.common.newNote}
          </Typography>
          <Typography
            variant="body2"
            sx={{
              color: "text.secondary",
              pr: textInset,
              display: "-webkit-box",
              WebkitLineClamp: compact ? 1 : 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
              minHeight: compact ? 0 : "2.86em",
              overflowWrap: "anywhere",
            }}
          >
            {body || t.note.noText}
          </Typography>
          <Stack
            direction="row"
            spacing={0.75}
            sx={{ alignItems: "center", mt: 0.75, color: "text.secondary" }}
          >
            <Box
              sx={{
                width: 8,
                height: 8,
                flexShrink: 0,
                borderRadius: "50%",
                bgcolor: folder?.color ?? "text.disabled",
              }}
            />
            <Typography variant="caption" noWrap>
              {meta}
            </Typography>
            {isFav && !compact && !isTrash && (
              <StarIcon
                sx={{ fontSize: 16, color: yellow[700], ml: "auto !important" }}
              />
            )}
          </Stack>
        </CardActionArea>
      </Card>
      {/* Siblings of the action area: buttons cannot be nested in a button. */}
      <Stack
        direction="row"
        className="card-actions"
        sx={
          compact
            ? { position: "absolute", right: 0, top: 4 }
            : {
                position: "absolute",
                right: 6,
                bottom: 4,
                opacity: menuAnchor ? 1 : 0,
                bgcolor: "background.paper",
                borderRadius: 2,
                boxShadow: 2,
                "@media (hover: none)": { opacity: 1 },
              }
        }
      >
        {isTrash ? (
          <Tooltip title={t.note.restore}>
            <IconButton
              data-testid={`restore-btn-${id}`}
              aria-label={t.note.restoreNote}
              sx={buttonSx}
              onClick={() => onRestore?.(id)}
            >
              <RestoreIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        ) : (
          <>
            <Tooltip title={favLabel}>
              <IconButton
                data-testid={`fav-btn-${id}`}
                aria-label={favLabel}
                sx={buttonSx}
                onClick={() => onFav?.(id)}
              >
                {isFav ? (
                  <StarIcon fontSize="small" sx={{ color: yellow[700] }} />
                ) : (
                  <StarredIcon fontSize="small" />
                )}
              </IconButton>
            </Tooltip>
            <Tooltip title={t.note.moreActions}>
              <IconButton
                data-testid={`three-dot-btn-${id}`}
                aria-label={t.note.moreActions}
                sx={buttonSx}
                onClick={(event) =>
                  onOpenActions
                    ? onOpenActions(id)
                    : setMenuAnchor(event.currentTarget)
                }
              >
                <MoreIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </>
        )}
      </Stack>
      {!onOpenActions && (
        <NoteActionsMenu
          noteId={id}
          anchorEl={menuAnchor}
          folders={folders}
          folderId={folderId}
          isHidden={isHidden}
          onClose={() => setMenuAnchor(null)}
          onMove={(target) => onMoveToFolder?.(id, target)}
          onHide={() => onHide?.(id)}
          onTrash={() => onTrash?.(id)}
        />
      )}
    </Box>
  );

  if (!compact || isTrash) return card;
  return (
    <SwipeRow
      isFav={isFav}
      onFav={() => onFav?.(id)}
      onTrash={() => onTrash?.(id)}
    >
      {card}
    </SwipeRow>
  );
};

export default CustomCard;
