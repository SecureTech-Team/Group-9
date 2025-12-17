import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import "../style/login.css";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");

  const onSubmit = async (e) => {
    e.preventDefault();
    setErr("");

    const res = await login({ username, password });

    if (!res?.ok) {
      setErr(res?.message || "Login failed");
      return;
    }

    // ✅ LOGIN OK → PROTECTED DASHBOARD
    navigate("/app", { replace: true });
  };

  return (
    <div className="login-wrap">
      <div className="login-card">
        <h2>Ransomware SOC</h2>
        <p className="muted">Login to continue</p>

        <form onSubmit={onSubmit}>
          <label>Username</label>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />

          <label>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {err && <div className="login-error">{err}</div>}

          <button type="submit">Login</button>
        </form>
      </div>
    </div>
  );
}
