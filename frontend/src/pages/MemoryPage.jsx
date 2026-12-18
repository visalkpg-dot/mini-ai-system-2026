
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

  // Delete confirmation
  const [deleteTargetId, setDeleteTargetId] = useState(null);

  // Fetch memories
  const {
    data: memories = [],
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ["memories"],
    queryFn: getMemories,
    retry: false,
  });

  // Search memories
  const filteredMemories = memories.filter((memory) => {
    const keyword = search.toLowerCase().trim();

    return (
      (memory.content || "").toLowerCase().includes(keyword) ||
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
        error.response?.data?.detail ||
          "Failed to update memory."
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

      setDeleteTargetId(null);
      setActionError("");
    },

    onError: (error) => {
      setActionError(
        error.response?.data?.detail ||
          "Failed to delete memory."
      );
    },
  });

  // Start editing
  const handleEdit = (memory) => {
    setEditingId(memory.id);
    setEditContent(memory.content || "");
    setEditCategory(memory.category || "");
    setActionError("");
  };

  // Cancel editing
  const handleCancelEdit = () => {
    setEditingId(null);
    setEditContent("");
    setEditCategory("");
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

  // Confirm delete
  const handleDelete = () => {
    if (deleteTargetId === null) return;

    deleteMutation.mutate(deleteTargetId);
  };

  // Loading
  if (isLoading) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[var(--bg-primary)] px-4 text-[var(--text-primary)]">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-blue-500/20 border-t-blue-500" />

          <p className="text-sm text-[var(--text-secondary)]">
            Loading memories...
          </p>
        </div>
      </div>
    );
  }

  // Error
  if (isError) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-[var(--bg-primary)] px-4 text-center text-[var(--text-primary)]">

        <p className="max-w-md break-words text-sm text-red-400">
          {error?.response?.data?.detail ||
            "Failed to load memories."}
        </p>

        <button
          type="button"
          onClick={() => refetch()}
          className="min-h-11 rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
        >
          Try Again
        </button>

      </div>
    );
  }

  return (
    <div className="min-h-dvh w-full overflow-x-hidden bg-[var(--bg-primary)] text-[var(--text-primary)]">

      {/* Delete Confirmation Modal */}
      {deleteTargetId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">

          <div className="w-full max-w-sm rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-5 shadow-2xl sm:p-6">

            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-red-500/10 text-xl text-red-400">
              !
            </div>

            <h2 className="text-lg font-bold">
              Delete Memory?
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              Are you sure you want to delete this memory?
              This action cannot be undone.
            </p>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">

              <button
                type="button"
                onClick={() => setDeleteTargetId(null)}
                disabled={deleteMutation.isPending}
                className="min-h-10 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] px-4 py-2 text-sm hover:opacity-80 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDelete}
                disabled={deleteMutation.isPending}
                className="min-h-10 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {deleteMutation.isPending
                  ? "Deleting..."
                  : "Delete"}
              </button>

            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="border-b border-[var(--border-color)]">

        <div className="mx-auto w-full max-w-6xl px-4 py-5 sm:px-6 sm:py-6 lg:px-8">

          <h1 className="text-xl font-bold sm:text-2xl">
            Memory Management
          </h1>

          <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
            Manage memories saved by your AI assistant.
          </p>

        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl px-4 py-7 sm:px-6 sm:py-10 lg:px-8">

        {/* Title and Refresh */}
        <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

          <div className="min-w-0">
            <h2 className="text-2xl font-bold">
              Your Memories
            </h2>

            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Total memories: {memories.length}
            </p>
          </div>

          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="min-h-11 w-full rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-50 sm:w-auto"
          >
            {isFetching ? "Refreshing..." : "↻ Refresh"}
          </button>

        </div>

        {/* Search */}
        <div className="mb-6">

          <label
            htmlFor="memory-search"
            className="mb-2 block text-sm font-medium text-[var(--text-secondary)]"
          >
            Search Memories
          </label>

          <input
            id="memory-search"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search memories..."
            className="min-h-12 w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder-[var(--text-secondary)] outline-none focus:border-blue-500 sm:text-base"
          />

        </div>

        {/* Action Error */}
        {actionError && (
          <div className="mb-5 flex items-start justify-between gap-3 rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">

            <p className="min-w-0 break-words">
              {actionError}
            </p>

            <button
              type="button"
              onClick={() => setActionError("")}
              className="shrink-0 px-2 text-lg"
              aria-label="Close error"
            >
              ×
            </button>

          </div>
        )}

        {/* Empty State */}
        {filteredMemories.length === 0 ? (
          <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-5 py-12 text-center sm:px-10">

            <div className="mb-3 text-4xl">
              🧠
            </div>

            <h3 className="text-lg font-semibold">
              {search
                ? "No matching memories"
                : "No memories yet"}
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
              {search
                ? "Try searching with another keyword."
                : "Your AI assistant will save useful information here."}
            </p>

          </div>
        ) : (

          /* Memory List */
          <div className="grid grid-cols-1 gap-4">

            {filteredMemories.map((memory) => (
              <div
                key={memory.id}
                className="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4 sm:p-6"
              >

                {editingId === memory.id ? (

                  /* Edit Mode */
                  <div className="space-y-4">

                    <h3 className="font-semibold text-blue-400">
                      Edit Memory #{memory.id}
                    </h3>

                    <div>
                      <label className="mb-2 block text-sm text-[var(--text-secondary)]">
                        Memory Content
                      </label>

                      <textarea
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        rows={5}
                        className="min-h-32 w-full resize-y rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] p-3 text-sm text-[var(--text-primary)] outline-none focus:border-blue-500 sm:text-base"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm text-[var(--text-secondary)]">
                        Category
                      </label>

                      <input
                        type="text"
                        value={editCategory}
                        onChange={(e) => setEditCategory(e.target.value)}
                        placeholder="Category"
                        className="min-h-11 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] p-3 text-sm text-[var(--text-primary)] placeholder-[var(--text-secondary)] outline-none focus:border-blue-500"
                      />
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row">

                      <button
                        type="button"
                        onClick={() => handleUpdate(memory.id)}
                        disabled={updateMutation.isPending}
                        className="min-h-11 rounded-lg bg-green-600 px-5 py-2 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                      >
                        {updateMutation.isPending
                          ? "Saving..."
                          : "Save Changes"}
                      </button>

                      <button
                        type="button"
                        onClick={handleCancelEdit}
                        disabled={updateMutation.isPending}
                        className="min-h-11 rounded-lg bg-[var(--bg-card)] px-5 py-2 text-sm text-[var(--text-primary)] hover:opacity-80 disabled:opacity-50"
                      >
                        Cancel
                      </button>

                    </div>

                  </div>

                ) : (

                  /* View Mode */
                  <>

                    <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">

                      <div className="min-w-0 flex-1">

                        <p className="break-words whitespace-pre-wrap text-sm leading-relaxed text-[var(--text-primary)] sm:text-base">
                          {memory.content}
                        </p>

                        <span className="mt-3 inline-block max-w-full break-all rounded-full bg-blue-500/10 px-3 py-1 text-xs text-blue-400">
                          {memory.category || "uncategorized"}
                        </span>

                      </div>

                      <span className="shrink-0 text-xs text-[var(--text-secondary)]">
                        ID: {memory.id}
                      </span>

                    </div>

                    <p className="mt-4 break-words text-xs text-[var(--text-secondary)]">
                      Updated:{" "}
                      {memory.updated_at
                        ? new Date(memory.updated_at).toLocaleString()
                        : "Unknown"}
                    </p>

                    <div className="mt-5 flex flex-col gap-3 border-t border-[var(--border-color)] pt-4 sm:flex-row">

                      <button
                        type="button"
                        onClick={() => handleEdit(memory)}
                        className="min-h-10 rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700"
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeleteTargetId(memory.id)}
                        disabled={deleteMutation.isPending}
                        className="min-h-10 rounded-lg bg-red-600 px-5 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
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
