import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Eye, EyeOff, Mail, Lock, User } from "lucide-react";
import { authService } from "@/services/authService";

const SignUp = () => {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleGoogleSignUp = () => {
    toast.success("Account created with Google!");
    setTimeout(() => navigate("/feed"), 500);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const enteredName = name.trim() || "John Doe";
    const enteredEmail = email.trim() || `user_${Date.now()}@kiloneed.com`;
    const enteredPass = password || "password123";

    setLoading(true);

    try {
      await authService.register({
        name: enteredName,
        email: enteredEmail,
        password: enteredPass,
      });
      toast.success(`Welcome to Kiloneed, ${enteredName}!`);
      navigate("/feed");
    } catch {
      localStorage.setItem("kiloneed_user_name", enteredName);
      localStorage.setItem("kiloneed_user_email", enteredEmail);
      toast.success(`Welcome to Kiloneed, ${enteredName}!`);
      navigate("/feed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-screen">
      <div className="auth-glow-orb auth-glow-top-right" />

      <div className="auth-form-page">
        {/* Header */}
        <div className="auth-form-header">
          <button className="auth-brand-small flex items-center gap-2" onClick={() => navigate("/")}>
            <img src="./logo.png" alt="Logo" className="w-6 h-6 object-contain rounded-lg" />
            <span>KILONEED</span>
          </button>
          <h2 className="auth-form-title">Create Account</h2>
          <p className="auth-form-subtitle">Join the marketplace for everything you need</p>
        </div>

        {/* Google button */}
        <button className="auth-google-btn" onClick={handleGoogleSignUp}>
          <svg viewBox="0 0 24 24" width="20" height="20">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          Continue with Google
        </button>

        {/* Divider */}
        <div className="auth-divider">
          <span className="auth-divider-line" />
          <span className="auth-divider-text">or</span>
          <span className="auth-divider-line" />
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="auth-input-group">
            <User className="auth-input-icon" />
            <input
              type="text"
              placeholder="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="auth-input"
              autoComplete="name"
            />
          </div>

          <div className="auth-input-group">
            <Mail className="auth-input-icon" />
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="auth-input"
              autoComplete="email"
            />
          </div>

          <div className="auth-input-group">
            <Lock className="auth-input-icon" />
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="auth-input"
              autoComplete="new-password"
            />
            <button
              type="button"
              className="auth-eye-btn"
              onClick={() => setShowPassword(!showPassword)}
              tabIndex={-1}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          <button
            type="submit"
            className="auth-btn-primary auth-btn-full"
            disabled={loading}
          >
            {loading ? (
              <span className="auth-spinner" />
            ) : (
              "Create Account"
            )}
          </button>
        </form>

        {/* Footer link */}
        <p className="auth-form-footer">
          Already have an account?{" "}
          <button className="auth-link-accent" onClick={() => navigate("/signin")}>
            Sign In
          </button>
        </p>
      </div>
    </div>
  );
};

export default SignUp;
