import { Container, Typography } from "@mui/material";

export default function About() {
  return (
    <Container sx={{ py: 6 }}>
      <Typography variant="h4" gutterBottom>About Angel AI</Typography>
      <Typography color="text.secondary">
        A gentle, empowering oracle that interprets angel numbers with practical guidance
        and a one-line affirmation — powered by your local LLM via Ollama.
      </Typography>
    </Container>
  );
}
