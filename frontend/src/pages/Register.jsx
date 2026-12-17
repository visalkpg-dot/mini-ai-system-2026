
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { GoogleLogin } from "@react-oauth/google";

import { useTheme } from "../context/ThemeContext";

import {
  register,
  login,
  googleLogin,
  getCurrentUser,
} from "../services/authService";

function Register() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { theme } = useTheme();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");

  // Complete login after successful registration
  const completeLogin = async () => {
    const userData = await getCurrentUser();

    queryClient.setQueryData(["currentUser"], userData);

    navigate("/chat", { replace: true });
  };

  // Email and Password Registration
  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);

    let accountCreated = false;

    try {
      await register({
        username,
        email,
        password,
      });

      accountCreated = true;

      await login({
        email,
        password,
      });

      await completeLogin();

    } catch (err) {
      if (accountCreated) {
        setError(
          "Account created, but automatic login failed. Please login manually."
        );
      } else {
        setError(
          err.response?.data?.detail ||
          "Registration failed. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  // Google Registration
  const handleGoogleSuccess = async (credentialResponse) => {
    if (!credentialResponse.credential) {
      setError("Google did not return a valid credential.");
      return;
    }

    setGoogleLoading(true);
    setError("");

    try {
      await googleLogin(credentialResponse.credential);
      await completeLogin();

    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Google Registration failed. Please try again."
      );
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--bg-primary)] px-4 py-10 text-[var(--text-primary)]">

      <div className="w-full max-w-md rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-8 shadow-lg">

        <h1 className="mb-6 text-center text-3xl font-bold text-[var(--text-primary)]">
          Create Account
        </h1>

        {error && (
          <div className="mb-4 rounded-lg bg-red-500/10 p-3 text-sm text-red-400">
            {error}
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-4">

          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            minLength={3}
            maxLength={100}
            className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] px-4 py-3 text-[var(--text-primary)] placeholder-[var(--text-secondary)] outline-none focus:border-blue-500"
          />

          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] px-4 py-3 text-[var(--text-primary)] placeholder-[var(--text-secondary)] outline-none focus:border-blue-500"
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
            maxLength={128}
            className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] px-4 py-3 text-[var(--text-primary)] placeholder-[var(--text-secondary)] outline-none focus:border-blue-500"
          />

          <input
            type="password"
            placeholder="Confirm Password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            minLength={8}
            maxLength={128}
            className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] px-4 py-3 text-[var(--text-primary)] placeholder-[var(--text-secondary)] outline-none focus:border-blue-500"
          />

          <button
            type="submit"
            disabled={loading || googleLoading}
            className="w-full rounded-lg bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Creating Account..." : "Register"}
          </button>

        </form>

        <div className="my-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-[var(--border-color)]" />

          <span className="text-sm text-[var(--text-secondary)]">
            OR
          </span>

          <div className="h-px flex-1 bg-[var(--border-color)]" />
        </div>

        <div className="flex justify-center">
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() => {
              setError("Google Sign-Up was unsuccessful.");
            }}
            theme={theme === "dark" ? "filled_black" : "outline"}
            shape="rectangular"
            text="signup_with"
            width="320"
          />
        </div>

        {googleLoading && (
          <p className="mt-3 text-center text-sm text-[var(--text-secondary)]">
            Creating account with Google...
          </p>
        )}

        <p className="mt-6 text-center text-sm text-[var(--text-secondary)]">
          Already have an account?{" "}

          <button
            type="button"
            onClick={() => navigate("/login")}
            className="font-semibold text-blue-500 hover:text-blue-400"
          >
            Login
          </button>
        </p>

      </div>
    </div>
  );
}

export default Register;
