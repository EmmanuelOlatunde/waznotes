import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export default function LoginPage() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(phone, password);
      nav("/");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center",
      justifyContent: "center", padding: "24px",
    }}>
      <div style={{ width: "100%", maxWidth: 360 }}>
        <div style={{ marginBottom: 32 }}>
          <div style={{
            fontFamily: "var(--mono)", fontSize: 11, color: "var(--green)",
            letterSpacing: "0.15em", marginBottom: 8, textTransform: "uppercase",
          }}>
            WazNotes
          </div>
          <h1 style={{ fontSize: 22, fontWeight: 500, color: "var(--text)", fontFamily: "var(--mono)" }}>
            Sign in
          </h1>
          <p style={{ color: "var(--text2)", fontSize: 13, marginTop: 6 }}>
            Your WhatsApp notes, organised.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 6, fontFamily: "var(--mono)" }}>
              Phone number
            </label>
            <input
              type="tel"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              placeholder="+234 801 234 5678"
              required
              style={{
                width: "100%", padding: "10px 12px", background: "var(--bg2)",
                border: "0.5px solid var(--border2)", borderRadius: "var(--radius)",
                color: "var(--text)", fontSize: 14, outline: "none",
                fontFamily: "var(--mono)",
              }}
            />
          </div>

          <div style={{ marginBottom: 24 }}>
            <label style={{ display: "block", fontSize: 12, color: "var(--text2)", marginBottom: 6, fontFamily: "var(--mono)" }}>
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              style={{
                width: "100%", padding: "10px 12px", background: "var(--bg2)",
                border: "0.5px solid var(--border2)", borderRadius: "var(--radius)",
                color: "var(--text)", fontSize: 14, outline: "none",
                fontFamily: "var(--mono)",
              }}
            />
          </div>

          {error && (
            <p style={{ color: "var(--red)", fontSize: 13, marginBottom: 16, fontFamily: "var(--mono)" }}>
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%", padding: "11px", background: "var(--green)",
              color: "#000", border: "none", borderRadius: "var(--radius)",
              fontSize: 14, fontWeight: 500, cursor: loading ? "not-allowed" : "pointer",
              opacity: loading ? 0.7 : 1, fontFamily: "var(--mono)",
              letterSpacing: "0.02em",
            }}
          >
            {loading ? "Signing in..." : "Sign in →"}
          </button>
        </form>
      </div>
    </div>
  );
}
