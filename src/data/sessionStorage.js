import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";

const AUTH_SESSION_KEY = "flowersapp.auth-session";
const LEGACY_REMEMBERED_USER_KEY = "flowersapp.remembered-user-id";
let transientSession = null;

function getWebStorage() {
  if (typeof globalThis.localStorage === "undefined") {
    throw new Error("El almacenamiento local no está disponible.");
  }

  return globalThis.localStorage;
}

export async function getAuthSession() {
  if (transientSession) {
    return transientSession;
  }

  let value;
  if (Platform.OS === "web") {
    value = getWebStorage().getItem(AUTH_SESSION_KEY);
  } else {
    value = await SecureStore.getItemAsync(AUTH_SESSION_KEY);
  }

  if (!value) {
    return transientSession;
  }

  let session;
  try {
    session = JSON.parse(value);
  } catch {
    throw new Error("La sesión guardada no es válida. Inicia sesión nuevamente.");
  }

  if (
    typeof session?.token !== "string" ||
    !session.user ||
    typeof session.user !== "object"
  ) {
    throw new Error("La sesión guardada no es válida. Inicia sesión nuevamente.");
  }

  return session;
}

export async function saveAuthSession(session) {
  const value = JSON.stringify(session);
  if (Platform.OS === "web") {
    getWebStorage().setItem(AUTH_SESSION_KEY, value);
    transientSession = null;
    return;
  }

  await SecureStore.setItemAsync(AUTH_SESSION_KEY, value);
  transientSession = null;
}

export function setTransientAuthSession(session) {
  transientSession = session;
}

export async function updateAuthSession(session) {
  let persistedValue;
  if (Platform.OS === "web") {
    persistedValue = getWebStorage().getItem(AUTH_SESSION_KEY);
  } else {
    persistedValue = await SecureStore.getItemAsync(AUTH_SESSION_KEY);
  }

  if (persistedValue) {
    await saveAuthSession(session);
    return;
  }

  transientSession = session;
}

export async function clearAuthSession() {
  transientSession = null;
  if (Platform.OS === "web") {
    getWebStorage().removeItem(AUTH_SESSION_KEY);
    getWebStorage().removeItem(LEGACY_REMEMBERED_USER_KEY);
    return;
  }

  await SecureStore.deleteItemAsync(AUTH_SESSION_KEY);
  await SecureStore.deleteItemAsync(LEGACY_REMEMBERED_USER_KEY);
}
