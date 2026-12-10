import { useState } from "react";

function AdminLogin({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
const API = import.meta.env.VITE_API_URL || 'http://localhost:5000'
  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        `${API}/api/admin/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email, password }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Admin login failed");
      }

      localStorage.setItem("smartedu_admin_token", data.token);
      onLogin();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-section admin-auth">
      <div className="admin-decoration admin-decoration-one"></div>
      <div className="admin-decoration admin-decoration-two"></div>

      <form className="auth-form admin-auth-form" onSubmit={handleLogin}>
        <div className="admin-login-icon">🛡️</div>

        <span className="admin-login-label">SMARTEDU MANAGEMENT</span>

        <h2>Admin Login</h2>

        <p className="admin-login-description">
          Welcome back! Sign in to manage your SmartEdu platform.
        </p>

        <div className="admin-field">
          <label htmlFor="admin-email">Admin Email</label>
          <input
            id="admin-email"
            type="email"
            placeholder="Enter your admin email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="admin-field">
          <label htmlFor="admin-password">Password</label>
          <input
            id="admin-password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        {error && (
          <p className="admin-error">
            ⚠️ {error}
          </p>
        )}

        <button
          type="submit"
          className="admin-submit-btn"
          disabled={loading}
        >
          {loading ? "Signing In..." : "Login to Dashboard →"}
        </button>

        <div className="admin-secure-note">
          🔒 Secure Administrator Access
        </div>
      </form>
    </section>
  );
}

export default AdminLogin;