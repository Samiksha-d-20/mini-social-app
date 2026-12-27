import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../services/api";
export default function Register() {
  const [form, setForm] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();
  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await register(form);
      navigate("/");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };
  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-brand">gather</div>
        <h1>Create your account</h1>
        <p className="muted">A little corner of the internet to share.</p>
        <form onSubmit={submit} className="stack-form">
          <label>
            Full name
            <input
              name="name"
              required
              minLength="2"
              maxLength="40"
              value={form.name}
              onChange={update}
              placeholder="Your name"
            />
          </label>
          <label>
            Username
            <input
              name="username"
              required
              minLength="3"
              maxLength="20"
              pattern="[A-Za-z0-9_]+"
              value={form.username}
              onChange={update}
              placeholder="your_handle"
            />
          </label>
          <label>
            Email
            <input
              name="email"
              type="email"
              required
              value={form.email}
              onChange={update}
              placeholder="you@example.com"
            />
          </label>
          <label>
            Password
            <input
              name="password"
              type="password"
              required
              minLength="8"
              value={form.password}
              onChange={update}
              placeholder="At least 8 characters"
            />
          </label>
          {error && <p className="inline-error">{error}</p>}
          <button className="button" disabled={busy}>
            {busy ? "Creating account…" : "Create account"}
          </button>
        </form>
        <p className="auth-switch">
          Already registered? <Link to="/login">Log in</Link>
        </p>
      </section>
    </main>
  );
}
