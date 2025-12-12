// src/pages/HomePage.jsx
import { useEffect, useRef, useState, useMemo } from "react";
import { useMutation } from "@apollo/client";
import {
  Stack,
  Typography,
  Alert,
  CircularProgress,
  Fade,
  Box,
  Paper,
  Divider,
  Chip,
  Fab,
  useMediaQuery,
} from "@mui/material";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import NumberInput from "../components/NumberInput.jsx";
import MessageCard from "../components/MessageCard.jsx";
import { MUTATE_INTERPRET } from "./gql";

const NEWEST_AT_BOTTOM = true;

export default function HomePage() {
  const [messages, setMessages] = useState([]);
  const viewportRef = useRef(null);
  const newestAtBottom = NEWEST_AT_BOTTOM;

  const isSmall = useMediaQuery("(max-width:600px)", { noSsr: true });
  const prefersReducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [showJump, setShowJump] = useState(false);

  const [interpret, { loading, error }] = useMutation(MUTATE_INTERPRET, {
    onCompleted: (res) => {
      const msg = res?.interpretNumberOrMirror;
      if (!msg) return;
      setMessages((prev) => (newestAtBottom ? [...prev, msg] : [msg, ...prev]));
      queueMicrotask(scrollToEdgeSmooth);
    },
  });

  const handleSubmit = (vars) =>
    interpret({ variables: vars }).catch(() => {
      // error is already exposed via `error` state
    });

  const examples = useMemo(
    () => [
      { label: "11:11", vars: { mirrorHour: "11:11", mood: "hopeful" } },
      { label: "19:19", vars: { mirrorHour: "19:19", mood: "hopeful" } },
      { label: "22:22", vars: { mirrorHour: "22:22", mood: "neutral" } },
      { label: "777", vars: { number: "777", mood: "grateful" } },
      { label: "1234", vars: { number: "1234", mood: "curious" } },
    ],
    []
  );

  // ---- Rotating hero subtitle ----
  const subtitles = useMemo(
    () => [
      "The numbers you notice are not random — they’re invitations.",
      "When patterns repeat, your angels are gently getting your attention.",
      "Every sequence carries a message about where you are and what’s ahead.",
      "You’re not alone in this moment — your guides are closer than you think.",
      "Trust what brought you here. Let’s listen to what your numbers are saying.",
    ],
    []
  );

  const [subtitleIndex, setSubtitleIndex] = useState(0);
  const [subtitleVisible, setSubtitleVisible] = useState(true);

  useEffect(() => {
    if (subtitles.length <= 1) return;

    if (prefersReducedMotion) {
      // Rotate text without animation
      const id = setInterval(() => {
        setSubtitleIndex((i) => (i + 1) % subtitles.length);
      }, 6000);
      return () => clearInterval(id);
    }

    // With animation: fade out → swap text → fade in
    const intervalId = setInterval(() => {
      setSubtitleVisible(false);
      const timeoutId = setTimeout(() => {
        setSubtitleIndex((i) => (i + 1) % subtitles.length);
        setSubtitleVisible(true);
      }, 300); // fade-out duration

      // cleanup for the timeout
      return () => clearTimeout(timeoutId);
    }, 6500);

    return () => clearInterval(intervalId);
  }, [prefersReducedMotion, subtitles.length]);

  // ---- Scroll helpers ----
  function scrollToEdgeSmooth() {
    const el = viewportRef.current;
    if (!el) return;
    const opts = prefersReducedMotion ? {} : { behavior: "smooth" };
    el.scrollTo({ top: newestAtBottom ? el.scrollHeight : 0, ...opts });
  }

  useEffect(() => {
    scrollToEdgeSmooth();
  }, []); // initial position

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const onScroll = () => {
      if (newestAtBottom) {
        const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 40;
        setShowJump(!atBottom && messages.length > 0);
      } else {
        const atTop = el.scrollTop < 40;
        setShowJump(!atTop && messages.length > 0);
      }
    };

    el.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => el.removeEventListener("scroll", onScroll);
  }, [messages.length, newestAtBottom]);

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: 2,
        pt: { xs: 1, sm: 2 },
        pb: { xs: 2, sm: 3 },
      }}
    >
      {/* Hero */}
      <Fade in timeout={prefersReducedMotion ? 0 : 500}>
        <Box sx={{ textAlign: "center" }}>
        <Typography
  variant={isSmall ? "h4" : "h3"}
  sx={{
    fontWeight: 700,
    letterSpacing: 0.5,
    mb: 0.5,
    lineHeight: 1.15,
    fontFamily: `"Pacifico", "Segoe Script", "Lucida Handwriting", cursive`,
  }}
