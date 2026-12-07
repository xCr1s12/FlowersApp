import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";

const REMEMBERED_USER_KEY = "flowersapp.remembered-user-id";

function getWebStorage() {
  if (typeof globalThis.localStorage === "undefined") {
    throw new Error("El almacenamiento local no está disponible.");
  }

  return globalThis.localStorage;
}

export async function getRememberedUserId() {
  if (Platform.OS === "web") {
    return getWebStorage().getItem(REMEMBERED_USER_KEY);
  }

  return SecureStore.getItemAsync(REMEMBERED_USER_KEY);
}

export async function rememberUser(userId) {
  if (Platform.OS === "web") {
    getWebStorage().setItem(REMEMBERED_USER_KEY, userId);
    return;
  }

  await SecureStore.setItemAsync(REMEMBERED_USER_KEY, userId);
}

export async function clearRememberedUser() {
  if (Platform.OS === "web") {
    getWebStorage().removeItem(REMEMBERED_USER_KEY);
    return;
  }

  await SecureStore.deleteItemAsync(REMEMBERED_USER_KEY);
}
