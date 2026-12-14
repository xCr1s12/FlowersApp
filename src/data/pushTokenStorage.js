import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";

const PUSH_TOKEN_KEY = "flowersapp.push-token";

export async function getRegisteredPushToken() {
  if (Platform.OS === "web") return null;
  return SecureStore.getItemAsync(PUSH_TOKEN_KEY);
}

export async function saveRegisteredPushToken(token) {
  if (Platform.OS === "web") return;
  await SecureStore.setItemAsync(PUSH_TOKEN_KEY, token);
}

export async function clearRegisteredPushToken() {
  if (Platform.OS === "web") return;
  await SecureStore.deleteItemAsync(PUSH_TOKEN_KEY);
}
