
import api from "./api";

// Guest Chat
export const sendGuestMessage = async (message) => {
  const response = await api.post(
    "/api/chat/guest",
    { message }
  );

  return response.data;
};

// User Chat
export const sendMessage = async (
  message,
  conversationId = null
) => {
  const response = await api.post(
    "/api/chat",
    {
      message,
      conversation_id: conversationId,
    }
  );

  return response.data;
};

// Get All Conversations
export const getConversations = async () => {
  const response = await api.get(
    "/api/chat/conversations"
  );

  return response.data;
};

// Get One Conversation
export const getConversation = async (conversationId) => {
  const response = await api.get(
    `/api/chat/conversations/${conversationId}`
  );

  return response.data;
};

// Delete Conversation
export const deleteConversation = async (conversationId) => {
  const response = await api.delete(
    `/api/chat/conversations/${conversationId}`
  );

  return response.data;
};
