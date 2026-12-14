import { useEffect, useState } from "react";
import { Platform } from "react-native";
import Constants from "expo-constants";
import { AndroidImportance } from "expo-notifications";
import * as Notifications from "expo-notifications";
import * as SecureStore from "expo-secure-store";

import { getAuthSession } from "../data/sessionStorage";
import { saveRegisteredPushToken } from "../data/pushTokenStorage";
import { registerPushTokenWithApi } from "../services/communityApi";

const NOTIFICATION_PERMISSION_REQUESTED_KEY =
  "flowersapp.notification-permission-requested";

let permissionRequest;

async function registerPushToken() {
  const projectId =
    Constants.expoConfig?.extra?.eas?.projectId ??
    Constants.easConfig?.projectId;
  if (!projectId) {
    throw new Error("No se encontró el identificador del proyecto de Expo.");
  }

  const { data: pushToken } = await Notifications.getExpoPushTokenAsync({
    projectId,
  });
  const session = await getAuthSession();
  if (!session?.token) {
    throw new Error("Inicia sesión para registrar las notificaciones.");
  }

  await saveRegisteredPushToken(pushToken);
  await registerPushTokenWithApi(
    session.token,
    pushToken,
    Platform.OS,
    projectId,
  );
}

async function requestNotificationPermissionOnce() {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "Notificaciones",
      importance: AndroidImportance.DEFAULT,
    });
  }

  const { status: currentStatus } =
    await Notifications.getPermissionsAsync();
  const alreadyRequested = await SecureStore.getItemAsync(
    NOTIFICATION_PERMISSION_REQUESTED_KEY,
  );

  if (alreadyRequested === "true" || currentStatus === "granted") {
    if (alreadyRequested !== "true") {
      await SecureStore.setItemAsync(
        NOTIFICATION_PERMISSION_REQUESTED_KEY,
        "true",
      );
    }
    return currentStatus;
  }

  await SecureStore.setItemAsync(
    NOTIFICATION_PERMISSION_REQUESTED_KEY,
    "true",
  );
  const { status } = await Notifications.requestPermissionsAsync();
  return status;
}

export default function useNotificationPermissions() {
  const [error, setError] = useState(null);

  useEffect(() => {
    if (Platform.OS === "web") return undefined;

    let active = true;
    if (!permissionRequest) {
      permissionRequest = requestNotificationPermissionOnce().then(
        async (status) => {
          if (status === "granted") {
            await registerPushToken();
          }
          return status;
        },
      );
      const currentRequest = permissionRequest;
      currentRequest.then(
        () => {
          if (active) setError(null);
          if (permissionRequest === currentRequest) permissionRequest = null;
        },
        () => {
          if (permissionRequest === currentRequest) permissionRequest = null;
        },
      );
    }

    permissionRequest.catch((requestError) => {
      if (active) {
        setError(
          requestError instanceof Error
            ? requestError.message
            : "No se pudieron solicitar los permisos de notificación.",
        );
      }
    });

    return () => {
      active = false;
    };
  }, []);

  return { error };
}
