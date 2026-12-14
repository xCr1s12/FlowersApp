import { requestApi, requireArray, requireObject } from "./apiClient";

async function request(path, { method, body, token } = {}) {
  return requestApi(path, { method, body, token });
}

export async function claimKeepsakeWithApi(token, claimToken) {
  const keepsake = await request("/keepsakes/claim", {
    method: "POST",
    token,
    body: { token: claimToken },
  });
  if (!keepsake || typeof keepsake !== "object" || Array.isArray(keepsake)) {
    throw new Error("La API devolvió un recuerdo no válido.");
  }
  return keepsake;
}

export async function listKeepsakesWithApi(token, filters = {}) {
  const query = new URLSearchParams();
  if (filters.location) query.set("location", filters.location);
  if (typeof filters.favorite === "boolean") {
    query.set("favorite", String(filters.favorite));
  }
  const queryString = query.toString();
  const keepsakes = await request(
    `/keepsakes${queryString ? `?${queryString}` : ""}`,
    { method: "GET", token },
  );
  if (!Array.isArray(keepsakes)) {
    throw new Error("La API devolvió un inventario no válido.");
  }
  return keepsakes;
}

export async function getKeepsakeStatsWithApi(token) {
  const keepsakes = await listKeepsakesWithApi(token);
  return {
    memoryCount: keepsakes.length,
    gardenCount: keepsakes.filter((keepsake) => keepsake.location === "garden").length,
  };
}

export async function getReceivedLikeCountWithApi(token) {
  const data = await request("/likes/me/received/count", {
    method: "GET",
    token,
  });
  if (!Number.isInteger(data?.count) || data.count < 0) {
    throw new Error("La API devolvió un contador de me gusta no válido.");
  }
  return data.count;
}

export async function getUserLikeStatusWithApi(token, userId) {
  const status = await request(
    `/likes/users/${encodeURIComponent(userId)}`,
    { method: "GET", token },
  );
  if (
    !Number.isInteger(status?.count) ||
    status.count < 0 ||
    !(status.likeId === null || typeof status.likeId === "string")
  ) {
    throw new Error("La API devolvió el estado de me gusta no válido.");
  }
  return status;
}

export async function createUserLikeWithApi(token, userId) {
  const like = await request("/likes", {
    method: "POST",
    token,
    body: { targetType: "user", targetId: userId },
  });
  const likeId = like?._id ?? like?.id;
  if (typeof likeId !== "string" || !/^[0-9a-fA-F]{24}$/.test(likeId)) {
    throw new Error("La API devolvió un me gusta no válido.");
  }
  return { ...like, id: likeId };
}

export async function deleteUserLikeWithApi(token, userId) {
  await request(`/likes/users/${encodeURIComponent(userId)}`, {
    method: "DELETE",
    token,
  });
}

export async function getUserByUsernameWithApi(token, username) {
  const user = await request(
    `/users/by-username/${encodeURIComponent(username.trim())}`,
    { method: "GET", token },
  );
  if (
    !user ||
    typeof user !== "object" ||
    Array.isArray(user) ||
    typeof user.username !== "string" ||
    typeof user.id !== "string" ||
    !/^[0-9a-fA-F]{24}$/.test(user.id)
  ) {
    throw new Error("La API devolvió un perfil no válido.");
  }
  return user;
}

