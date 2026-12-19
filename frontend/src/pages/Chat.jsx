
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";

import {
  sendGuestMessage,
  sendMessage,
  getConversations,
  getConversation,
  deleteConversation,
} from "../services/chatService";

import { getCurrentUser, logout } from "../services/authService";
import ChatSidebar from "../components/ChatSidebar";

function Chat() {
  const messagesEndRef = useRef(null);
  const queryClient = useQueryClient();

  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [conversationId, setConversationId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Sidebar: hidden by default on mobile
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Check Current User
  const {
    data: user,
    isLoading: checkingUser,
    isError: userCheckError,
  } = useQuery({
    queryKey: ["currentUser"],
    queryFn: async () => {
      try {
        return await getCurrentUser({
          skipSessionExpiredEvent: true,
        });
      } catch (error) {
        if (error.response?.status === 401) {
          return null;
        }
        throw error;
      }
    },
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  // Get Chat History
  const { data: conversations = [] } = useQuery({
    queryKey: ["conversations"],
    queryFn: getConversations,
    enabled: !!user,
    retry: false,
  });

  // New Chat
  const handleNewChat = () => {
    setConversationId(null);
    setMessages([]);
    setMessage("");
    setError("");
    setSidebarOpen(false);
  };

  // Select Old Conversation
  const handleSelectConversation = async (id) => {
    try {
      setError("");

      const conversation = await getConversation(id);

      setConversationId(conversation.id);

      setMessages(
        conversation.messages.map((item) => ({
          role: item.role,
          content: item.content,
        }))
      );

      setSidebarOpen(false);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Failed to load conversation."
      );
    }
  };

  // Handle Logout
  const handleLogout = async () => {
    try {
      await logout();

      queryClient.setQueryData(["currentUser"], null);

      await queryClient.invalidateQueries({
        queryKey: ["conversations"],
      });

      handleNewChat();
      setSidebarOpen(false);
    } catch (error) {
      setError("Logout failed. Please try again.");
    }
  };

  // Ask Delete
  const handleAskDelete = (id) => {
    setDeleteTargetId(id);
    setShowDeleteModal(true);
  };

  // Delete Conversation
  const handleDeleteConversation = async () => {
    if (!deleteTargetId || deleting) return;

    try {
      setDeleting(true);
      setError("");

      await deleteConversation(deleteTargetId);

      await queryClient.invalidateQueries({
        queryKey: ["conversations"],
      });

      if (conversationId === deleteTargetId) {
        setConversationId(null);
        setMessages([]);
        setMessage("");
      }

      setShowDeleteModal(false);
      setDeleteTargetId(null);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Failed to delete conversation."
      );
    } finally {
      setDeleting(false);
    }
  };

  // Send Message
  const handleSendMessage = async (e) => {
    e.preventDefault();

    const text = message.trim();

    if (
      !text ||
      loading ||
      checkingUser ||
      userCheckError
    ) {
      return;
    }

    setMessages((prev) => [
      ...prev,
      { role: "user", content: text },
    ]);

    setMessage("");
    setLoading(true);
    setError("");

    try {
      let response;

      if (user) {
        response = await sendMessage(text, conversationId);

        if (conversationId === null) {
          setConversationId(response.conversation_id);
        }

        await queryClient.invalidateQueries({
          queryKey: ["conversations"],
        });
      } else {
        response = await sendGuestMessage(text);
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: response.assistant_message,
        },
      ]);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Auto Scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  return (
   <div className="relative flex h-[100dvh] min-h-0 w-full flex-col overflow-hidden bg-[var(--bg-primary)] text-[var(--text-primary)] lg:flex-row">

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6 shadow-2xl">

            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-500/10">
              <span className="text-2xl text-red-400">
                !
              </span>
            </div>

            <h2 className="text-xl font-bold">
              Delete Conversation?
            </h2>

            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Are you sure you want to delete this conversation?
              This action cannot be undone.
            </p>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">

              <button
                type="button"
                onClick={() => {
                  setShowDeleteModal(false);
                  setDeleteTargetId(null);
                }}
                disabled={deleting}
                className="min-h-10 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] px-4 py-2 text-sm hover:opacity-80 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDeleteConversation}
                disabled={deleting}
                className="min-h-10 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>

            </div>
          </div>
        </div>
      )}

      {/* Sidebar */}
      <ChatSidebar
        conversations={conversations}
        activeConversationId={conversationId}
        onNewChat={handleNewChat}
        onSelectConversation={handleSelectConversation}
        onDeleteConversation={handleAskDelete}
        onLogout={handleLogout}
        user={user}
        sidebarOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main Chat */}
      <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col lg:ml-72">

        {/* Header */}
        <header className="relative z-30 flex shrink-0 items-center gap-3 border-b border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-3 pt-[calc(12px+env(safe-area-inset-top))] sm:px-5">
          <button
            type="button"
            onClick={() => setSidebarOpen((prev) => !prev)}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--border-color)] bg-[var(--bg-secondary)] text-xl hover:opacity-80"
            title="Toggle Sidebar"
            aria-label="Toggle sidebar"
          >
            ☰
          </button>

          {/* App Information */}
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-lg font-bold sm:text-xl">
              VISAL MINI AI.
            </h1>

            <p className="truncate text-xs text-[var(--text-secondary)] sm:text-sm">
              {checkingUser
                ? "Checking account..."
                : userCheckError
                  ? "Unable to check account"
                  : user
                    ? `Welcome, ${user.username}`
                    : "Guest Mode"}
            </p>
          </div>

        </header>

        {/* Messages Area */}
        <main className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-5 sm:px-5">

          <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col gap-4">

            {/* Empty Chat */}
            {messages.length === 0 && (
              <div className="my-auto px-2 py-16 text-center">

                <h2 className="text-2xl font-bold sm:text-3xl">
                  How can I help you?
                </h2>

                <p className="mt-2 text-sm text-[var(--text-secondary)] sm:text-base">
                  Start a conversation with AI.
                </p>

              </div>
            )}

            {/* Message List */}
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex min-w-0 ${
                  msg.role === "user"
                    ? "justify-end"
                    : "justify-start"
                }`}
              >

                <div
                  className={`max-w-[90%] break-words rounded-2xl px-3 py-3 sm:max-w-[80%] sm:px-4 ${
                    msg.role === "user"
                      ? "bg-blue-600 text-white"
                      : "border border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-primary)]"
                  }`}
                >
                  <p className="whitespace-pre-wrap break-words text-sm sm:text-base">
                    {msg.content}
                  </p>
                </div>

              </div>
            ))}

            {/* Loading */}
            {loading && (
              <div className="flex justify-start">
                <div className="flex max-w-full items-center gap-2 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-3 py-3 sm:px-4">

                  <span className="h-2 w-2 animate-bounce rounded-full bg-gray-400" />

                  <span className="h-2 w-2 animate-bounce rounded-full bg-gray-400 [animation-delay:150ms]" />

                  <span className="h-2 w-2 animate-bounce rounded-full bg-gray-400 [animation-delay:300ms]" />

                  <span className="ml-1 text-xs text-[var(--text-secondary)] sm:text-sm">
                    AI is thinking...
                  </span>

                </div>
              </div>
            )}

            {/* Error */}
            {error && (
              <p className="break-words rounded-lg bg-red-500/10 p-3 text-sm text-red-400">
                {error}
              </p>
            )}

            {userCheckError && (
              <p className="rounded-lg bg-red-500/10 p-3 text-sm text-red-400">
                Unable to connect to the server.
              </p>
            )}

            <div ref={messagesEndRef} />

          </div>
        </main>

        {/* Message Input */}
        <footer className="shrink-0 border-t border-[var(--border-color)] bg-[var(--bg-primary)] p-3 sm:p-4">

          <form
            onSubmit={handleSendMessage}
            className="mx-auto flex w-full max-w-3xl items-center gap-2"
          >

            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Message Mini AI..."
              disabled={checkingUser || userCheckError || loading}
              className="min-w-0 flex-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-3 py-3 text-sm text-[var(--text-primary)] placeholder-[var(--text-secondary)] outline-none focus:border-blue-500 disabled:opacity-50 sm:px-4 sm:text-base"
            />

            <button
              type="submit"
              disabled={
                !message.trim() ||
                loading ||
                checkingUser ||
                userCheckError
              }
              className="min-h-11 shrink-0 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 sm:px-5 sm:text-base"
            >
              Send
            </button>

          </form>
        </footer>

      </div>
    </div>
  );
}

export default Chat;
