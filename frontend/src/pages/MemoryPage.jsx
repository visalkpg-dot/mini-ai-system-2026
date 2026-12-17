
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import {
  getMemories,
  updateMemory,
  deleteMemory,
} from "../services/memoryService";

function MemoryPage() {
  const queryClient = useQueryClient();

  const [editingId, setEditingId] = useState(null);
  const [editContent, setEditContent] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [actionError, setActionError] = useState("");
  const [search, setSearch] = useState("");

  // Fetch memories
  const {
    data: memories = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["memories"],
    queryFn: getMemories,
    retry: false,
  });

  // Search memories
  const filteredMemories = memories.filter((memory) => {
    const keyword = search.toLowerCase().trim();

    return (
      memory.content.toLowerCase().includes(keyword) ||
      (memory.category || "").toLowerCase().includes(keyword)
    );
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => updateMemory(id, data),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["memories"],
      });

      setEditingId(null);
      setEditContent("");
      setEditCategory("");
      setActionError("");
    },

    onError: (error) => {
      setActionError(
        error.response?.data?.detail || "Failed to update memory."
      );
    },
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: deleteMemory,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["memories"],
      });

      setActionError("");
    },

    onError: (error) => {
      setActionError(
        error.response?.data?.detail || "Failed to delete memory."
      );
    },
  });

  // Start editing
  const handleEdit = (memory) => {
    setEditingId(memory.id);
    setEditContent(memory.content);
    setEditCategory(memory.category || "");
    setActionError("");
  };

  // Save editing
  const handleUpdate = (memoryId) => {
    if (!editContent.trim()) {
      setActionError("Memory content cannot be empty.");
      return;
    }

    updateMutation.mutate({
      id: memoryId,
      data: {
        content: editContent.trim(),
        category: editCategory.trim() || null,
      },
    });
  };

  // Delete memory
  const handleDelete = (memoryId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this memory?"
    );

    if (confirmed) {
      deleteMutation.mutate(memoryId);
    }
  };

  // Loading
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg-primary)] text-[var(--text-primary)]">
        Loading memories...
      </div>
    );
  }

  // Error
  if (isError) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-[var(--bg-primary)] text-[var(--text-primary)]">
        <p className="text-red-400">
          {error?.response?.data?.detail || "Failed to load memories."}
        </p>

        <button
          onClick={() => refetch()}
          className="rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">

      {/* Header */}
      <header className="border-b border-[var(--border-color)] px-8 py-5">
        <h1 className="text-2xl font-bold">
          Memory Management
        </h1>

        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Manage memories saved by your AI assistant.
        </p>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-10">

        {/* Title and Refresh */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">
              Your Memories
            </h2>

            <p className="mt-2 text-[var(--text-secondary)]">
              Total memories: {memories.length}
            </p>
          </div>

          <button
            onClick={() => refetch()}
            className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
          >
            Refresh
          </button>
        </div>

        {/* Search */}
        <div className="mb-6">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search memories..."
            className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-4 py-3 text-[var(--text-primary)] placeholder-[var(--text-secondary)] outline-none focus:border-blue-500"
          />
        </div>

        {/* Action Error */}
        {actionError && (
          <div className="mb-5 rounded-lg bg-red-500/10 p-4 text-red-400">
            {actionError}
          </div>
        )}

        {/* Empty State */}
        {filteredMemories.length === 0 ? (
          <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-10 text-center">
            <h3 className="text-lg font-semibold">
              No memories yet
            </h3>

            <p className="mt-2 text-[var(--text-secondary)]">
              Your AI assistant will save useful information here.
            </p>
          </div>
        ) : (

          /* Memory List */
          <div className="grid gap-4">
            {filteredMemories.map((memory) => (
              <div
                key={memory.id}
                className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6"
              >
                {editingId === memory.id ? (

                  /* Edit Mode */
                  <div className="space-y-4">
                    <h3 className="font-semibold text-blue-400">
                      Edit Memory #{memory.id}
                    </h3>

                    <textarea
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      rows={3}
                      className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] p-3 text-[var(--text-primary)] outline-none focus:border-blue-500"
                    />

                    <input
                      type="text"
                      value={editCategory}
                      onChange={(e) => setEditCategory(e.target.value)}
                      placeholder="Category"
                      className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] p-3 text-[var(--text-primary)] placeholder-[var(--text-secondary)] outline-none focus:border-blue-500"
                    />

                    <div className="flex gap-3">
                      <button
                        onClick={() => handleUpdate(memory.id)}
                        disabled={updateMutation.isPending}
                        className="rounded-lg bg-green-600 px-5 py-2 text-white hover:bg-green-700 disabled:opacity-50"
                      >
                        {updateMutation.isPending ? "Saving..." : "Save"}
                      </button>

                      <button
                        onClick={() => setEditingId(null)}
                        className="rounded-lg bg-[var(--bg-card)] px-5 py-2 text-[var(--text-primary)] hover:opacity-80"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>

                ) : (

                  /* View Mode */
                  <>
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="break-words text-[var(--text-primary)]">
                          {memory.content}
                        </p>

                        <span className="mt-3 inline-block rounded-full bg-blue-500/10 px-3 py-1 text-xs text-blue-400">
                          {memory.category || "uncategorized"}
                        </span>
                      </div>

                      <span className="shrink-0 text-xs text-[var(--text-secondary)]">
                        ID: {memory.id}
                      </span>
                    </div>

                    <p className="mt-4 text-xs text-[var(--text-secondary)]">
                      Updated: {new Date(memory.updated_at).toLocaleString()}
                    </p>

                    <div className="mt-5 flex gap-3">
                      <button
                        onClick={() => handleEdit(memory)}
                        className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => handleDelete(memory.id)}
                        disabled={deleteMutation.isPending}
                        className="rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700 disabled:opacity-50"
                      >
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default MemoryPage;
