import { useCallback, useEffect, useState } from "react";

import { getAuthSession } from "../data/sessionStorage";
import {
  clearConversationWithApi,
  createConversationWithApi,
  createMessageWithApi,
  deleteMessageWithApi,
  listConversationsWithApi,
  listConversationMessagesWithApi,
} from "../services/communityApi";

export default function useConversations(
  conversationId,
  { loadOnMount = true, limit = 20 } = {},
) {
  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);

  const withSession = useCallback(async (action) => {
    const session = await getAuthSession();
    if (!session?.token) {
      throw new Error("Inicia sesión para abrir tus conversaciones.");
    }
    return action(session);
  }, []);

  const loadConversations = useCallback(async () => {
    if (conversationId) return [];
    setLoading(true);
    setError(null);
    try {
      const result = await withSession((session) =>
        listConversationsWithApi(session.token, { limit }),
      );
      setConversations(result.conversations);
      setPage(result.page);
      setHasMore(result.hasMore);
      return result.conversations;
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "No se pudieron cargar las conversaciones.",
      );
      throw loadError;
    } finally {
      setLoading(false);
    }
  }, [conversationId, limit, withSession]);

  const loadMoreConversations = useCallback(async () => {
    if (conversationId || !hasMore || loadingMore) return [];
    setLoadingMore(true);
    setError(null);
    try {
      const nextPage = page + 1;
      const result = await withSession((session) =>
        listConversationsWithApi(session.token, { page: nextPage, limit }),
      );
      setConversations((current) => [...current, ...result.conversations]);
      setPage(result.page);
      setHasMore(result.hasMore);
      return result.conversations;
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "No se pudieron cargar más conversaciones.",
      );
      throw loadError;
    } finally {
      setLoadingMore(false);
    }
  }, [conversationId, hasMore, limit, loadingMore, page, withSession]);

  const loadMessages = useCallback(async () => {
    if (!conversationId) {
      setMessages([]);
      setLoading(false);
      return [];
    }
    setLoading(true);
    setError(null);
    try {
      const result = await withSession((session) =>
        listConversationMessagesWithApi(session.token, conversationId),
      );
      setMessages(result);
      return result;
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "No se pudieron cargar los mensajes.",
      );
      throw loadError;
    } finally {
      setLoading(false);
    }
  }, [conversationId, withSession]);

  useEffect(() => {
    if (!loadOnMount) return undefined;
    let active = true;
    const load = async () => {
      try {
        if (conversationId) {
          await loadMessages();
        } else {
          await loadConversations();
        }
      } catch {
        if (active) {
          if (conversationId) setMessages([]);
          else setConversations([]);
        }
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [conversationId, loadConversations, loadMessages, loadOnMount]);

  const createConversation = useCallback(
    (participantId) =>
      withSession((session) =>
        createConversationWithApi(session.token, participantId),
      ),
    [withSession],
  );
  const sendMessage = useCallback(
    async (text) => {
      if (!conversationId || !text.trim()) return null;
      setSending(true);
      setError(null);
      try {
        const message = await withSession((session) =>
          createMessageWithApi(session.token, conversationId, text),
        );
        setMessages((current) => [...current, message]);
        return message;
      } catch (sendError) {
        setError(
          sendError instanceof Error
            ? sendError.message
            : "No se pudo enviar el mensaje.",
        );
        throw sendError;
      } finally {
        setSending(false);
      }
    },
    [conversationId, withSession],
  );
  const deleteMessage = useCallback(
    async (messageId, scope) => {
      const updatedMessage = await withSession((session) =>
        deleteMessageWithApi(session.token, messageId, scope),
      );
      setMessages((current) =>
        current.map((message) =>
          String(message._id ?? message.id) === String(messageId)
            ? { ...message, ...updatedMessage }
            : message,
        ),
      );
      return updatedMessage;
    },
    [withSession],
  );
  const clearConversation = useCallback(
    () =>
      withSession((session) =>
        clearConversationWithApi(session.token, conversationId),
      ),
    [conversationId, withSession],
  );

  return {
    conversations,
    messages,
    loading,
    loadingMore,
    hasMore,
    sending,
    error,
    refresh: conversationId ? loadMessages : loadConversations,
    loadMoreConversations,
    createConversation,
    sendMessage,
    deleteMessage,
    clearConversation,
  };
}
