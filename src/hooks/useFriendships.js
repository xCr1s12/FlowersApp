import { useCallback, useEffect, useState } from "react";

import { getAuthSession } from "../data/sessionStorage";
import {
  cancelFriendshipRequestWithApi,
  countFriendsWithApi,
  createFriendshipWithApi,
  deleteFriendshipWithApi,
  listFriendsWithApi,
  listPendingFriendshipsWithApi,
  updateFriendshipStatusWithApi,
} from "../services/communityApi";

function getUserId(user) {
  const id = user?.id ?? user?._id;
  return typeof id === "string" && /^[0-9a-fA-F]{24}$/.test(id) ? id : null;
}

export default function useFriendships(
  targetUserId,
  {
    loadOnMount = true,
    loadFriends = true,
    loadCount = true,
    loadPendingRequests = true,
  } = {},
) {
  const [userId, setUserId] = useState(null);
  const [friends, setFriends] = useState([]);
  const [count, setCount] = useState(null);
  const [receivedRequests, setReceivedRequests] = useState([]);
  const [sentRequests, setSentRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const session = await getAuthSession();
      const ownUserId = getUserId(session?.user);
      const requestedUserId = targetUserId || ownUserId;
      if (!session?.token || !requestedUserId) {
        throw new Error("No se pudo identificar la sesión para cargar amistades.");
      }

      const [friendList, friendCount] = await Promise.all([
        loadFriends
          ? listFriendsWithApi(session.token, requestedUserId, { limit: 55 })
          : Promise.resolve(null),
        loadCount
          ? countFriendsWithApi(session.token, requestedUserId)
          : Promise.resolve(null),
      ]);
      setUserId(ownUserId);
      if (friendList) setFriends(friendList.friends);
      if (friendCount !== null) setCount(friendCount);

      if (loadPendingRequests && requestedUserId === ownUserId) {
        const [received, sent] = await Promise.all([
          listPendingFriendshipsWithApi(session.token, "received"),
          listPendingFriendshipsWithApi(session.token, "sent"),
        ]);
        setReceivedRequests(received);
        setSentRequests(sent);
      }
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "No se pudieron cargar las amistades.",
      );
      throw loadError;
    } finally {
      setLoading(false);
    }
  }, [
    loadCount,
    loadFriends,
    loadPendingRequests,
    targetUserId,
  ]);

  useEffect(() => {
    if (!loadOnMount) return undefined;
    let active = true;
    const loadFriends = async () => {
      try {
        await load();
      } catch {
        if (active) setFriends([]);
      }
    };
    void loadFriends();
    return () => {
      active = false;
    };
  }, [load, loadOnMount]);

  const withSession = useCallback(async (action) => {
    const session = await getAuthSession();
    if (!session?.token) {
      throw new Error("Inicia sesión para administrar tus amistades.");
    }
    return action(session.token);
  }, []);
  const mutate = useCallback(
    async (action) => {
      setSaving(true);
      setError(null);
      try {
        return await action();
      } catch (mutationError) {
        setError(
          mutationError instanceof Error
            ? mutationError.message
            : "No se pudo actualizar la amistad.",
        );
        throw mutationError;
      } finally {
        setSaving(false);
      }
    },
    [],
  );

  const sendRequest = useCallback(
    (recipientId) =>
      mutate(() =>
        withSession((token) => createFriendshipWithApi(token, recipientId)),
      ),
    [mutate, withSession],
  );
  const acceptRequest = useCallback(
    (friendshipId) =>
      mutate(() =>
        withSession((token) =>
          updateFriendshipStatusWithApi(token, friendshipId, "accepted"),
        ),
      ),
    [mutate, withSession],
  );
  const rejectRequest = useCallback(
    (friendshipId) =>
      mutate(() =>
        withSession((token) =>
          updateFriendshipStatusWithApi(token, friendshipId, "blocked"),
        ),
      ),
    [mutate, withSession],
  );
  const cancelRequest = useCallback(
    (friendshipId) =>
      mutate(() =>
        withSession((token) =>
          cancelFriendshipRequestWithApi(token, friendshipId),
        ),
      ),
    [mutate, withSession],
  );
  const removeFriend = useCallback(
    async (friend) => {
      const friendshipId =
        friend?.friendshipId ?? friend?.relationshipId ?? friend?._id;
      setSaving(true);
      setError(null);
      try {
        if (!friendshipId) {
          throw new Error(
            "El backend no incluye el identificador de amistad necesario para eliminarla.",
          );
        }
        await withSession((token) =>
          deleteFriendshipWithApi(token, friendshipId),
        );
        await load();
      } catch (mutationError) {
        setError(
          mutationError instanceof Error
            ? mutationError.message
            : "No se pudo eliminar la amistad.",
        );
        throw mutationError;
      } finally {
        setSaving(false);
      }
    },
    [load, withSession],
  );

  return {
    userId,
    friends,
    count,
    receivedRequests,
    sentRequests,
    loading,
    saving,
    error,
    reload: load,
    sendRequest,
    acceptRequest,
    rejectRequest,
    cancelRequest,
    removeFriend,
  };
}
