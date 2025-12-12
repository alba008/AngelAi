// src/components/MessageCard.jsx
import { useState, useRef, useEffect } from "react";
import {
  Card,
  CardContent,
  Typography,
  Stack,
  Chip,
  IconButton,
  Tooltip,
  Box,
  useMediaQuery,
} from "@mui/material";
import OpenInFullIcon from "@mui/icons-material/OpenInFull";
import CloseFullscreenIcon from "@mui/icons-material/CloseFullscreen";
import dayjs from "dayjs";

export default function MessageCard({ item, maxHeightMobile = "38vh", maxHeightDesktop = "34vh" }) {
  const isMobile = useMediaQuery("(max-width:600px)");
  const [expanded, setExpanded] = useState(false);
  const viewportRef = useRef(null);

  // auto-scroll to top when expanding
  useEffect(() => {
    if (expanded && viewportRef.current) {
      viewportRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [expanded]);

  const maxH = expanded ? (isMobile ? "75vh" : "60vh") : (isMobile ? maxHeightMobile : maxHeightDesktop);
  const isMirror = typeof item?.number === "string" && item.number.includes(":");

  return (
    <Card
      elevation={6}
      sx={{
        borderRadius: 2,
        border: "1px solid rgba(255,255,255,0.16)",
        backdropFilter: "blur(8px)",
        background: "linear-gradient(145deg, rgba(255,255,255,0.10), rgba(255,255,255,0.05))",
      }}
    >
      <CardContent sx={{ p: { xs: 1.5, sm: 2 } }}>
        <Stack direction="row" spacing={1} alignItems="center" mb={1}>
          <Chip
            label={isMirror ? `Mirror ${item?.number ?? ""}` : `#${item?.number ?? ""}`}
            color="primary"
            variant="outlined"
          />
          {item?.mood && <Chip label={item.mood} size="small" />}
          {item?.createdAt && (
            <Typography variant="caption" color="text.secondary" sx={{ ml: 1 }}>
              {dayjs(item.createdAt).format("MMM D, YYYY h:mm A")}
            </Typography>
          )}
          <Box sx={{ flexGrow: 1 }} />
          <Tooltip title={expanded ? "Collapse" : "Expand"}>
            <IconButton size="small" onClick={() => setExpanded((v) => !v)}>
              {expanded ? <CloseFullscreenIcon fontSize="small" /> : <OpenInFullIcon fontSize="small" />}
            </IconButton>
          </Tooltip>
        </Stack>

        {/* Scrollable message body */}
        <Box
          ref={viewportRef}
          sx={{
            maxHeight: maxH,
            overflowY: "auto",
            pr: 1, // keep text away from scrollbar
            // Subtle, modern scrollbar
            "&::-webkit-scrollbar": { width: 8 },
            "&::-webkit-scrollbar-thumb": {
              backgroundColor: "rgba(255,255,255,0.25)",
              borderRadius: 8,
            },
            "&::-webkit-scrollbar-track": { backgroundColor: "transparent" },
          }}
        >
          <Typography
            sx={{
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
              lineHeight: 1.6,
              letterSpacing: 0.15,
            }}
          >
            {item?.content || item?.message}
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
}