>
  Your guardians are speaking to you in numbers
</Typography>

<Typography
  variant="overline"
  color="text.secondary"
  sx={{
    letterSpacing: 2,
    textTransform: "uppercase",
    display: "block",
    mb: 1,
  }}
>
  Guided • Protected • Never alone
</Typography>



          {/* Animated / rotating subtitle */}
          <Box
            sx={{
              minHeight: 40, // reserve space so layout doesn’t jump
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              mb: 0.5,
            }}
          >
            <Fade
              in={subtitleVisible || prefersReducedMotion}
              timeout={prefersReducedMotion ? 0 : { enter: 400, exit: 250 }}
              key={subtitleIndex}
            >
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{
                  maxWidth: 520,
                  mx: "auto",
                }}
              >
                {subtitles[subtitleIndex]}
              </Typography>
            </Fade>
          </Box>

          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ mt: 0.5 }}
          >
            Enter an angel number or mirror hour — your message will appear above the input.
          </Typography>

          <Stack
            direction="row"
            spacing={1}
            flexWrap="wrap"
            justifyContent="center"
            sx={{ mt: 1.5 }}
          >
            {examples.map((ex) => (
              <Chip
                key={ex.label}
                label={ex.label}
                variant="outlined"
                onClick={() => handleSubmit(ex.vars)}
                sx={{
                  backdropFilter: "blur(6px)",
                  borderColor: "rgba(255,255,255,0.24)",
                }}
              />
            ))}
          </Stack>
        </Box>
      </Fade>

      {/* Messages viewport + composer */}
      <Paper
        elevation={6}
        sx={{
          mt: 1,
          borderRadius: 3,
          border: "1px solid rgba(255,255,255,0.12)",
          backdropFilter: "blur(10px)",
          background:
            "linear-gradient(145deg, rgba(255,255,255,0.08), rgba(255,255,255,0.03))",
          display: "flex",
          flexDirection: "column",
          minHeight: 320,
        }}
      >
        {/* Scrollable list */}
        <Box
          ref={viewportRef}
          sx={{
            position: "relative",
            flex: 1,
            minHeight: 0,
            minWidth: 0,
            overflowY: "auto",
            p: { xs: 1.25, sm: 2 },
            display: "flex",
            flexDirection: "column",
            gap: 1.25,
            WebkitOverflowScrolling: "touch",
            "&::-webkit-scrollbar": { width: 8 },
            "&::-webkit-scrollbar-thumb": {
              backgroundColor: "rgba(255,255,255,0.25)",
              borderRadius: 8,
            },
          }}
        >
          {messages.length === 0 ? (
            <Box
              sx={{
                display: "grid",
                placeItems: "center",
                textAlign: "center",
                minHeight: { xs: 240, sm: 300 },
                px: 2,
              }}
            >
              <Typography variant="body1" color="text.secondary">
                Your guidance will appear here ✨
              </Typography>
            </Box>
          ) : (
            (newestAtBottom ? messages : [...messages].reverse()).map((m) => (
              <MessageCard
                key={m.id ?? `${m.createdAt}-${Math.random()}`}
                item={m}
              />
            ))
          )}

          {showJump && (
            <Fab
              size="small"
              color="primary"
              aria-label="Jump to latest"
              onClick={scrollToEdgeSmooth}
              sx={{
                position: "sticky",
                alignSelf: "flex-end",
                bottom: 8,
                mr: 0.5,
                boxShadow: 6,
              }}
            >
              <KeyboardArrowDownIcon />
            </Fab>
          )}
        </Box>

        <Divider sx={{ opacity: 0.15 }} />

        {/* Composer */}
        <Box
          sx={{
            p: { xs: 1.25, sm: 1.75 },
            background:
              "linear-gradient(145deg, rgba(255,255,255,0.10), rgba(255,255,255,0.05))",
            borderTop: "1px solid rgba(255,255,255,0.12)",
            borderBottomLeftRadius: 12,
            borderBottomRightRadius: 12,
          }}
        >
          <Stack spacing={1.25}>
            <NumberInput onSubmit={handleSubmit} loading={loading} />
            {!!error && (
              <Alert severity="error" sx={{ mt: 0.25 }}>
                {error.message}
              </Alert>
            )}
            {loading && (
              <Stack alignItems="center" sx={{ py: 0.5 }}>
                <CircularProgress size={22} />
              </Stack>
            )}
          </Stack>
        </Box>
      </Paper>
    </Box>
  );
}
