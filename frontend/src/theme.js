import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    mode: "dark",
    primary: { main: "#C3A6FF" },
    secondary: { main: "#7CF7FF" },
    background: { default: "#0B0C10", paper: "rgba(255,255,255,0.06)" },
    width:{md: '1100px'},

  },
  shape: { borderRadius: 16 },
  typography: {
    fontFamily: ["Inter", "system-ui", "Segoe UI", "Roboto"].join(","),
    h2: { fontWeight: 800, letterSpacing: 0.3 },
  },
  components: {
    MuiAppBar: {
      styleOverrides: {
        root: {
          backdropFilter: "blur(10px)",
          background:
            "linear-gradient(135deg, rgba(195,166,255,0.22), rgba(124,247,255,0.18))",
          borderBottom: "1px solid rgba(255,255,255,0.12)",
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          background:
            "linear-gradient(145deg, rgba(255,255,255,0.06), rgba(255,255,255,0.03))",
          border: "1px solid rgba(255,255,255,0.08)",
        },
      },
    },
  },
});

export default theme;
