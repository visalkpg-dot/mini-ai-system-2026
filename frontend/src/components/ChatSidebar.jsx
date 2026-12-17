
import { Link } from "react-router-dom";

function ChatSidebar({
  conversations = [],
  activeConversationId,
  onNewChat,
  onSelectConversation,
  onDeleteConversation,
  onLogout,
  user,
}) {
  return (
    <aside className="fixed top-0 left-0 w-72 h-screen bg-[var(--bg-secondary)] border-r border-[var(--border-color)] flex flex-col z-40">

      {/* Header */}
      <div className="p-4 border-b border-[var(--border-color)]">
        <h2 className="text-xl font-bold text-[var(--text-primary)]">
          Mini AI
        </h2>

        <button
          onClick={onNewChat}
          className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg px-4 py-3"
        >
          + New Chat
        </button>
      </div>

      {/* Conversation List */}
      <div className="flex-1 overflow-y-auto p-3">
        <p className="text-xs text-[var(--text-secondary)] uppercase mb-3">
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
                className={`flex items-center gap-2 rounded-lg p-2 ${
                  activeConversationId === conversation.id
                    ? "bg-[var(--bg-card)]"
                    : "hover:bg-[var(--bg-card)]"
                }`}
              >
                <button
                  onClick={() => onSelectConversation(conversation.id)}
                  className="flex-1 min-w-0 text-left text-sm text-[var(--text-primary)] truncate"
                >
                  {conversation.title || "New Conversation"}
                </button>

                <button
                  onClick={() => onDeleteConversation(conversation.id)}
                  className="text-[var(--text-secondary)] hover:text-red-400 px-2"
                  title="Delete conversation"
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
              className="block w-full rounded-lg bg-purple-600 px-3 py-2 text-center text-sm font-medium text-white hover:bg-purple-700"
            >
              Memory Management
            </Link>

            <div className="flex gap-2">
              <Link
                to="/dashboard"
                className="flex-1 rounded-lg bg-blue-600 px-3 py-2 text-center text-sm font-medium text-white hover:bg-blue-700"
              >
                Profile
              </Link>

              <button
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
              className="block w-full rounded-lg bg-blue-600 px-4 py-2 text-center font-semibold text-white hover:bg-blue-700"
            >
              Login
            </Link>
          </div>
        )}
      </div>
    </aside>
  );
}

export default ChatSidebar;
