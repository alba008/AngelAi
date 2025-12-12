// src/components/Sidebar.jsx
import {
  Drawer,
  Box,
  Stack,
  Button,
  IconButton,
  Typography,
  List,
  ListItemButton,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Divider,
  Tooltip,
  Skeleton,
  useMediaQuery,
} from "@mui/material";
import { Link as RouterLink, useLocation, useNavigate } from "react-router-dom";
import AddIcon from "@mui/icons-material/Add";
import MenuOpenIcon from "@mui/icons-material/MenuOpen";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import LogoutIcon from "@mui/icons-material/Logout";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import LoginIcon from "@mui/icons-material/Login";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import { useUI } from "../contexts/UIContext";
import { useRecents } from "../hooks/useRecents";
import { useQuery } from "@apollo/client";
import { QUERY_MESSAGES } from "../pages/gql"; // adjust if needed
import { useAuth } from "../contexts/AuthContext"; // ⬅️ add this

const NAV_WIDTH = 200;
const NAV_WIDTH_COLLAPSED = 100;

const primaryNav = [
  { label: "Home", to: "/", icon: <HomeOutlinedIcon /> },
  { label: "My Messages", to: "/messages", icon: <ChatBubbleOutlineIcon /> },
  { label: "About", to: "/about", icon: <InfoOutlinedIcon /> },
];

/* ----------------------------- String utilities ---------------------------- */

function getInitials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function hashColor(str = "") {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
  const hue = Math.abs(h) % 360;
  return `hsl(${hue}, 60%, 55%)`;
}

function truncate(text = "", max = 64) {
  return text.length <= max ? text : text.slice(0, max - 1) + "…";
}

