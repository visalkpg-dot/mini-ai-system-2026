
import { Link } from "react-router-dom";

function ChatSidebar({
  conversations = [],
  activeConversationId,
  onNewChat,
  onSelectConversation,
  onDeleteConversation,
  onLogout,
  user,
  sidebarOpen,
  onClose,
}) {
  const handleNewChat = () => {
    onNewChat?.();
    onClose?.();
  };

  const handleSelectConversation = (id) => {
    onSelectConversation?.(id);
    onClose?.();
  };

  return (
    <>
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close sidebar"
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed top-0 left-0 z-50
          flex h-dvh w-72 max-w-[85vw] flex-col
          border-r border-[var(--border-color)]
          bg-[var(--bg-secondary)]
          transition-transform duration-300 ease-in-out

          ${
            sidebarOpen
              ? "translate-x-0"
              : "-translate-x-full"
          }

          lg:translate-x-0
        `}
      >
        {/* Header */}
        <div className="border-b border-[var(--border-color)] p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-[var(--text-primary)]">
              Mini AI
            </h2>

            {/* Close Button - Mobile */}
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-3 py-1 text-xl text-[var(--text-secondary)] hover:bg-[var(--bg-card)] lg:hidden"
              aria-label="Close sidebar"
            >
              ×
            </button>
          </div>

          <button
            type="button"
            onClick={handleNewChat}
            className="mt-4 min-h-11 w-full rounded-lg bg-blue-600 px-4 py-3 font-medium text-white transition hover:bg-blue-700"
          >
            + New Chat
          </button>
        </div>

        {/* Conversation List */}
        <div className="flex-1 overflow-y-auto p-3">
          <p className="mb-3 text-xs uppercase text-[var(--text-secondary)]">
            Chat History
          </p>

          {conversations.length === 0 ? (
            <p className="text-sm text-[var(--text-secondary)]">
              No conversations yet.
            </p>
          ) : (
            <div className="space-y-2">
              {conversations.map((conversation) => (
                <div
                  key={conversation.id}
                  className={`flex min-w-0 items-center gap-2 rounded-lg p-2 ${
                    activeConversationId === conversation.id
                      ? "bg-[var(--bg-card)]"
                      : "hover:bg-[var(--bg-card)]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() =>
                      handleSelectConversation(conversation.id)
                    }
                    className="min-w-0 flex-1 truncate text-left text-sm text-[var(--text-primary)]"
                  >
                    {conversation.title || "New Conversation"}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onDeleteConversation?.(conversation.id)
                    }
                    className="shrink-0 rounded px-2 text-lg text-[var(--text-secondary)] hover:text-red-400"
                    title="Delete conversation"
                    aria-label="Delete conversation"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* User Account Section */}
        <div className="mt-auto border-t border-[var(--border-color)] p-4">
          {user ? (
            <div className="space-y-3">
              <div className="min-w-0">
                <p className="truncate font-semibold text-[var(--text-primary)]">
                  {user.username}
                </p>

                <p className="text-sm text-[var(--text-secondary)]">
                  Logged in
                </p>
              </div>

              <Link
                to="/memory"
                onClick={onClose}
                className="block w-full rounded-lg bg-purple-600 px-3 py-2 text-center text-sm font-medium text-white hover:bg-purple-700"
              >
                Memory Management
              </Link>

              <div className="flex gap-2">
                <Link
                  to="/dashboard"
                  onClick={onClose}
                  className="flex-1 rounded-lg bg-blue-600 px-3 py-2 text-center text-sm font-medium text-white hover:bg-blue-700"
                >
                  Profile
                </Link>

                <button
                  type="button"
                  onClick={onLogout}
                  className="flex-1 rounded-lg bg-red-600 px-3 py-2 text-sm font-medium text-white hover:bg-red-700"
                >
                  Logout
                </button>
              </div>
            </div>
          ) : (
            <div>
              <p className="mb-3 text-sm text-[var(--text-secondary)]">
                You are using Guest Mode
              </p>

              <Link
                to="/login"
                onClick={onClose}
                className="block w-full rounded-lg bg-blue-600 px-4 py-2 text-center font-semibold text-white hover:bg-blue-700"
              >
                Login
              </Link>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}

export default ChatSidebar;
