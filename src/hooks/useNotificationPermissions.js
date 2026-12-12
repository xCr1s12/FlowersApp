import { useEffect, useState } from "react";
import { Platform } from "react-native";
import { AndroidImportance } from "expo-notifications";
import * as Notifications from "expo-notifications";
import * as SecureStore from "expo-secure-store";

const NOTIFICATION_PERMISSION_REQUESTED_KEY =
  "flowersapp.notification-permission-requested";

let permissionRequest;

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
    permissionRequest ??= requestNotificationPermissionOnce();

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