export async function getPublicUserStatsWithApi(username) {
  const result = requireObject(
    await request(
      `/users/by-username/${encodeURIComponent(username.trim())}/stats`,
    ),
    "La API devolvió estadísticas públicas no válidas.",
  );
  const user = requireObject(
    result.user,
    "La API devolvió un perfil público no válido.",
  );
  const stats = requireObject(
    result.stats,
    "La API devolvió estadísticas públicas no válidas.",
  );
  const keepsakes = requireObject(
    stats.keepsakes,
    "La API devolvió estadísticas de recuerdos no válidas.",
  );
  const progress = requireObject(
    stats.progress,
    "La API devolvió el progreso público no válido.",
  );

  if (
    typeof user.id !== "string" ||
    !/^[0-9a-fA-F]{24}$/.test(user.id) ||
    typeof user.username !== "string" ||
    !Number.isInteger(user.avatarId) ||
    !Number.isInteger(stats.likesReceived) ||
    stats.likesReceived < 0 ||
    !Number.isInteger(stats.friends) ||
    stats.friends < 0 ||
    !Number.isInteger(keepsakes.total) ||
    keepsakes.total < 0 ||
    !Number.isInteger(keepsakes.inGarden) ||
    keepsakes.inGarden < 0 ||
    !Array.isArray(keepsakes.garden) ||
    !Number.isInteger(progress.xpTotal) ||
    progress.xpTotal < 0 ||
    !Number.isInteger(progress.level) ||
    progress.level < 1 ||
    !Number.isInteger(progress.xpToNextLevel) ||
    progress.xpToNextLevel < 0
  ) {
    throw new Error("La API devolvió estadísticas públicas no válidas.");
  }

  return { user, stats };
}

export async function listFlowersWithApi() {
  const flowers = await request("/flowers", { method: "GET" });
  if (!Array.isArray(flowers)) {
    throw new Error("La API devolvió un catálogo de flores no válido.");
  }
  return flowers;
}

export async function plantKeepsakeWithApi(token, keepsakeId, slot) {
  const keepsake = await request(
    `/keepsakes/${encodeURIComponent(keepsakeId)}/plant`,
    {
      method: "POST",
      token,
      body: { slot },
    },
  );
  if (!keepsake || typeof keepsake !== "object" || Array.isArray(keepsake)) {
    throw new Error("La API devolvió un recuerdo plantado no válido.");
  }
  return keepsake;
}

export async function moveKeepsakeWithApi(token, keepsakeId, location) {
  const keepsake = await request(
    `/keepsakes/${encodeURIComponent(keepsakeId)}/location`,
    {
      method: "PATCH",
      token,
      body: { location },
    },
  );
  if (!keepsake || typeof keepsake !== "object" || Array.isArray(keepsake)) {
    throw new Error("La API devolvió un recuerdo no válido.");
  }
  return keepsake;
}

export async function setKeepsakeFavoriteWithApi(
  token,
  keepsakeId,
  favorite,
) {
  const keepsake = await request(
    `/keepsakes/${encodeURIComponent(keepsakeId)}/favorite`,
    {
      method: "PATCH",
      token,
      body: { favorite },
    },
  );
  if (!keepsake || typeof keepsake !== "object" || Array.isArray(keepsake)) {
    throw new Error("La API devolvió un recuerdo no válido.");
  }
  return keepsake;
}

async function post(path, body) {
  const data = await request(path, { method: "POST", body });
  if (
    typeof data?.token !== "string" ||
    !data.user ||
    typeof data.user !== "object"
  ) {
    throw new Error("La API devolvió una sesión no válida.");
  }
  return { token: data.token, user: data.user };
}

export function registerWithApi({ username, email, password }) {
  return post("/auth/register", {
    username: username.trim(),
    email: email.trim().toLowerCase(),
    password,
    acceptTerms: true,
  });
}

export function loginWithApi(identifier, password) {
  return post("/auth/login", {
    identifier: identifier.trim(),
    password,
  });
}

export async function updateProfileWithApi(token, profile) {
  const user = await request("/users/me", {
    method: "PATCH",
    token,
    body: profile,
  });
  if (!user || typeof user.authUid !== "string") {
    throw new Error("La API devolvió un perfil no válido.");
  }
  return user;
}

export async function getCurrentUserWithApi(token) {
  const user = await request("/users/me", {
    method: "GET",
    token,
  });
  if (!user || typeof user !== "object" || Array.isArray(user) || typeof user.authUid !== "string") {
    throw new Error("La API devolvió un perfil no válido.");
  }
  return user;
}

