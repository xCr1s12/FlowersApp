import {
  requestApi,
  requireArray,
  requireObject,
} from "./apiClient";

function requireIdentifier(value, errorMessage) {
  if (typeof value !== "string" || !/^[0-9a-fA-F]{24}$/.test(value)) {
    throw new Error(errorMessage);
  }
  return value;
}

export async function createFriendshipWithApi(token, recipientId) {
  return requireObject(
    await requestApi("/friendships", {
      method: "POST",
      token,
      body: { recipientId: requireIdentifier(recipientId, "El usuario no es válido.") },
    }),
    "La API devolvió una solicitud de amistad no válida.",
  );
}

export async function listPendingFriendshipsWithApi(token, direction) {
  const query = new URLSearchParams({ status: "pending", direction });
  return requireArray(
    await requestApi(`/friendships?${query}`, { token }),
    "La API devolvió solicitudes de amistad no válidas.",
  );
}

export async function listFriendsWithApi(token, userId, { page = 1, limit = 15 } = {}) {
  const query = new URLSearchParams({ page: String(page), limit: String(limit) });
  const result = requireObject(
    await requestApi(
      `/friendships/${encodeURIComponent(requireIdentifier(userId, "El usuario no es válido."))}/friends?${query}`,
      { token },
    ),
    "La API devolvió una lista de amistades no válida.",
  );
  const friends = requireArray(
    result.friends,
    "La API devolvió una lista de amistades no válida.",
  ).map((friend) => {
    const item = requireObject(
      friend,
      "La API devolvió una amistad no válida.",
    );
    if (
      typeof item.friendshipId !== "string" ||
      !/^[0-9a-fA-F]{24}$/.test(item.friendshipId) ||
      typeof item.userId !== "string" ||
      !/^[0-9a-fA-F]{24}$/.test(item.userId) ||
      typeof item.username !== "string"
    ) {
      throw new Error(
        "La API no devolvió el identificador de amistad necesario para eliminarla.",
      );
    }
    return item;
  });
  return {
    ...result,
    friends,
  };
}

export async function countFriendsWithApi(token, userId) {
  const result = requireObject(
    await requestApi(
      `/friendships/${encodeURIComponent(requireIdentifier(userId, "El usuario no es válido."))}/friends/count`,
      { token },
    ),
    "La API devolvió un contador de amistades no válido.",
  );
  if (!Number.isInteger(result.count) || result.count < 0) {
    throw new Error("La API devolvió un contador de amistades no válido.");
  }
  return result.count;
}

export async function updateFriendshipStatusWithApi(token, friendshipId, status) {
  return requireObject(
    await requestApi(
      `/friendships/${encodeURIComponent(requireIdentifier(friendshipId, "La solicitud de amistad no es válida."))}/status`,
      { method: "PATCH", token, body: { status } },
    ),
    "La API devolvió una solicitud de amistad no válida.",
  );
}

export async function cancelFriendshipRequestWithApi(token, friendshipId) {
  await requestApi(
    `/friendships/${encodeURIComponent(requireIdentifier(friendshipId, "La solicitud de amistad no es válida."))}/request`,
    { method: "DELETE", token },
  );
}

export async function deleteFriendshipWithApi(token, friendshipId) {
  await requestApi(
    `/friendships/${encodeURIComponent(requireIdentifier(friendshipId, "La amistad no es válida."))}`,
    { method: "DELETE", token },
  );
}

export async function createConversationWithApi(token, participantId) {
  return requireObject(
    await requestApi("/conversations", {
      method: "POST",
      token,
      body: {
        participantId: requireIdentifier(participantId, "El usuario no es válido."),
      },
    }),
    "La API devolvió una conversación no válida.",
  );
}

export async function listConversationsWithApi(
  token,
  { page = 1, limit = 20 } = {},
) {
  const query = new URLSearchParams({ page: String(page), limit: String(limit) });
  const result = requireObject(
    await requestApi(`/conversations?${query}`, { token }),
    "La API devolvió una lista de conversaciones no válida.",
  );
  const conversations = requireArray(
    result.conversations,
    "La API devolvió una lista de conversaciones no válida.",
  );
  if (
    !Number.isInteger(result.page) ||
    !Number.isInteger(result.limit) ||
    typeof result.hasMore !== "boolean"
  ) {
    throw new Error("La API devolvió la paginación de conversaciones no válida.");
  }
  return { ...result, conversations };
}

export async function listConversationMessagesWithApi(token, conversationId) {
  return requireArray(
    await requestApi(
      `/conversations/${encodeURIComponent(requireIdentifier(conversationId, "La conversación no es válida."))}/messages`,
      { token },
    ),
    "La API devolvió mensajes no válidos.",
  );
}

export async function clearConversationWithApi(token, conversationId) {
  await requestApi(
    `/conversations/${encodeURIComponent(requireIdentifier(conversationId, "La conversación no es válida."))}`,
    { method: "DELETE", token },
  );
}

export async function createMessageWithApi(token, conversationId, text) {
  return requireObject(
    await requestApi("/messages", {
      method: "POST",
      token,
      body: {
        conversationId: requireIdentifier(conversationId, "La conversación no es válida."),
        text: text.trim(),
      },
    }),
    "La API devolvió un mensaje no válido.",
  );
}

export async function deleteMessageWithApi(token, messageId, scope) {
  return requireObject(
    await requestApi(
      `/messages/${encodeURIComponent(requireIdentifier(messageId, "El mensaje no es válido."))}/deletion`,
      { method: "PATCH", token, body: { scope } },
    ),
    "La API devolvió un mensaje no válido.",
  );
}

export async function listNotificationsWithApi(token, { page = 1, limit = 100 } = {}) {
  const query = new URLSearchParams({ page: String(page), limit: String(limit) });
  const result = requireObject(
    await requestApi(`/notifications?${query}`, { token }),
    "La API devolvió notificaciones no válidas.",
  );
  return {
    ...result,
    notifications: requireArray(
      result.notifications,
      "La API devolvió notificaciones no válidas.",
    ),
  };
}

export async function markNotificationReadWithApi(token, notificationId) {
  return requireObject(
    await requestApi(
      `/notifications/${encodeURIComponent(requireIdentifier(notificationId, "La notificación no es válida."))}/read`,
      { method: "PATCH", token },
    ),
    "La API devolvió una notificación no válida.",
  );
}

export async function markAllNotificationsReadWithApi(token) {
  const result = requireObject(
    await requestApi("/notifications/read-all", { method: "PATCH", token }),
    "La API devolvió un resultado de notificaciones no válido.",
  );
  if (!Number.isInteger(result.updated) || result.updated < 0) {
    throw new Error("La API devolvió un resultado de notificaciones no válido.");
  }
  return result.updated;
}

export async function registerPushTokenWithApi(token, pushToken, platform, projectId) {
  const result = requireObject(
    await requestApi("/users/me/push-tokens", {
      method: "POST",
      token,
      body: { token: pushToken, platform, ...(projectId && { projectId }) },
    }),
    "La API devolvió un estado de token push no válido.",
  );
  if (result.registered !== true) {
    throw new Error("No se pudo registrar el token de notificaciones.");
  }
  return result;
}

export async function deletePushTokenWithApi(token, pushToken) {
  await requestApi("/users/me/push-tokens", {
    method: "DELETE",
    token,
    body: { token: pushToken },
  });
}
