import { useState } from "react";
import { useLocation, useNavigate, Link as RouterLink } from "react-router-dom";
import {
  Box,
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  InputAdornment,
  IconButton,
  Divider,
  Alert,
  Checkbox,
  FormControlLabel,
  Link,
  CircularProgress,
  Stack,
} from "@mui/material";
import { Visibility, VisibilityOff, Mail, Lock } from "@mui/icons-material";
import { useAuth } from "../contexts/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [msg, setMsg] = useState("");
  const [severity, setSeverity] = useState("info");
  const [loading, setLoading] = useState(false);

  const nav = useNavigate();
  const loc = useLocation();
  const next = loc.state?.from?.pathname || "/";

  async function onSubmit(e) {
    e.preventDefault();
    setMsg("");
    setSeverity("info");
    setLoading(true);
    try {
      await login(email, password);
      setSeverity("success");
      setMsg("Logged in — redirecting…");
      setTimeout(() => nav(next, { replace: true }), 500);
    } catch (err) {
      const detail = String(err?.message || "");
      setSeverity("error");
      setMsg(
        detail.toLowerCase().includes("verify")
          ? "Email is not verified. Please check your inbox for the verification link."
          : detail || "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  const canSubmit = email.trim() && password.length >= 1;

  return (
    <Box
      sx={{
        minHeight: "100dvh",
        display: "grid",
        placeItems: "center",
        px: 2,
        // Safe areas for iOS notch/home bar
        pt: "max(16px, env(safe-area-inset-top))",
        pb: "max(16px, env(safe-area-inset-bottom))",
        background:
          "radial-gradient(1200px 600px at 10% -10%, rgba(99,102,241,0.25), transparent), radial-gradient(900px 500px at 90% 110%, rgba(236,72,153,0.22), transparent), linear-gradient(180deg, #0b1020 0%, #0d1326 100%)",
      }}
    >
      <Container maxWidth="xs" disableGutters>
        <Paper
          elevation={6}
          sx={{
            borderRadius: { xs: 3, sm: 4 },
            p: { xs: 2.25, sm: 3 },
            backdropFilter: "blur(6px)",
          }}
        >
          <Stack spacing={2.5}>
            {/* Header */}
            <Box sx={{ textAlign: "center" }}>
              <Typography
                component="h1"
                sx={{
                  fontSize: { xs: "1.8rem", sm: "2rem" },
                  fontWeight: 800,
                  lineHeight: 1.1,
                  letterSpacing: 0.2,
                }}
              >
                Sign in
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>
                Welcome back — let’s get you in.
              </Typography>
            </Box>

            {msg && <Alert severity={severity}>{msg}</Alert>}

            {/* Form */}
            <Box component="form" onSubmit={onSubmit} noValidate>
              <Stack spacing={2.0}>
                <TextField
                  label="Email"
                  type="email"
                  fullWidth
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoFocus
                  // Keep label floated so placeholder is always visible
                  InputLabelProps={{ shrink: true }}
                  inputProps={{
                    inputMode: "email",
                    autoComplete: "username",
                    "aria-label": "Email address",
                  }}
                  size="medium"
                  margin="dense"
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Mail fontSize="small" />
                      </InputAdornment>
                    ),
                    sx: {
                      height: 56,
                      "& .MuiInputBase-input": {
                        fontSize: 16,
                        lineHeight: "24px",
                        py: 1.25, // comfy tap target
                      },
                    },
                  }}
                />

                <TextField
                  label="Password"
                  type={showPw ? "text" : "password"}
                  fullWidth
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  InputLabelProps={{ shrink: true }}
                  inputProps={{
                    autoComplete: "current-password",
                    "aria-label": "Password",
                  }}
                  size="medium"
                  margin="dense"
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Lock fontSize="small" />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          aria-label={showPw ? "Hide password" : "Show password"}
                          onClick={() => setShowPw((s) => !s)}
                          edge="end"
                          size="small"
                        >
                          {showPw ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                    sx: {
                      height: 56,
                      "& .MuiInputBase-input": {
                        fontSize: 16,
                        lineHeight: "24px",
                        py: 1.25,
                      },
                    },
                  }}
                />

                <Stack
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                  sx={{ mt: -0.25 }}
                >
                  <FormControlLabel
                    control={<Checkbox size="small" />}
                    label="Remember me"
                    sx={{ m: 0 }}
                  />
                  <Link component={RouterLink} to="/forgot" underline="hover">
                    Forgot password?
                  </Link>
                </Stack>

                <Button
                  type="submit"
                  variant="contained"
                  fullWidth
                  disableElevation
                  disabled={!canSubmit || loading}
                  sx={{
                    py: 1.25,
                    borderRadius: 2,
                    textTransform: "none",
                    fontWeight: 700,
                    fontSize: 16,
                  }}
                >
                  {loading ? (
                    <Stack direction="row" spacing={1} alignItems="center">
                      <CircularProgress size={18} />
                      <span>Signing in…</span>
                    </Stack>
                  ) : (
                    "Sign in"
                  )}
                </Button>
              </Stack>
            </Box>

            <Divider />

            <Typography variant="body2" color="text.secondary" textAlign="center">
              Don’t have an account?{" "}
              <Link component={RouterLink} to="/register" underline="hover">
                Create one
              </Link>
            </Typography>
          </Stack>
        </Paper>
      </Container>
    </Box>
  );
}
