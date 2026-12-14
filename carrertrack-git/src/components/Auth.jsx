
import React, { useState } from "react";
import {
  ArrowRight,
  BriefcaseBusiness,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Target,
} from "lucide-react";

// API configuration
const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function Auth({ onLogin }) {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please complete all required fields.");
      return;
    }

    if (!isLogin && !name.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      const endpoint = isLogin ? "login" : "register";

      const response = await fetch(
        `${API_BASE_URL}/auth/${endpoint}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(
            isLogin
              ? {
                  email: email.trim(),
                  password,
                }
              : {
                  name: name.trim(),
                  email: email.trim(),
                  password,
                }
          ),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Something went wrong."
        );
      }

      if (!data.user || !data.token) {
        throw new Error(
          "The server returned an incomplete response."
        );
      }

      onLogin(data);
    } catch (err) {
      console.error("Authentication error:", err);

      setError(
        err.message === "Failed to fetch"
          ? "Unable to connect to the server. Please try again."
          : err.message || "Unable to connect to the server."
      );
    } finally {
      setLoading(false);
    }
  }

  function switchMode() {
    setIsLogin((current) => !current);
    setError("");
    setPassword("");
    setShowPassword(false);
  }

  return (
    <main className="auth-page">
      <div className="auth-layout">

        {/* Brand information */}
        <section className="auth-story">
          <a href="/" className="auth-brand">
            <span className="auth-brand-mark">
              <BriefcaseBusiness size={19} />
            </span>

            <span>
              careertrack<span className="brand-period">.</span>
            </span>
          </a>

          <div className="auth-story-content">
            <span className="auth-kicker">
              YOUR NEXT CHAPTER STARTS HERE
            </span>

            <h1>
              Make your career
              <span> move forward.</span>
            </h1>

            <p>
              A focused workspace to manage applications,
              prepare for interviews and build the skills
              that move your career ahead.
            </p>

            <div className="auth-benefits">

              <div className="auth-benefit">
                <span className="auth-benefit-icon">
                  <Target size={17} />
                </span>

                <div>
                  <strong>Stay organized</strong>
                  <span>
                    Keep every opportunity in one place.
                  </span>
                </div>
              </div>

              <div className="auth-benefit">
                <span className="auth-benefit-icon">
                  <BriefcaseBusiness size={17} />
                </span>

                <div>
                  <strong>Track your progress</strong>
                  <span>
                    Understand your placement journey.
                  </span>
                </div>
              </div>

              <div className="auth-benefit">
                <span className="auth-benefit-icon">
                  <ShieldCheck size={17} />
                </span>

                <div>
                  <strong>Build with consistency</strong>
                  <span>
                    Turn small steps into real progress.
                  </span>
                </div>
              </div>

            </div>
          </div>

          <p className="auth-story-footer">
            CareerTrack · Your personal career workspace
          </p>
        </section>

        {/* Login / registration */}
        <section className="auth-form-section">
          <div className="auth-card">

            <div className="auth-mobile-brand">
              <span className="auth-brand-mark">
                <BriefcaseBusiness size={18} />
              </span>

              careertrack<span className="brand-period">.</span>
            </div>

            <div className="auth-heading">
              <span className="auth-kicker">
                {isLogin ? "WELCOME BACK" : "GET STARTED"}
              </span>

              <h2>
                {isLogin
                  ? "Sign in to your account"
                  : "Create your account"}
              </h2>

              <p>
                {isLogin
                  ? "Enter your details to access your workspace."
                  : "Set up your account and start organizing your career."}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="auth-form">

              {!isLogin && (
                <label className="auth-field">
                  <span>Full name</span>

                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    autoComplete="name"
                    required
                  />
                </label>
              )}

              <label className="auth-field">
                <span>Email address</span>

                <div className="auth-input-wrap">
                  <Mail size={17} />

                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                  />
                </div>
              </label>

              <label className="auth-field">
                <span>Password</span>

                <div className="auth-input-wrap">
                  <LockKeyhole size={17} />

                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    minLength={8}
                    autoComplete={
                      isLogin
                        ? "current-password"
                        : "new-password"
                    }
                    required
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() =>
                      setShowPassword((current) => !current)
                    }
                    aria-label={
                      showPassword
                        ? "Hide password"
                        : "Show password"
                    }
                  >
                    {showPassword
                      ? <EyeOff size={17} />
                      : <Eye size={17} />
                    }
                  </button>
                </div>
              </label>

              {error && (
                <div className="auth-error" role="alert">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="auth-submit"
                disabled={loading}
              >
                <span>
                  {loading
                    ? "Please wait..."
                    : isLogin
                      ? "Sign in"
                      : "Create account"}
                </span>

                {!loading && <ArrowRight size={17} />}
              </button>

            </form>

            <div className="auth-switch">
              <span>
                {isLogin
                  ? "Don't have an account?"
                  : "Already have an account?"}
              </span>

              <button
                type="button"
                onClick={switchMode}
              >
                {isLogin ? "Create account" : "Sign in"}
              </button>
            </div>

            <div className="auth-security">
              <ShieldCheck size={15} />

              <span>
                Your account information is protected.
              </span>
            </div>

          </div>

          <footer className="auth-bottom-footer">
            © {new Date().getFullYear()} CareerTrack

            <span>
              Built for your next opportunity.
            </span>
          </footer>
        </section>

      </div>
    </main>
  );
}
