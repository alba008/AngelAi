// src/layout/MainLayout.jsx
import { Box, Container } from "@mui/material";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import { useUI } from "../contexts/UIContext";

const COLLAPSED_W = 100;
const EXPANDED_W  = 200; // keep this reasonable

export default function MainLayout({ children }) {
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
      {/* Left sidebar */}
      <Sidebar />

      {/* Right: main column */}
      <Box
        component="main"
        sx={(theme) => ({
          flexGrow: 1,
          minWidth: 0,
          ml: { xs: 0, md: `${sidebarWidth}px` }, // leave room for sidebar on desktop
          transition: theme.transitions.create("margin-left", {
            duration: theme.transitions.duration.shorter,
          }),
          display: "flex",
          flexDirection: "column",
          background:
            "radial-gradient(1200px 600px at 10% -10%, rgba(195,166,255,0.15), transparent 60%), radial-gradient(1000px 500px at 120% 10%, rgba(124,247,255,0.12), transparent 60%)",
        })}
      >
        {/* Header */}
        <Header />

        {/* Page content */}
        <Container
          maxWidth="lg"
          sx={{
            py: 3,
            flexGrow: 1,
            display: "flex",
            flexDirection: "column",
            gap: 2,
          }}
        >
          {children}
        </Container>
      </Box>
    </Box>
  );
}
