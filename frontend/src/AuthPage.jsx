import { useState } from "react";
import { BrainCircuit, Mail, Lock, ArrowRight } from "lucide-react";
import { supabase } from "./supabase";
import "./Login.css";

export default function Login() {
  const [signup, setSignup] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    setError("");
    setMessage("");

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: window.location.origin,
          queryParams: {
            prompt: "select_account"
          }
        }
      });

      if (error) throw error;

    } catch (err) {
      setError(err.message || "Google sign-in failed.");
      setGoogleLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    try {
      if (signup) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password
        });

        if (error) throw error;

        if (!data.session) {
          setMessage("Check your email to confirm your account.");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password
        });

        if (error) throw error;
      }
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-layout">
      <section className="auth-intro">
        <div className="auth-logo">
          <BrainCircuit size={35} />
          <h2>CareerLens AI</h2>
        </div>

        <h1>Your career.<br />Your next opportunity.</h1>

        <p>
          Discover your strengths, analyze your resume
          and build a personalized career roadmap.
        </p>

        <div className="auth-features">
          <p>✓ AI-powered Resume Analysis</p>
          <p>✓ Intelligent Job Matching</p>
          <p>✓ Personalized Learning Roadmap</p>
          <p>✓ Private Analysis History</p>
        </div>
      </section>

      <section className="auth-right">
        <form className="auth-card" onSubmit={handleSubmit}>
          <span className="auth-tag">AI CAREER PLATFORM</span>

          <h2>
            {signup ? "Create your account" : "Welcome back"}
          </h2>

          <p className="auth-subtitle">
            {signup
              ? "Start your career development journey."
              : "Sign in to your personal workspace."}
          </p>

          {error && <div className="auth-error">{error}</div>}
          {message && <div className="auth-success">{message}</div>}

          <button
            type="button"
            className="google-login-btn"
            onClick={handleGoogleLogin}
            disabled={googleLoading || loading}
          >
            <svg width="21" height="21" viewBox="0 0 48 48">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6C44.4 38.03 46.98 31.88 46.98 24.55z"/>
              <path fill="#FBBC05" d="M10.53 28.59A14.41 14.41 0 0 1 9.75 24c0-1.59.27-3.13.78-4.59l-7.98-6.19A24 24 0 0 0 0 24c0 3.87.93 7.53 2.56 10.78z"/>
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.15 1.45-4.92 2.3-8.18 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
            </svg>

            {googleLoading
              ? "Connecting to Google..."
              : "Continue with Google"}
          </button>

          <div className="auth-divider">
            <span></span>
            <p>OR CONTINUE WITH EMAIL</p>
            <span></span>
          </div>

          <label>Email address</label>

          <div className="auth-input">
            <Mail size={19} />
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <label>Password</label>

          <div className="auth-input">
            <Lock size={19} />
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={signup ? "new-password" : "current-password"}
              minLength={8}
              required
            />
          </div>

          <button
            className="auth-submit"
            disabled={loading || googleLoading}
          >
            {loading
              ? "Please wait..."
              : signup ? "Create Account" : "Sign In"}

            <ArrowRight size={18} />
          </button>

          <div className="auth-switch">
            {signup
              ? "Already have an account?"
              : "New to CareerLens AI?"}

            <button
              type="button"
              disabled={loading || googleLoading}
              onClick={() => {
                setSignup(!signup);
                setError("");
                setMessage("");
              }}
            >
              {signup ? "Sign In" : "Create Account"}
            </button>
          </div>
<div className="auth-privacy-link">
  <a href="/privacy">
    Privacy Policy
  </a>
</div>
          <p className="auth-footer">
            CareerLens AI · Career Intelligence Platform
          </p>
        </form>
      </section>
    </div>
  );
}