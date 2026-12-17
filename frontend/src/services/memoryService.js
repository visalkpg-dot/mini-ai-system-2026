
import api from "./api";

// Get all memories
export const getMemories = async () => {
  const response = await api.get("/api/memory/");
  return response.data;
};

// Create a memory
export const createMemory = async (data) => {
  const response = await api.post("/api/memory/", data);
  return response.data;
};

// Update a memory
export const updateMemory = async (memoryId, data) => {
  const response = await api.put(
    `/api/memory/${memoryId}`,
    data
  );

  return response.data;
};

// Delete a memory
export const deleteMemory = async (memoryId) => {
  const response = await api.delete(
    `/api/memory/${memoryId}`
  );

  return response.data;
};
