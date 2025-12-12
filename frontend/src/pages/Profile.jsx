import { useState } from "react";
import { useAuth } from "../context/AuthProvider";
import { fetchWithAuth } from "../lib/fetchWithAuth";

export default function Profile() {
  const { user, refreshProfile, logout } = useAuth();
  const [msg, setMsg] = useState("");
  const [oldp, setOldp] = useState("");
  const [newp, setNewp] = useState("");

  if (!user) return null;

  async function resendVerification() {
    setMsg("");
    const r = await fetchWithAuth("/api/users/auth/send-verification/", { method: "POST" });
    const data = await r.json().catch(()=>({}));
    setMsg(data.detail || (r.ok ? "Sent." : "Failed."));
  }

  async function changePassword(e) {
    e.preventDefault();
    setMsg("");
    const r = await fetchWithAuth("/api/users/me/change-password/", {
      method: "POST",
      body: JSON.stringify({ old_password: oldp, new_password: newp }),
    });
    const data = await r.json().catch(()=>({}));
    setMsg(data.detail || (r.ok ? "Password changed." : "Failed."));
    if (r.ok) { setOldp(""); setNewp(""); }
  }

  return (
    <div style={{ maxWidth: 640, margin: "2rem auto" }}>
      <h1>My Profile</h1>
      <pre>{JSON.stringify(user, null, 2)}</pre>

      {!user.emailaddress_verified && (
        <div style={{ padding: 12, background: "#fff3cd", border: "1px solid #ffeeba", borderRadius: 8 }}>
          <b>Email not verified.</b> <button onClick={resendVerification}>Send verification link</button>
        </div>
      )}

      <h2>Change password</h2>
      <form onSubmit={changePassword}>
        <label>Old password<br/><input type="password" value={oldp} onChange={e=>setOldp(e.target.value)} /></label><br/>
        <label>New password<br/><input type="password" value={newp} onChange={e=>setNewp(e.target.value)} /></label><br/>
        <button type="submit">Update</button>
      </form>

      {msg && <p>{msg}</p>}
      <p><button onClick={logout}>Log out</button></p>

      <p><button onClick={refreshProfile}>Refresh profile</button></p>
    </div>
  );
}
