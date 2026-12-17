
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
import { useTheme } from "../context/ThemeContext";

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
  const [sidebarOpen, setSidebarOpen] = useState(true);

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
    } catch (err) {
      setError(
        err.response?.data?.detail || "Failed to load conversation."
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
    } catch (error) {
      setError("Logout failed. Please try again.");
    }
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
        handleNewChat();
      }

      setShowDeleteModal(false);
      setDeleteTargetId(null);
    } catch (err) {
      setError(
        err.response?.data?.detail || "Failed to delete conversation."
      );
    } finally {
      setDeleting(false);
    }
  };

  // Send Message
  const handleSendMessage = async (e) => {
    e.preventDefault();

    const text = message.trim();

    if (!text || loading || checkingUser || userCheckError) {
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

  // Ask Delete
  const handleAskDelete = (id) => {
    setDeleteTargetId(id);
    setShowDeleteModal(true);
  };

  // Auto Scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  return (
    <div className="min-h-screen flex relative bg-[var(--bg-primary)] text-[var(--text-primary)]">

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6 shadow-2xl">

            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-500/10">
              <span className="text-2xl text-red-400">!</span>
            </div>

            <h2 className="text-xl font-bold">
              Delete Conversation?
            </h2>

            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Are you sure you want to delete this conversation?
              This action cannot be undone.
            </p>

            <div className="mt-6 flex justify-end gap-3">

              <button
                type="button"
                onClick={() => {
                  setShowDeleteModal(false);
                  setDeleteTargetId(null);
                }}
                disabled={deleting}
                className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] px-4 py-2 text-sm hover:opacity-80 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDeleteConversation}
                disabled={deleting}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>

            </div>
          </div>
        </div>
      )}

      {/* Sidebar - Logged In Users Only */}
      {sidebarOpen && (
        <ChatSidebar
          conversations={conversations}
          activeConversationId={conversationId}
          onNewChat={handleNewChat}
          onSelectConversation={handleSelectConversation}
          onDeleteConversation={handleAskDelete}
          onLogout={handleLogout}
          user={user}
        />
      )}

      {/* Main Chat */}
      <div
        className={`flex-1 min-w-0 flex flex-col ${
          user && sidebarOpen ? "ml-72" : "ml-0"
        }`}
      >

        {/* Header */}
        <header className="sticky top-0 z-30 shrink-0 border-b border-[var(--border-color)] bg-[var(--bg-primary)] p-4">

          <h1 className="text-xl font-bold">
            VISAL MINI AI.
          </h1>

          <p className="text-sm text-[var(--text-secondary)]">
            {checkingUser
              ? "Checking account..."
              : userCheckError
                ? "Unable to check account"
                : user
                  ? `Welcome, ${user.username}`
                  : "Guest Mode"}
          </p>

          <button
            type="button"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-secondary)] px-3 py-2 hover:opacity-80"
            title="Toggle Sidebar"
          >
            ☰
          </button>

        </header>

        {/* Messages */}
        <main className="flex-1 overflow-y-auto p-4">

          <div className="mx-auto max-w-3xl space-y-4">

            {messages.length === 0 && (
              <div className="mt-32 text-center">

                <h2 className="text-3xl font-bold">
                  How can I help you?
                </h2>

                <p className="mt-2 text-[var(--text-secondary)]">
                  Start a conversation with AI.
                </p>

              </div>
            )}

            {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >

                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                    msg.role === "user"
                      ? "bg-blue-600 text-white"
                      : "border border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-primary)]"
                  }`}
                >
                  <p className="whitespace-pre-wrap">
                    {msg.content}
                  </p>
                </div>

              </div>
            ))}

            <div ref={messagesEndRef} />

            {loading && (
              <div className="flex justify-start">
                <div className="flex items-center gap-2 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-4 py-3">

                  <span className="h-2 w-2 animate-bounce rounded-full bg-gray-400"></span>

                  <span className="h-2 w-2 animate-bounce rounded-full bg-gray-400 [animation-delay:150ms]"></span>

                  <span className="h-2 w-2 animate-bounce rounded-full bg-gray-400 [animation-delay:300ms]"></span>

                  <span className="ml-1 text-sm text-[var(--text-secondary)]">
                    AI is thinking...
                  </span>

                </div>
              </div>
            )}

            {error && (
              <p className="text-red-400">
                {error}
              </p>
            )}

            {userCheckError && (
              <p className="text-red-400">
                Unable to connect to the server.
              </p>
            )}

          </div>
        </main>

        {/* Message Input */}
        <footer className="border-t border-[var(--border-color)] bg-[var(--bg-primary)] p-4">

          <form
            onSubmit={handleSendMessage}
            className="mx-auto flex max-w-3xl gap-2"
          >

            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Message Mini AI..."
              disabled={checkingUser || userCheckError}
              className="flex-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-4 py-3 text-[var(--text-primary)] placeholder-[var(--text-secondary)] outline-none focus:border-blue-500 disabled:opacity-50"
            />

            <button
              type="submit"
              disabled={
                !message.trim() ||
                loading ||
                checkingUser ||
                userCheckError
              }
              className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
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
