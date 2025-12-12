import { useState } from "react";
import { authApi } from "../lib/fetchWithAuth";

export default function Register() {
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    setMsg("");
    const r = await fetch(`${authApi.base}/api/users/auth/register/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, username }),
    });
    const data = await r.json().catch(() => ({}));
    setMsg(r.ok ? "Registered! Now login." : data.detail || "Registration failed");
  }

  return (
    <div style={{ maxWidth: 420, margin: "4rem auto" }}>
      <h1>Register</h1>
      <form onSubmit={onSubmit}>
        <label>Email<br/><input value={email} onChange={(e)=>setEmail(e.target.value)} /></label><br/>
        <label>Username<br/><input value={username} onChange={(e)=>setUsername(e.target.value)} /></label><br/>
        <label>Password<br/><input type="password" value={password} onChange={(e)=>setPassword(e.target.value)} /></label><br/>
        <button type="submit">Create account</button>
      </form>
      {msg && <p>{msg}</p>}
    </div>
  );
}