function stripMarkup(s = "") {
  return s
    .replace(/```[\s\S]*?```/g, "")
    .replace(/`[^`]*`/g, "")
    .replace(/\!\[[^\]]*\]\([^)]+\)/g, "")
    .replace(/\[[^\]]*\]\([^)]+\)/g, "")
    .replace(/https?:\/\/\S+/g, "")
    .replace(/[*_~>#-]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/* ---------------------------- Message accessors ---------------------------- */

function messagesArray(m) {
  if (Array.isArray(m?.messages)) return m.messages;
  if (Array.isArray(m?.messages?.nodes)) return m.messages.nodes;
  if (Array.isArray(m?.items)) return m.items;
  return [];
}

function earliestUserText(m) {
  const arr = messagesArray(m);
  for (let i = 0; i < arr.length; i++) {
    const msg = arr[i];
    const role = (msg.role || msg.senderRole || msg.author || "").toLowerCase();
    if (role.includes("user")) {
      return msg.bodyPlain || msg.bodyText || msg.body || "";
    }
  }
  if (arr.length) {
    const first = arr[0];
    return first.bodyPlain || first.bodyText || first.body || "";
  }
  return m.previewText || "";
}

function latestAssistantText(m) {
  const arr = messagesArray(m);
  for (let i = arr.length - 1; i >= 0; i--) {
    const msg = arr[i];
    const role = (msg.role || msg.senderRole || msg.author || "").toLowerCase();
    if (role.includes("assistant")) {
      return msg.bodyPlain || msg.bodyText || msg.body || "";
    }
  }
  return m.previewText || "";
}

/* ------------------------- Title + preview generators ---------------------- */

function makeTitle(m, { forceAuto = true } = {}) {
  const rawExplicit = (m.title || m.subject || "").trim();
  const looksGeneric =
    !rawExplicit ||
    /^thread\b/i.test(rawExplicit) ||
    /^new chat$/i.test(rawExplicit) ||
    /^untitled$/i.test(rawExplicit) ||
    /^conversation\b/i.test(rawExplicit);

  if (!forceAuto && rawExplicit && !looksGeneric) {
    return rawExplicit;
  }

  const seed = earliestUserText(m);
  const clean = stripMarkup(seed);
  if (clean) {
    const words = clean.split(/\s+/).filter(Boolean).slice(0, 8);
    let t = words.join(" ");
    if (t.length > 48) t = t.slice(0, 47) + "…";
    return t.charAt(0).toUpperCase() + t.slice(1);
  }

  const participants = Array.isArray(m.participants) ? m.participants : [];
  const names = participants
    .map((p) => p?.name || p?.email || "")
    .filter(Boolean)
    .slice(0, 2);
  if (names.length) return names.length === 1 ? names[0] : `${names[0]} ↔ ${names[1]}`;
  return `Conversation ${m.id?.slice(0, 6) ?? ""}`;
}

function sentence1(text = "") {
  const s = stripMarkup(text);
  if (!s) return "";
  const m = s.match(/(.+?[.!?])(\s|$)/);
  return m ? m[1] : s;
}

function makePreviewFirstSentence(m, maxChars = 90) {
  const first = sentence1(latestAssistantText(m));
  return truncate(first, maxChars);
}

/* --------------------------- Avatar display helper ------------------------- */

function makeAvatarData(m) {
  const p =
    Array.isArray(m.participants) &&
    m.participants.find((x) => x?.name || x?.email);
  const display = p?.name || p?.email || "Chat";
  return { display, initials: getInitials(display), bg: hashColor(m.id || display) };
}

/* -------------------------------- Component -------------------------------- */

export default function Sidebar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const isDesktop = useMediaQuery("(min-width:900px)", { noSsr: true, defaultMatches: true });

  const { sidebarOpenMobile, setSidebarOpenMobile, sidebarCollapsed, toggleCollapse } = useUI();
  const { upsertRecent } = useRecents();
  const { user, logout } = useAuth(); // ⬅️ auth hooks
  const isAuthed = !!user;

  const { data, loading, error } = useQuery(QUERY_MESSAGES, {
    variables: { limit: 10 },
    fetchPolicy: "cache-and-network",
  });

  const messages = (data?.messages ?? []).slice(0, 10);
  const width = sidebarCollapsed ? NAV_WIDTH_COLLAPSED : NAV_WIDTH;

  const openThread = (m) => {
    if (!isAuthed) {
      // send to login, preserve where they were going
      navigate("/login", { state: { from: { pathname: `/messages/${m.id}` } } });
      setSidebarOpenMobile(false);
      return;
    }
    const title = makeTitle(m, { forceAuto: true });
    upsertRecent({ id: m.id, title, to: `/messages/${m.id}` });
    navigate(`/messages/${m.id}`);
    setSidebarOpenMobile(false);
  };

  const SidebarContent = (
    <Stack
      sx={{
        height: "100%",
        p: 1.25,
        gap: 1,
        background: "linear-gradient(145deg, rgba(16,16,20,0.70), rgba(16,16,20,0.55))",
        backdropFilter: "blur(12px)",
        borderRight: "1px solid rgba(255,255,255,0.08)",
        color: "rgba(255,255,255,0.92)",
      }}
    >
      {/* Header */}
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ px: 0.75, py: 0.5 }}>
        {!sidebarCollapsed ? (
          <Typography
            variant="subtitle1"
            sx={{
              fontWeight: 800,
              background: "linear-gradient(90deg, #C3A6FF, #7CF7FF)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              letterSpacing: 0.3,
            }}
          >
            Angel AI
          </Typography>
        ) : (
          <Typography sx={{ fontWeight: 800, color: "white", p: 1 }}>A</Typography>
        )}

        {isDesktop ? (
          <Tooltip title={sidebarCollapsed ? "Expand" : "Collapse"}>
            <IconButton size="small" sx={{ p: 1 }} onClick={toggleCollapse}>
              {sidebarCollapsed ? <ChevronRightIcon /> : <MenuOpenIcon />}
            </IconButton>
          </Tooltip>
        ) : null}
      </Stack>

      {/* New Chat */}
      <Button
        component={RouterLink}
        to="/"
        variant="contained"
        startIcon={!sidebarCollapsed && <AddIcon />}
        sx={{
          justifyContent: sidebarCollapsed ? "center" : "flex-start",
          px: sidebarCollapsed ? 0 : 2,
          minHeight: 40,
          borderRadius: 2,
          textTransform: "none",
          background: "linear-gradient(135deg, rgba(195,166,255,0.25), rgba(124,247,255,0.18))",
          border: "1px solid rgba(255,255,255,0.16)",
        }}
        onClick={() => setSidebarOpenMobile(false)}
      >
        {sidebarCollapsed ? <AddIcon /> : "New chat"}
      </Button>

      {/* Scrollable content */}
      <Box sx={{ flex: 1, minHeight: 0, overflowY: "auto", pr: 0.5 }}>
        {/* Primary nav */}
        <List dense sx={{ mt: 0.5 }}>
          {primaryNav.map((n) => {
            const active = pathname === n.to || (n.to !== "/" && pathname.startsWith(n.to));
            return (
              <ListItemButton
                key={n.to}
                component={RouterLink}
                to={n.to}
                sx={{
                  borderRadius: 2,
                  mb: 0.5,
                  gap: 1,
                  color: "inherit",
                  ...(active && {
                    background: "linear-gradient(135deg, rgba(195,166,255,0.18), rgba(124,247,255,0.12))",
                    border: "1px solid rgba(255,255,255,0.12)",
                  }),
                }}
                onClick={() => setSidebarOpenMobile(false)}
              >
                <Box sx={{ display: "grid", placeItems: "center", width: 28 }}>{n.icon}</Box>
                {!sidebarCollapsed && (
                  <ListItemText primary={n.label} primaryTypographyProps={{ noWrap: true }} />
                )}
              </ListItemButton>
            );
          })}
        </List>

        <Divider sx={{ my: 1.25, borderColor: "rgba(255,255,255,0.08)" }} />

        {/* Messages */}
        {!sidebarCollapsed && (
          <Typography variant="caption" sx={{ color: "rgba(255,255,255,0.7)", mb: 0.5, px: 1 }}>
            Messages
          </Typography>
        )}

        {/* Loading */}
        {loading && (
          <List dense>
            {Array.from({ length: 6 }).map((_, i) => (
              <ListItemButton key={`sk-${i}`} sx={{ borderRadius: 2, mb: 0.25 }}>
                {!sidebarCollapsed ? (
                  <>
                    <ListItemAvatar>
                      <Avatar sx={{ width: 28, height: 28 }} />
                    </ListItemAvatar>
                    <ListItemText
                      primary={<Skeleton variant="text" width="80%" />}
                      secondary={<Skeleton variant="text" width="60%" />}
                    />
                  </>
                ) : (
                  <Box sx={{ width: 28, height: 28 }} />
                )}
              </ListItemButton>
            ))}
          </List>
        )}

        {/* Error */}
        {error && !loading && (
          <Typography variant="caption" sx={{ color: "#ffb4b4", px: 1 }}>
            Failed to load messages: {error.message}
          </Typography>
        )}

        {/* List */}
        {!loading && !error && (
          <>
            {messages.length > 0 ? (
              <List dense>
                {messages.map((m) => {
                  const title = makeTitle(m, { forceAuto: true });
                  const preview = makePreviewFirstSentence(m);
                  const { initials, bg, display } = makeAvatarData(m);

                  return (
                    <ListItemButton
                      key={m.id}
                      onClick={() => openThread(m)}
                      sx={{
                        borderRadius: 2,
                        mb: 0.25,
                        color: "inherit",
                        alignItems: "flex-start",
                        gap: 1,
                        justifyContent: sidebarCollapsed ? "center" : "flex-start",
                        py: sidebarCollapsed ? 0.5 : 0.75,
                      }}
                    >
                      <ListItemAvatar sx={{ minWidth: sidebarCollapsed ? 0 : 40 }}>
                        <Avatar
                          sx={{ width: 28, height: 28, fontSize: 12, bgcolor: bg }}
                          aria-label={display}
                        >
                          {initials}
                        </Avatar>
                      </ListItemAvatar>

                      {!sidebarCollapsed && (
                        <Tooltip title={title} placement="right">
                          <ListItemText
                            primary={title}
                            primaryTypographyProps={{
                              noWrap: true,
                              fontSize: 14,
                              lineHeight: 1.2,
                              fontWeight: 600,
                            }}
                            secondary={preview}
                            secondaryTypographyProps={{
                              noWrap: true,
                              fontSize: 12,
                              lineHeight: 1.2,
                              color: "rgba(255,255,255,0.7)",
                            }}
                          />
                        </Tooltip>
                      )}
                    </ListItemButton>
                  );
                })}
              </List>
            ) : (
              <Typography variant="caption" sx={{ opacity: 0.7, px: sidebarCollapsed ? 0 : 1 }}>
                {sidebarCollapsed ? "—" : "No messages yet"}
              </Typography>
            )}
          </>
        )}
      </Box>

      {/* Footer (auth-aware) */}
      <Stack
        direction="row"
        alignItems="center"
        justifyContent={sidebarCollapsed ? "center" : "space-between"}
        sx={{ px: 0.5, py: 0.5, gap: 0.5 }}
      >
        <IconButton size="small" onClick={() => navigate("/settings")}>
          <SettingsOutlinedIcon />
        </IconButton>

        {!sidebarCollapsed && (
          <>
            {isAuthed ? (
              <Stack
                direction="row"
                spacing={1}
                alignItems="center"
                sx={{ flex: 1, minWidth: 0, px: 1 }}
              >
                <Avatar
                  sx={{
                    width: 24,
                    height: 24,
                    bgcolor: hashColor(user.email || user.username || "me"),
                    fontSize: 12,
                  }}
                >
                  {getInitials(user.display_name || user.username || user.email || "Me")}
                </Avatar>
                <Typography
                  variant="caption"
                  noWrap
                  sx={{ opacity: 0.85, flex: 1, minWidth: 0 }}
                  title={user.email || user.username}
                >
                  {(user.display_name?.trim() || user.username || user.email) + (user.emailaddress_verified ? "" : " • Unverified")}
                </Typography>
                <Tooltip title="Account">
                  <IconButton size="small" onClick={() => navigate("/account")}>
                    <AccountCircleIcon />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Logout">
                  <IconButton
                    size="small"
                    onClick={() => {
                      logout();
                      navigate("/login");
                    }}
                  >
                    <LogoutIcon />
                  </IconButton>
                </Tooltip>
              </Stack>
            ) : (
              <Button
                size="small"
                variant="outlined"
                startIcon={<LoginIcon />}
                onClick={() => navigate("/login")}
                sx={{
                  borderRadius: 2,
                  textTransform: "none",
                  ml: "auto",
                }}
              >
                Sign in
              </Button>
            )}
          </>
        )}

        {sidebarCollapsed && (
          <>
            {isAuthed ? (
              <Tooltip title="Account">
                <IconButton size="small" onClick={() => navigate("/account")}>
                  <AccountCircleIcon />
                </IconButton>
              </Tooltip>
            ) : (
              <Tooltip title="Sign in">
                <IconButton size="small" onClick={() => navigate("/login")}>
                  <LoginIcon />
                </IconButton>
              </Tooltip>
            )}
            {isAuthed && (
              <Tooltip title="Logout">
                <IconButton
                  size="small"
                  onClick={() => {
                    logout();
                    navigate("/login");
                  }}
                >
                  <LogoutIcon />
                </IconButton>
              </Tooltip>
            )}
          </>
        )}
      </Stack>
    </Stack>
  );

  return (
    <Box
      sx={{
        position: "fixed",
        left: 0,
        top: 0,
        height: "100vh",
        width,
        zIndex: (t) => t.zIndex.appBar - 1,
      }}
    >
      <Drawer
        variant={isDesktop ? "permanent" : "temporary"}
        open={isDesktop ? true : sidebarOpenMobile}
        onClose={() => setSidebarOpenMobile(false)}
        PaperProps={{
          sx: {
            width: isDesktop ? width : NAV_WIDTH,
            boxSizing: "border-box",
            overflow: "hidden",
            background: "transparent",
          },
        }}
      >
        {SidebarContent}
      </Drawer>
    </Box>
  );
}
