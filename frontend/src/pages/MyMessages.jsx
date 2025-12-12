import { useQuery } from "@apollo/client";
import { Container, Stack, Typography, Alert, CircularProgress } from "@mui/material";
import MessageCard from "../components/MessageCard";
import { QUERY_MESSAGES } from "./gql";

export default function MyMessages() {
  const { data, loading, error } = useQuery(QUERY_MESSAGES, {
    variables: { limit: 50 },
    fetchPolicy: "cache-and-network",
  });

  return (
    <Container sx={{ py: 6 }}>
      <Typography variant="h4" gutterBottom>My Messages</Typography>
      {error && <Alert severity="error">{error.message}</Alert>}
      {loading && <Stack alignItems="center" sx={{ py: 3 }}><CircularProgress /></Stack>}
      <Stack spacing={2}>
        {(data?.messages || []).map((m) => <MessageCard key={m.id} item={m} />)}
      </Stack>
    </Container>
  );
}
