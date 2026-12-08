const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL?.replace(/\/+$/, "");

async function request(path, { method, body, token } = {}) {
  if (!API_BASE_URL) {
    throw new Error("Falta configurar EXPO_PUBLIC_API_URL.");
  }

  const headers = {
    Accept: "application/json",
    "Content-Type": "application/json",
  };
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
