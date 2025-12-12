// src/pages/MessageThread.jsx
import { useEffect, useMemo } from "react";
import { useParams } from "react-router-dom";
import { Container, Stack, Typography, CircularProgress, Alert } from "@mui/material";
import { useQuery } from "@apollo/client";
import { useRecents } from "../hooks/useRecents";
import { QUERY_MESSAGES } from "./gql";

function inferTitle(msg, id) {
  return (
    (msg?.number && String(msg.number).trim()) ||
    (msg?.content ? msg.content.replace(/\s+/g, " ").slice(0, 48) : `Message ${id}`)
  );
}

export default function MessageThread() {
  const { id } = useParams();

  const { data, loading, error } = useQuery(QUERY_MESSAGES, {
    variables: { limit: 200 },           // ensure it includes the target msg
    fetchPolicy: "cache-first",
  });

  const msg = useMemo(
    () => (data?.messages || []).find((x) => String(x.id) === String(id)),
    [data, id]
  );

  const title = useMemo(() => inferTitle(msg, id), [msg, id]);

  const { upsertRecent } = useRecents();
  useEffect(() => {
    if (!id) return;
    upsertRecent({ id, title, to: `/messages/${id}` });
  }, [id, title, upsertRecent]);

  if (loading) return <Stack alignItems="center" sx={{ py: 6 }}><CircularProgress /></Stack>;
  if (error)   return <Alert severity="error">{error.message}</Alert>;
  if (!msg)    return <Alert severity="info">Message not found.</Alert>;

  return (
    <Container sx={{ py: 6 }}>
      <Typography variant="h5" gutterBottom>{title}</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        {new Date(msg.createdAt).toLocaleString()}
      </Typography>
      <Typography whiteSpace="pre-wrap">{msg.content}</Typography>
    </Container>
  );
}
