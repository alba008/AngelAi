// src/components/NumberInput.jsx
import { useState } from "react";
import { Stack, TextField, MenuItem, Button } from "@mui/material";

const MOODS = ["", "calm", "anxious", "curious", "hopeful", "happy"];

export default function NumberInput({ onSubmit, loading }) {
  const [number, setNumber] = useState("");
  const [mood, setMood] = useState("");

  return (
    <Stack spacing={2} direction={{ xs: "column", sm: "row" }}>
      <TextField
        label="Angel number (e.g., 111, 444, 1010)"
        value={number}
        onChange={(e) => setNumber(e.target.value.replace(/\s+/g, ""))}
        fullWidth
      />
      <TextField
        select
        label="Mood (optional)"
        value={mood}
        onChange={(e) => setMood(e.target.value)}
        sx={{ minWidth: 180 }}
      >
        {MOODS.map((m) => (
          <MenuItem key={m} value={m}>
            {m || "—"}
          </MenuItem>
        ))}
      </TextField>
      <Button
        variant="contained"
        disabled={loading || !number}
        onClick={() => onSubmit({ number, mood: mood || undefined })}
      >
        Reveal My Message ✨
      </Button>
    </Stack>
  );
}
