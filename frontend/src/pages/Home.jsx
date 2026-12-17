
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getCurrentUser } from "../services/authService";
import ThemeToggle from "../components/ThemeToggle";
function Home() {
  const navigate = useNavigate();

  // Get current logged-in user
  const { data: user } = useQuery({
    queryKey: ["currentUser"],
    queryFn: getCurrentUser,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] transition-colors duration-200">

      {/* Navbar */}
      <nav className="flex items-center justify-between border-b border-[var(--border-color)] px-8 py-5">

        <h1 className="text-2xl font-bold text-blue-500">
          VISAL MINI AI
        </h1>

        <div className="flex items-center gap-4">


          <button
            type="button"
            onClick={() => navigate("/chat")}
            className="rounded-lg px-4 py-2 text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
          >
            AI Chat
          </button>

          {user ? (
            <>
              <button
                type="button"
                onClick={() => navigate("/dashboard")}
                className="rounded-lg bg-blue-600 px-4 py-2 text-white transition hover:bg-blue-700"
              >
                Dashboard
              </button>

              <span className="text-[var(--text-secondary)]">
                {user.username}
              </span>
            </>
          ) : (
            <button
              type="button"
              onClick={() => navigate("/login")}
              className="rounded-lg bg-blue-600 px-5 py-2 text-white transition hover:bg-blue-700"
            >
              Login
            </button>
          )}
          <ThemeToggle/>

        </div>
      </nav>

      {/* Hero Section */}
      <main className="flex min-h-[80vh] flex-col items-center justify-center px-6 text-center">

        <h2 className="max-w-3xl text-4xl font-bold leading-tight md:text-6xl">
          Welcome to{" "}
          <span className="text-blue-500">
            VISAL MINI AI
          </span>
        </h2>

        <p className="mt-6 max-w-2xl text-lg text-[var(--text-secondary)]">
          Your intelligent AI assistant.
          Chat, explore, and discover new possibilities
          with artificial intelligence.
        </p>

        <div className="mt-10 flex flex-wrap justify-center gap-4">

          <button
            type="button"
            onClick={() => navigate("/chat")}
            className="rounded-xl bg-blue-600 px-8 py-4 font-semibold text-white transition hover:bg-blue-700"
          >
            Try AI Chat
          </button>

          {!user && (
            <button
              type="button"
              onClick={() => navigate("/register")}
              className="rounded-xl border border-[var(--border-color)] px-8 py-4 font-semibold text-[var(--text-primary)] transition hover:bg-[var(--bg-card)]"
            >
              Create Account
            </button>
          )}


        </div>

      </main>

    </div>
  );
}

export default Home;
