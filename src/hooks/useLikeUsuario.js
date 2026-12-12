import { useCallback, useEffect, useState } from "react";

import { getAuthSession } from "../data/sessionStorage";
import {
  createUserLikeWithApi,
  deleteUserLikeWithApi,
  getUserLikeStatusWithApi,
} from "../services/authApi";

export default function useLikeUsuario(userId) {
  const [likeState, setLikeState] = useState({
    userId: null,
    status: null,
    loading: false,
    saving: false,
    error: null,
  });
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;

    const loadStatus = async () => {
      await Promise.resolve();
      if (!active) return;
      setLikeState({
        userId,
        status: null,
        loading: true,
        saving: false,
        error: null,
      });

      try {
        if (!userId) {
          throw new Error("No se pudo identificar a este usuario.");
        }
        const session = await getAuthSession();
        if (!session?.token) {
          throw new Error("Inicia sesión para dar me gusta.");
        }
        const status = await getUserLikeStatusWithApi(session.token, userId);
        if (active) {
          setLikeState({
            userId,
            status,
            loading: false,
            saving: false,
            error: null,
          });
        }
      } catch (loadError) {
        if (active) {
          setLikeState({
            userId,
            status: null,
            loading: false,
            saving: false,
            error:
              loadError instanceof Error
                ? loadError.message
                : "No se pudo cargar el estado de me gusta.",
          });
        }
      }
    };

    void loadStatus();

    return () => {
      active = false;
    };
  }, [userId, retryCount]);

  const refresh = useCallback(() => {
    setRetryCount((count) => count + 1);
  }, []);

  const toggleLike = useCallback(async () => {
    if (
      likeState.userId !== userId ||
      !likeState.status ||
      likeState.loading ||
      likeState.saving
    ) {
      return;
    }

    setLikeState((current) => ({ ...current, saving: true, error: null }));
    try {
      const session = await getAuthSession();
      if (!session?.token) {
        throw new Error("Inicia sesión para dar me gusta.");
      }

      const { count, likeId } = likeState.status;
      if (likeId) {
        await deleteUserLikeWithApi(session.token, userId);
        setLikeState((current) => ({
          ...current,
          status: { count: Math.max(0, count - 1), likeId: null },
          saving: false,
        }));
      } else {
        const like = await createUserLikeWithApi(session.token, userId);
        setLikeState((current) => ({
          ...current,
          status: { count: count + 1, likeId: like.id },
          saving: false,
        }));
      }
    } catch (likeError) {
      setLikeState((current) => ({
        ...current,
        saving: false,
        error:
          likeError instanceof Error
            ? likeError.message
            : "No se pudo actualizar el me gusta.",
      }));
    }
  }, [likeState, userId]);

  const currentState =
    likeState.userId === userId ? likeState : null;

  return {
    count: currentState?.status?.count ?? null,
    liked: Boolean(currentState?.status?.likeId),
    loading: Boolean(userId) && (!currentState || currentState.loading),
    saving: currentState?.saving ?? false,
    error: currentState?.error ?? null,
    ready: Boolean(currentState?.status),
    refresh,
    toggleLike,
  };
}
