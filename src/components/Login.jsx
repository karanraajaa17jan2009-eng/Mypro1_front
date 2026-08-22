import { useState } from "react";

function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!email.trim() || !password.trim()) {
      setError("Enter your email and password to continue.");
      return;
    }

    onLogin(email.trim());
  };

  return (
    <main className="login-page">
      <div className="login-shell">
        <aside className="login-story">
          <div className="story-topline"><span className="story-dot"></span> TASKFLOW / 01</div>
          <div>
            <div className="login-mark">✓</div>
            <p className="eyebrow">YOUR DAILY SPACE</p>
            <h1>Make room for meaningful progress.</h1>
            <p className="story-copy">Capture the small things, protect your attention, and watch the important work move forward.</p>
          </div>
          <div className="story-progress">
            <div className="story-progress-label"><span>Focus today</span><strong>68%</strong></div>
            <div className="story-progress-bar"><span></span></div>
            <small>Every finished task creates momentum.</small>
          </div>
        </aside>

        <section className="login-card" aria-labelledby="login-title">
          <div className="login-heading">
            <p className="eyebrow">WELCOME BACK</p>
            <h2 id="login-title">Sign in to your workspace</h2>
            <p className="login-copy">Pick up exactly where you left off.</p>
          </div>

          <form className="login-form" onSubmit={handleSubmit}>
            <label htmlFor="email">Email address</label>
            <input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
            />

            <div className="password-label">
              <label htmlFor="password">Password</label>
              <button type="button" className="quiet-button">Forgot password?</button>
            </div>
            <input
              id="password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
            />

            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="login-button" type="submit">Enter workspace <span>→</span></button>
          </form>

          <p className="login-note">Demo portal · any non-empty email and password will work</p>
        </section>
      </div>
    </main>
  );
}

export default Login;