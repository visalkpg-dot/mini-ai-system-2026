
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
    <div className="flex min-h-screen items-center justify-center bg-[var(--bg-primary)] px-4 py-8 text-[var(--text-primary)] transition-colors duration-200 sm:px-6 sm:py-10">

      {/* Register Card */}
      <div className="w-full max-w-md rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-5 shadow-xl sm:p-8">

        {/* Header */}
        <div className="mb-7 text-center sm:mb-8">
          <h1 className="text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
            Create Account
          </h1>

          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Join Mini AI System today
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div
            role="alert"
            className="mb-5 break-words rounded-lg bg-red-500/10 p-3 text-sm text-red-400"
          >
            {error}
          </div>
        )}

        {/* Register Form */}
        <form onSubmit={handleRegister} className="space-y-4">

          {/* Username */}
          <div>
            <label
              htmlFor="username"
              className="mb-2 block text-sm text-[var(--text-secondary)]"
            >
              Username
            </label>

            <input
              id="username"
              type="text"
              placeholder="Enter your username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              required
              minLength={3}
              maxLength={100}
              className="w-full min-w-0 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] px-4 py-3 text-sm text-[var(--text-primary)] outline-none transition placeholder:text-[var(--text-secondary)] focus:border-blue-500 sm:text-base"
            />
          </div>

          {/* Email */}
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm text-[var(--text-secondary)]"
            >
              Email
            </label>

            <input
              id="email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
              className="w-full min-w-0 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] px-4 py-3 text-sm text-[var(--text-primary)] outline-none transition placeholder:text-[var(--text-secondary)] focus:border-blue-500 sm:text-base"
            />
          </div>

          {/* Password */}
          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm text-[var(--text-secondary)]"
            >
              Password
            </label>

            <input
              id="password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              required
              minLength={8}
              maxLength={128}
              className="w-full min-w-0 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] px-4 py-3 text-sm text-[var(--text-primary)] outline-none transition placeholder:text-[var(--text-secondary)] focus:border-blue-500 sm:text-base"
            />
          </div>

          {/* Confirm Password */}
          <div>
            <label
              htmlFor="confirmPassword"
              className="mb-2 block text-sm text-[var(--text-secondary)]"
            >
              Confirm Password
            </label>

            <input
              id="confirmPassword"
              type="password"
              placeholder="Confirm your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
              required
              minLength={8}
              maxLength={128}
              className="w-full min-w-0 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] px-4 py-3 text-sm text-[var(--text-primary)] outline-none transition placeholder:text-[var(--text-secondary)] focus:border-blue-500 sm:text-base"
            />
          </div>

          {/* Register Button */}
          <button
            type="submit"
            disabled={loading || googleLoading}
            className="w-full rounded-lg bg-blue-600 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 sm:text-base"
          >
            {loading ? "Creating Account..." : "Register"}
          </button>

        </form>

        {/* Divider */}
        <div className="my-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-[var(--border-color)]" />

          <span className="text-xs text-[var(--text-secondary)] sm:text-sm">
            OR
          </span>

          <div className="h-px flex-1 bg-[var(--border-color)]" />
        </div>

        {/* Google Registration */}
        <div className="flex w-full justify-center overflow-hidden">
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

        {/* Login Link */}
        <p className="mt-6 text-center text-sm text-[var(--text-secondary)]">
          Already have an account?{" "}
          <button
            type="button"
            onClick={() => navigate("/login")}
            className="font-semibold text-blue-500 transition hover:text-blue-400"
          >
            Login
          </button>
        </p>

        {/* Footer */}
        <p className="mt-6 text-center text-xs text-[var(--text-secondary)] sm:text-sm">
          Mini AI System © 2026
        </p>

      </div>
    </div>
  );
}

export default Register;