export async function updatePreferencesWithApi(token, preferences) {
  const user = await request("/users/me/preferences", {
    method: "PATCH",
    token,
    body: preferences,
  });
  if (!user || typeof user.authUid !== "string") {
    throw new Error("La API devolvió preferencias no válidas.");
  }
  return user;
}

export async function getFlowerWithApi(slug) {
  return requireObject(
    await request(`/flowers/${encodeURIComponent(slug)}`),
    "La API devolvió una flor no válida.",
  );
}

export async function createKeepsakeWithApi(token, details) {
  return requireObject(
    await request("/keepsakes", { method: "POST", token, body: details }),
    "La API devolvió un recuerdo no válido.",
  );
}

export async function getKeepsakeWithApi(token, keepsakeId) {
  return requireObject(
    await request(`/keepsakes/${encodeURIComponent(keepsakeId)}`, { token }),
    "La API devolvió un recuerdo no válido.",
  );
}

export async function increaseKeepsakeGrowthStageWithApi(token, keepsakeId) {
  const result = requireObject(
    await request(
      `/keepsakes/${encodeURIComponent(keepsakeId)}/growth-stage`,
      { method: "PATCH", token },
    ),
    "La API devolvió una respuesta de crecimiento no válida.",
  );
  const keepsake = requireObject(
    result.keepsake,
    "La API no devolvió el recuerdo actualizado.",
  );
  if (!Number.isInteger(keepsake.growthStage) || keepsake.growthStage < 1 || keepsake.growthStage > 8) {
    throw new Error("La API devolvió una fase de crecimiento no válida.");
  }
  return { ...result, keepsake };
}

export async function unplantKeepsakeWithApi(token, keepsakeId) {
  return requireObject(
    await request(`/keepsakes/${encodeURIComponent(keepsakeId)}/plant`, {
      method: "DELETE",
      token,
    }),
    "La API devolvió un recuerdo no válido.",
  );
}

export async function getKeepsakePlantedStatusWithApi(token, keepsakeId) {
  return requireObject(
    await request(`/keepsakes/${encodeURIComponent(keepsakeId)}/planted`, {
      token,
    }),
    "La API devolvió un estado de plantación no válido.",
  );
}

export async function deleteKeepsakeWithApi(token, keepsakeId) {
  await request(`/keepsakes/${encodeURIComponent(keepsakeId)}`, {
    method: "DELETE",
    token,
  });
}

export async function getUserRankingWithApi(limit = 20) {
  const query = new URLSearchParams({ limit: String(limit) });
  return requireArray(
    await request(`/likes/ranking?${query}`),
    "La API devolvió un ranking no válido.",
  );
}

export async function getUserRankingPositionWithApi(userId) {
  return requireObject(
    await request(`/likes/ranking/${encodeURIComponent(userId)}`),
    "La API devolvió una posición de ranking no válida.",
  );
}

export async function deleteLikeWithApi(token, likeId) {
  await request(`/likes/${encodeURIComponent(likeId)}`, {
    method: "DELETE",
    token,
  });
}

export async function gainXpWithApi(token, amount) {
  return requireObject(
    await request("/users/me/xp", {
      method: "POST",
      token,
      body: amount === undefined ? {} : { amount },
    }),
    "La API devolvió un progreso no válido.",
  );
}

export async function changeEmailWithApi(token, details) {
  return requireObject(
    await request("/users/me/email", {
      method: "PATCH",
      token,
      body: { ...details, email: details.email.trim().toLowerCase() },
    }),
    "La API devolvió un perfil no válido.",
  );
}

export async function changePasswordWithApi(token, details) {
  return requireObject(
    await request("/users/me/password", {
      method: "PATCH",
      token,
      body: details,
    }),
    "La API devolvió un resultado de cambio de contraseña no válido.",
  );
}
