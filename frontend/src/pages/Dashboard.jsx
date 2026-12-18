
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
      <div className="flex min-h-dvh items-center justify-center bg-[var(--bg-primary)] px-4 text-[var(--text-primary)]">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-blue-500/20 border-t-blue-500" />

          <p className="text-sm text-[var(--text-secondary)]">
            Loading your dashboard...
          </p>
        </div>
      </div>
    );
  }

  // Error State
  if (isError || !user) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-[var(--bg-primary)] px-4 text-center text-[var(--text-primary)]">

        <h2 className="text-xl font-bold">
          Unable to load Dashboard
        </h2>

        <p className="max-w-md break-words text-sm text-red-400">
          {error?.response?.data?.detail ||
            "Unable to load user information"}
        </p>

        <button
          type="button"
          onClick={() => {
            queryClient.setQueryData(["currentUser"], null);
            navigate("/login", { replace: true });
          }}
          className="min-h-11 rounded-lg bg-blue-600 px-5 py-2 font-medium text-white transition hover:bg-blue-700"
        >
          Back to Login
        </button>

      </div>
    );
  }

  return (
    <div className="min-h-dvh w-full overflow-x-hidden bg-[var(--bg-primary)] text-[var(--text-primary)]">

      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-color)] bg-[var(--bg-primary)]">

        <div className="mx-auto flex min-h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">

          <div className="min-w-0">
            <h1 className="truncate text-lg font-bold sm:text-xl lg:text-2xl">
              Mini AI System
            </h1>

            <p className="hidden text-xs text-[var(--text-secondary)] sm:block">
              Personal Dashboard
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="min-h-10 shrink-0 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700 sm:px-5"
          >
            Logout
          </button>

        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl px-4 py-7 sm:px-6 sm:py-10 lg:px-8 lg:py-12">

        {/* Welcome Section */}
        <section>
          <h2 className="break-words text-2xl font-bold sm:text-3xl lg:text-4xl">
            Welcome, {user.username}!
          </h2>

          <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            Welcome to your Mini AI System Dashboard.
          </p>
        </section>

        {/* Logout Error */}
        {logoutError && (
          <div className="mt-5 break-words rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
            {logoutError}
          </div>
        )}

        {/* Dashboard Cards */}
        <section className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-2 lg:gap-6">

          {/* User Information */}
          <div className="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4 sm:p-6">

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-500/10 text-xl">
                👤
              </div>

              <h3 className="text-lg font-semibold text-blue-400">
                User Information
              </h3>
            </div>

            <div className="mt-6 space-y-4">

              <div className="flex flex-col gap-1 border-b border-[var(--border-color)] pb-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                <span className="text-sm text-[var(--text-secondary)]">
                  Username
                </span>

                <span className="break-all text-sm font-medium sm:text-right">
                  {user.username}
                </span>
              </div>

              <div className="flex flex-col gap-1 border-b border-[var(--border-color)] pb-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                <span className="text-sm text-[var(--text-secondary)]">
                  Email
                </span>

                <span className="break-all text-sm font-medium sm:text-right">
                  {user.email}
                </span>
              </div>

              <div className="flex flex-col gap-1 border-b border-[var(--border-color)] pb-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                <span className="text-sm text-[var(--text-secondary)]">
                  User ID
                </span>

                <span className="break-all text-sm font-medium sm:text-right">
                  {user.id}
                </span>
              </div>

              <div className="flex items-center justify-between gap-4">
                <span className="text-sm text-[var(--text-secondary)]">
                  Status
                </span>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    user.is_active
                      ? "bg-green-500/10 text-green-400"
                      : "bg-red-500/10 text-red-400"
                  }`}
                >
                  {user.is_active ? "Active" : "Inactive"}
                </span>
              </div>

            </div>
          </div>

          {/* AI Assistant */}
          <div className="flex min-w-0 flex-col rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4 sm:p-6">

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-purple-500/10 text-xl">
                🤖
              </div>

              <h3 className="text-lg font-semibold text-blue-400">
                AI Assistant
              </h3>
            </div>

            <p className="mt-5 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              Your AI assistant workspace will be available here.
            </p>

            <p className="mt-4 text-sm text-[var(--text-secondary)]">
              Coming soon...
            </p>

            <div className="mt-auto pt-8">
              <button
                type="button"
                onClick={() => navigate("/chat")}
                className="min-h-11 w-full rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Open AI Chat
              </button>
            </div>

          </div>

        </section>

      </main>
    </div>
  );
}

export default Dashboard;
