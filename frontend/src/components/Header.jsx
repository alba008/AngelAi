// src/components/Header.jsx
import {
    AppBar,
    Toolbar,
    Typography,
    IconButton,
    Box,
    useMediaQuery,
    keyframes,
  } from "@mui/material";
  import MenuIcon from "@mui/icons-material/Menu";
  import { useUI } from "../contexts/UIContext";
  
  /** Animations */
  const bgShift = keyframes`
    0% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
  `;
  const shimmer = keyframes`
    0% { background-position: -200% 0; }
    100% { background-position: 200% 0; }
  `;
  const twinkle = keyframes`
    0%, 100% { opacity: .15; transform: scale(1); }
    50% { opacity: .45; transform: scale(1.06); }
  `;
  
  export default function Header() {
    const isMobile = useMediaQuery("(max-width:900px)");
    const { toggleMobile } = useUI();
  
    return (
      <AppBar
        elevation={0}
        position="sticky"
        sx={{
          // FULL WIDTH on all breakpoints
          ml: 0,
          width: "100%",
          zIndex: (t) => t.zIndex.appBar,     // ✅ default layer
          transition: "all .25s ease",
          background:
            "linear-gradient(115deg, rgba(23,22,34,0.65), rgba(23,22,34,0.45))," +
            "linear-gradient(135deg, #C3A6FF33, #7CF7FF26, #E8B4FF2e, #8AF8FF26)",
          backgroundSize: "auto, 200% 200%",
          animation: `${bgShift} 16s ease-in-out infinite`,
          borderBottom: "1px solid rgba(255,255,255,0.12)",
          backdropFilter: "blur(12px)",
          overflow: "hidden",
        }}
      >
        {/* glow + stars */}
        <Box
          aria-hidden
          sx={{
            position: "absolute",
            inset: "-40% -10% auto -10%",
            height: 240,
            background:
              "radial-gradient(closest-side, rgba(195,166,255,0.22), transparent 65%)",
            filter: "blur(20px)",
            pointerEvents: "none",
          }}
        />
        <Box
          aria-hidden
          sx={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            "&::before, &::after": {
              content: '""',
              position: "absolute",
              inset: 0,
              backgroundImage:
                "radial-gradient(1px 1px at 20% 30%, rgba(255,255,255,0.6) 0, transparent 60%)," +
                "radial-gradient(1px 1px at 70% 45%, rgba(255,255,255,0.5) 0, transparent 60%)," +
                "radial-gradient(1px 1px at 40% 70%, rgba(255,255,255,0.4) 0, transparent 60%)," +
                "radial-gradient(1px 1px at 85% 20%, rgba(255,255,255,0.5) 0, transparent 60%)",
              animation: `${twinkle} 5.5s ease-in-out infinite`,
            },
            "&::after": { filter: "blur(0.2px)", animationDuration: "7.5s", opacity: 0.7 },
          }}
        />
  
        <Toolbar
          sx={{
            minHeight: 72,
            position: "relative",
            // center the contents
            justifyContent: "center",
            pb:{sx:'15px'}
          }}
        >
          {/* mobile burger (absolute left so title stays centered) */}
          <IconButton
            color="inherit"
            onClick={toggleMobile}
            sx={{ position: "absolute", left: 8, display: { xs: "inline-flex", md: "none" }, zIndex: 1 }}
            aria-label="Open navigation"
          >
            <MenuIcon />
          </IconButton>
  
          {/* centered shimmering logo */}
          <Typography
            variant="h6"
            sx={{
              fontWeight: 900,
              letterSpacing: 0.4,
              background:
                "linear-gradient(90deg, #C3A6FF, #7CF7FF, #E8B4FF, #8AF8FF, #C3A6FF)",
              backgroundSize: "300% 100%",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              animation: `${shimmer} 4.5s linear infinite`,
              textShadow: "0 0 12px rgba(195,166,255,0.35), 0 0 24px rgba(124,247,255,0.25)",
            }}
          >
            Angel AI ✨
          </Typography>
        </Toolbar>
      </AppBar>
    );
  }
  