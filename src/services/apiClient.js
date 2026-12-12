const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL?.replace(/\/+$/, "");

export async function requestApi(path, { method = "GET", body, token } = {}) {
  if (!API_BASE_URL) {
    throw new Error("Falta configurar EXPO_PUBLIC_API_URL.");
  }

  const headers = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      ...(body !== undefined && { body: JSON.stringify(body) }),
    });
  } catch {
    throw new Error(
      "No se pudo conectar con FlowersApp. Verifica tu conexión e inténtalo nuevamente.",
    );
  }

  if (response.status === 204) return null;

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

export function requireObject(data, errorMessage) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error(errorMessage);
  }
  return data;
}

export function requireArray(data, errorMessage) {
  if (!Array.isArray(data)) throw new Error(errorMessage);
  return data;
}
