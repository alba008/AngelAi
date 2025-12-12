// src/layouts/AppShell.jsx
import { Box, Container } from "@mui/material";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import { useUI } from "../contexts/UIContext";

const COLLAPSED_W = 78;
const EXPANDED_W  = 680; // your wide sidebar

export default function AppShell() {
  const { sidebarCollapsed } = useUI();
  const sidebarWidth = sidebarCollapsed ? COLLAPSED_W : EXPANDED_W;

  return (
    <Box
      sx={{
        display: "flex",
        minHeight: "100vh",
        bgcolor: "background.default",
      }}
    >
      {/* Sidebar sits on the left */}
      <Sidebar />

      {/* Main content column */}
      <Box
        component="main"
        sx={(theme) => ({
          flexGrow: 1,
          minWidth: 0,
          // leave space for the sidebar on desktop (if Sidebar is fixed-width)
          ml: { xs: 0, md: `${sidebarWidth}px` },
          transition: theme.transitions.create("margin-left", {
            duration: theme.transitions.duration.shorter,
          }),
          display: "flex",
          flexDirection: "column",
          background:
            "radial-gradient(1200px 600px at 10% -10%, rgba(195,166,255,0.15), transparent 60%), radial-gradient(1000px 500px at 120% 10%, rgba(124,247,255,0.12), transparent 60%)",
        })}
      >
        {/* Normal header (no sticky, no tricks) */}
        <Header />

        {/* Page content area */}
        <Container
          maxWidth="lg"
          sx={{
            py: 3,
            // let pages grow naturally, but this helps them take space
            flexGrow: 1,
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/* React Router renders the current page here */}
          <Outlet />
        </Container>
      </Box>
    </Box>
  );
}
