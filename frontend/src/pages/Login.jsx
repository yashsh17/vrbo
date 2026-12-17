import { useState } from "react";
import axios from "axios";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "./Auth.css";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogin = async (event) => {
    event.preventDefault();
    setError("");

    try {
      const res = await axios.post("http://localhost:5000/api/auth/login", {
        email,
        password,
      });

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      const returnPath = location.state?.from;
      if (typeof returnPath === "string" && returnPath.startsWith("/")) {
        navigate(returnPath, {
          replace: true,
          state: { bookingDates: location.state?.bookingDates },
        });
      } else if (res.data.user.role === "admin") {
        navigate("/admin");
      } else {
        navigate("/");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <main className="auth-wrapper login-wrapper">
      <section className="auth-card login-card" aria-labelledby="login-title">
        <div className="login-brand-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2h-5v-6h-4v6H5a2 2 0 0 1-2-2z" />
            <path d="M8 9h.01M16 9h.01" />
          </svg>
        </div>
        <p className="login-eyebrow">WELCOME TO VRBO</p>
        <h1 className="auth-title" id="login-title">Welcome back</h1>
        <p className="auth-subtitle">Login to continue booking homes</p>

        <form className="login-form" onSubmit={handleLogin}>
          <label className="login-field">
            <span className="login-field-label">Email address</span>
            <span className="login-input-wrap">
              <svg className="login-field-icon" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 6.5h16a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 1-1.5 1.5H4A1.5 1.5 0 0 1 2.5 16V8A1.5 1.5 0 0 1 4 6.5Z" />
                <path d="m3.5 8 8.5 6 8.5-6" />
              </svg>
              <input
                className="login-input"
                type="email"
                name="email"
                placeholder="you@example.com"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </span>
          </label>

          <label className="login-field">
            <span className="login-field-label">Password</span>
            <span className="login-input-wrap">
              <svg className="login-field-icon" viewBox="0 0 24 24" aria-hidden="true">
                <rect x="4" y="10" width="16" height="11" rx="2" />
                <path d="M8 10V7a4 4 0 1 1 8 0v3M12 14v3" />
              </svg>
              <input
                className="login-input"
                type="password"
                name="password"
                placeholder="Enter your password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </span>
          </label>

          {error && <p className="login-error" role="alert">{error}</p>}

          <button className="auth-btn login-btn" type="submit">
            <span>Login</span>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </button>
        </form>

        <p className="auth-footer login-footer">
          Don’t have an account?{" "}
          <Link to="/register" className="auth-link">Sign Up</Link>
        </p>
      </section>
    </main>
  );
}

export default Login;
