
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { GoogleLogin } from "@react-oauth/google";

import {
  login,
  googleLogin,
  getCurrentUser,
} from "../services/authService";

function Login() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");

  // Shared function after successful login
  const completeLogin = async () => {
    const userData = await getCurrentUser();

    queryClient.setQueryData(["currentUser"], userData);

    navigate("/chat", { replace: true });
  };

  // Email and Password Login
  const handleLogin = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      await login({
        email,
        password,
      });

      await completeLogin();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Google Login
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
        "Google Login failed. Please try again."
      );
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--bg-primary)] px-4 py-8 text-[var(--text-primary)] transition-colors duration-200 sm:px-6 sm:py-10">

      {/* Login Card */}
      <div className="w-full max-w-md rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-5 shadow-xl sm:p-8">

        {/* Header */}
        <div className="mb-7 text-center sm:mb-8">
          <h1 className="text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
            Mini AI System
          </h1>

          <p className="mt-2 text-sm text-[var(--text-secondary)] sm:text-base">
            Sign in to your account
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-5">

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
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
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
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
              minLength={8}
              className="w-full min-w-0 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] px-4 py-3 text-sm text-[var(--text-primary)] outline-none transition placeholder:text-[var(--text-secondary)] focus:border-blue-500 sm:text-base"
            />
          </div>

          {/* Error Message */}
          {error && (
            <p
              role="alert"
              className="break-words rounded-lg bg-red-500/10 p-3 text-sm text-red-500"
            >
              {error}
            </p>
          )}

          {/* Login Button */}
          <button
            type="submit"
            disabled={loading || googleLoading}
            className="w-full rounded-lg bg-blue-600 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 sm:text-base"
          >
            {loading ? "Logging in..." : "Login"}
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

        {/* Google Login */}
        <div className="flex w-full justify-center overflow-hidden">
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() => {
              setError("Google Login was unsuccessful.");
            }}
            theme="filled_black"
            shape="rectangular"
            text="continue_with"
            width="320"
          />
        </div>

        {googleLoading && (
          <p className="mt-3 text-center text-sm text-[var(--text-secondary)]">
            Signing in with Google...
          </p>
        )}

        {/* Register Link */}
        <p className="mt-6 text-center text-sm text-[var(--text-secondary)]">
          Don't have an account?{" "}
          <button
            type="button"
            onClick={() => navigate("/register")}
            className="font-medium text-blue-500 transition hover:text-blue-400"
          >
            Register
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

export default Login;
