import { useEffect, useRef, useState } from "react";
import {
  Box,
  Paper,
  Stack,
  IconButton,
  Typography,
  Divider,
  Tooltip,
  useMediaQuery,
} from "@mui/material";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import MessageCard from "./MessageCard.jsx";

export default function MessageDock({ items = [] }) {
  const isMobile = useMediaQuery("(max-width:600px)");
  const [expanded, setExpanded] = useState(false);
  const viewportRef = useRef(null);

  // auto-scroll to the newest message
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [items?.length]);

  const baseHeight = isMobile ? 140 : 280;      // collapsed height
  const fullHeight = isMobile ? "75vh" : "50vh"; // expanded height

  return (
    <Box
      sx={{
        position: "fixed",
        left: 0,
        right: 0,
        bottom: 0,
        px: { xs: 1, sm: 2, md: 3 },
        pb: { xs: 1, sm: 2, md: 3 },
        zIndex: (t) => t.zIndex.appBar - 1,
        pointerEvents: "none", // so clicks pass through except panel itself
      }}
    >
      <Paper
        elevation={8}
        sx={{
          mx: "auto",
          width: { xs: "100%", sm: "min(840px, 100%)" },
          borderRadius: 3,
          border: "1px solid rgba(255,255,255,0.16)",
          backdropFilter: "blur(10px)",
          background:
            "linear-gradient(145deg, rgba(255,255,255,0.10), rgba(255,255,255,0.04))",
          pointerEvents: "auto",
        }}
      >
        <Stack direction="row" alignItems="center" px={2} pt={1.25} pb={0.75}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
            Messages
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ ml: 1 }}>
            {items?.length || 0}
          </Typography>
          <Box sx={{ flexGrow: 1 }} />
          <Tooltip title={expanded ? "Collapse" : "Expand"}>
            <IconButton size="small" onClick={() => setExpanded((v) => !v)}>
              {expanded ? <ExpandMoreIcon /> : <ExpandLessIcon />}
            </IconButton>
          </Tooltip>
        </Stack>

        <Divider sx={{ opacity: 0.2 }} />

        <Box
          ref={viewportRef}
          sx={{
            height: expanded ? fullHeight : baseHeight,
            overflowY: "auto",
            px: 2,
            py: 1.5,
            display: "flex",
            flexDirection: "column",
            gap: 1.25,
            // subtle, modern scroll
            "&::-webkit-scrollbar": { height: 8, width: 8 },
            "&::-webkit-scrollbar-thumb": {
              backgroundColor: "rgba(255,255,255,0.2)",
              borderRadius: 8,
            },
          }}
        >
          {items?.length ? (
            items.map((m) => <MessageCard key={m.id ?? Math.random()} item={m} />)
          ) : (
            <Typography variant="body2" color="text.secondary">
              Your guidance will appear here ✨
            </Typography>
          )}
        </Box>
      </Paper>
    </Box>
  );
}
