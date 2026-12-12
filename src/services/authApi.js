const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL?.replace(/\/+$/, "");

async function request(path, { method, body, token } = {}) {
  if (!API_BASE_URL) {
    throw new Error("Falta configurar EXPO_PUBLIC_API_URL.");
  }

  const headers = { Accept: "application/json" };
  if (body) {
    headers["Content-Type"] = "application/json";
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      ...(body && { body: JSON.stringify(body) }),
    });
  } catch {
    throw new Error(
      "No se pudo conectar con FlowersApp. Verifica tu conexión e inténtalo nuevamente.",
    );
  }

  if (response.status === 204) {
    return null;
  }

  let data;
  try {
    data = await response.json();
  } catch {
    if (response.ok) {
      throw new Error("La API devolvió una respuesta no válida.");
    }
  }

  if (!response.ok) {
    throw new Error(
      data?.error?.message ??
        data?.message ??
        `La API respondió con el estado ${response.status}.`,
    );
  }

  return data;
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
