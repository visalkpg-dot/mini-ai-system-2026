
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import { getCurrentUser } from "../services/authService";
import ThemeToggle from "../components/ThemeToggle";

function Home() {
  const navigate = useNavigate();

  const { data: user } = useQuery({
    queryKey: ["currentUser"],
    queryFn: getCurrentUser,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  return (
    <div className="min-h-screen overflow-x-hidden bg-[var(--bg-primary)] text-[var(--text-primary)]">

      {/* Navbar */}
      <nav className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-blue-900/60 bg-[var(--bg-secondary)]/90 px-4 py-3 backdrop-blur-md sm:px-6 lg:px-10">

        {/* Logo */}
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-blue-400/40 bg-blue-500/15 shadow-lg shadow-blue-500/20">
            <img
              src="/visal-mini-ai-robot.png"
              alt="VISAL MINI AI Robot"
              className="h-full w-full object-contain"
            />
          </div>

          <h1 className="whitespace-nowrap text-base font-extrabold tracking-wide sm:text-xl lg:text-2xl">
            VISAL <span className="text-cyan-400">MINI AI</span>
          </h1>
        </div>

        {/* Navigation */}
        <div className="flex flex-wrap items-center justify-end gap-1.5 sm:gap-3">

          <button
            type="button"
            onClick={() => navigate("/chat")}
            className="rounded-lg px-2.5 py-2 text-sm font-medium text-[var(--text-secondary)] transition hover:text-cyan-400 sm:px-4 sm:text-base"
          >
            AI Chat
          </button>

          {user ? (
            <>
              <button
                type="button"
                onClick={() => navigate("/dashboard")}
                className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-blue-500 sm:px-4 sm:text-base"
              >
                Dashboard
              </button>

              <span className="hidden max-w-28 truncate text-sm text-[var(--text-secondary)] md:block">
                {user.username}
              </span>
            </>
          ) : (
            <button
              type="button"
              onClick={() => navigate("/login")}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-500 sm:px-5"
            >
              Login
            </button>
          )}

          <ThemeToggle />
        </div>
      </nav>

      {/* Hero Section */}
      <main className="relative flex min-h-[calc(100vh-70px)] items-center px-5 py-12 sm:px-8 sm:py-14 lg:px-12">

        {/* Background Glow */}
        <div className="pointer-events-none absolute -left-32 top-20 h-72 w-72 rounded-full bg-blue-600/20 blur-[100px]" />

        <div className="pointer-events-none absolute -right-32 bottom-10 h-72 w-72 rounded-full bg-cyan-500/10 blur-[100px]" />

        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 lg:grid-cols-2 lg:gap-16">

          {/* Robot Illustration */}
          <div className="order-2 flex justify-center lg:order-1">

            <div className="relative flex h-64 w-64 items-center justify-center rounded-full border border-blue-400/30 bg-gradient-to-br from-blue-600/20 to-cyan-400/5 shadow-[0_0_100px_rgba(37,99,235,0.2)] sm:h-80 sm:w-80 lg:h-[420px] lg:w-[420px]">

              {/* Inner Circle */}
              <div className="absolute inset-5 rounded-full border border-cyan-400/20" />

              {/* Robot Image */}
              <img
                src="/visal-mini-ai-robot.png"
                alt="VISAL MINI AI Robot"
                className="relative z-10 h-[75%] w-[75%] object-contain drop-shadow-[0_0_35px_rgba(34,211,238,0.35)]"
              />

              {/* AI Badge */}
              <div className="absolute right-4 top-10 z-20 rounded-xl border border-cyan-400/30 bg-blue-950/80 px-3 py-2 text-sm font-bold text-cyan-300 shadow-lg sm:right-0">
                AI
              </div>

              {/* Assistant Badge */}
              <div className="absolute bottom-10 left-0 z-20 rounded-xl border border-blue-400/30 bg-blue-950/80 px-3 py-2 text-xs font-semibold text-blue-200 sm:left-2">
                Smart Assistant
              </div>

            </div>
          </div>

          {/* Hero Content */}
          <div className="order-1 min-w-0 text-center lg:order-2 lg:text-left">

            {/* Status */}
            <div className="mb-5 inline-flex max-w-full items-center gap-2 rounded-full border border-cyan-400/30 bg-blue-500/10 px-3 py-2 text-[10px] font-semibold text-cyan-300 sm:px-4 sm:text-sm">
              <span className="h-2 w-2 shrink-0 rounded-full bg-cyan-400 shadow-[0_0_10px_#22d3ee]" />
              YOUR PERSONAL AI ASSISTANT
            </div>

            {/* Heading */}
            <h2 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl xl:text-7xl">
              Welcome to

              <span className="mt-2 block bg-gradient-to-r from-blue-500 to-cyan-300 bg-clip-text text-transparent">
                VISAL MINI AI
              </span>
            </h2>

            {/* Description */}
            <p className="mx-auto mt-6 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-lg lg:mx-0">
              Your intelligent AI assistant. Chat, explore, and discover new
              possibilities with artificial intelligence.
            </p>

            {/* Action Buttons */}
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">

              <button
                type="button"
                onClick={() => navigate("/chat")}
                className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 px-7 py-4 text-sm font-bold text-white shadow-lg shadow-blue-600/25 transition hover:-translate-y-1 hover:from-blue-500 hover:to-cyan-500 sm:w-auto sm:text-base"
              >
                Try AI Chat →
              </button>

              {!user && (
                <button
                  type="button"
                  onClick={() => navigate("/register")}
                  className="w-full rounded-xl border border-blue-400/50 px-7 py-4 text-sm font-bold text-[var(--text-primary)] transition hover:border-cyan-400 hover:bg-blue-500/10 sm:w-auto sm:text-base"
                >
                  Create Account
                </button>
              )}

            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Home;
