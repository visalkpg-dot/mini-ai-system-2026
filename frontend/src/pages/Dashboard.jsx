
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import {
  getCurrentUser,
  logout,
} from "../services/authService";

function Dashboard() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [logoutError, setLogoutError] = useState("");

  // Fetch current user
  const {
    data: user,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["currentUser"],
    queryFn: getCurrentUser,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  // Handle Logout
  const handleLogout = async () => {
    setLogoutError("");

    try {
      await logout();
    } catch (err) {
      setLogoutError(
        err.response?.data?.detail ||
          err.message ||
          "Logout failed. Please try again."
      );

      return;
    }

    queryClient.setQueryData(["currentUser"], null);
    queryClient.clear();

    navigate("/", { replace: true });
  };

  // Loading State
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg-primary)] text-[var(--text-primary)]">
        Loading...
      </div>
    );
  }

  // Error State
  if (isError || !user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-[var(--bg-primary)] text-[var(--text-primary)]">

        <p className="text-red-400">
          {error?.response?.data?.detail ||
            "Unable to load user information"}
        </p>

        <button
          type="button"
          onClick={() => {
            queryClient.setQueryData(["currentUser"], null);
            navigate("/login", { replace: true });
          }}
          className="rounded-lg bg-blue-600 px-5 py-2 text-white transition hover:bg-blue-700"
        >
          Back to Login
        </button>

      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">

      {/* Header */}
      <header className="flex items-center justify-between border-b border-[var(--border-color)] px-8 py-5">

        <h1 className="text-2xl font-bold">
          Mini AI System
        </h1>

        <button
          type="button"
          onClick={handleLogout}
          className="rounded-lg bg-red-600 px-5 py-2 text-white transition hover:bg-red-700"
        >
          Logout
        </button>

      </header>

      {/* Logout Error */}
      {logoutError && (
        <div className="mx-auto mt-4 max-w-5xl rounded-lg bg-red-500/10 p-4 text-red-400">
          {logoutError}
        </div>
      )}

      {/* Main Content */}
      <main className="mx-auto max-w-5xl px-6 py-12">

        <h2 className="text-3xl font-bold">
          Welcome, {user.username}!
        </h2>

        <p className="mt-2 text-[var(--text-secondary)]">
          Welcome to your Mini AI System Dashboard.
        </p>

        {/* Dashboard Cards */}
        <div className="mt-8 grid gap-5 md:grid-cols-2">

          {/* User Information */}
          <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6">

            <h3 className="text-lg font-semibold text-blue-400">
              User Information
            </h3>

            <div className="mt-5 space-y-3">

              <p>
                <span className="text-[var(--text-secondary)]">
                  Username:
                </span>{" "}
                {user.username}
              </p>

              <p>
                <span className="text-[var(--text-secondary)]">
                  Email:
                </span>{" "}
                {user.email}
              </p>

              <p>
                <span className="text-[var(--text-secondary)]">
                  User ID:
                </span>{" "}
                {user.id}
              </p>

              <p>
                <span className="text-[var(--text-secondary)]">
                  Status:
                </span>{" "}

                <span className={user.is_active ? "text-green-400" : "text-red-400"}>
                  {user.is_active ? "Active" : "Inactive"}
                </span>
              </p>

            </div>
          </div>

          {/* AI Assistant */}
          <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6">

            <h3 className="text-lg font-semibold text-blue-400">
              AI Assistant
            </h3>

            <p className="mt-4 text-[var(--text-secondary)]">
              Your AI assistant workspace will be available here.
            </p>

            <p className="mt-4 text-sm text-[var(--text-secondary)]">
              Coming soon...
            </p>

          </div>

        </div>
      </main>
    </div>
  );
}

export default Dashboard;
