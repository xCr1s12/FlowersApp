import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";

const HIDDEN_NOTIFICATIONS_KEY = "flowersapp.hidden-notifications";
let updateQueue = Promise.resolve();

function getWebStorage() {
  if (typeof globalThis.localStorage === "undefined") {
    throw new Error("El almacenamiento local no está disponible.");
  }
  return globalThis.localStorage;
}

async function getValue() {
  if (Platform.OS === "web") {
    return getWebStorage().getItem(HIDDEN_NOTIFICATIONS_KEY);
  }
  return SecureStore.getItemAsync(HIDDEN_NOTIFICATIONS_KEY);
}

async function setValue(value) {
  if (Platform.OS === "web") {
    getWebStorage().setItem(HIDDEN_NOTIFICATIONS_KEY, value);
    return;
  }
  await SecureStore.setItemAsync(HIDDEN_NOTIFICATIONS_KEY, value);
}

export async function getHiddenNotificationIds() {
  const value = await getValue();
  if (!value) return [];

  let ids;
  try {
    ids = JSON.parse(value);
  } catch {
    throw new Error("La lista local de notificaciones ocultas no es válida.");
  }
  if (!Array.isArray(ids) || ids.some((id) => typeof id !== "string")) {
    throw new Error("La lista local de notificaciones ocultas no es válida.");
  }
  return ids;
}

export function hideNotificationFromView(notificationId) {
  const operation = updateQueue.then(async () => {
    const ids = await getHiddenNotificationIds();
    if (ids.includes(notificationId)) return ids;
    const nextIds = [...ids, notificationId];
    await setValue(JSON.stringify(nextIds));
    return nextIds;
  });
  updateQueue = operation.catch(() => {});
  return operation;
}

export async function clearHiddenNotificationIds() {
  if (Platform.OS === "web") {
    getWebStorage().removeItem(HIDDEN_NOTIFICATIONS_KEY);
    return;
  }
  await SecureStore.deleteItemAsync(HIDDEN_NOTIFICATIONS_KEY);
}
