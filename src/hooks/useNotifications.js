import { useCallback, useEffect, useState } from "react";

import { getAuthSession } from "../data/sessionStorage";
import {
  deletePushTokenWithApi,
  listNotificationsWithApi,
  markAllNotificationsReadWithApi,
  markNotificationReadWithApi,
  registerPushTokenWithApi,
} from "../services/communityApi";

export default function useNotifications({ loadOnMount = true } = {}) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const withSession = useCallback(async (action) => {
    const session = await getAuthSession();
    if (!session?.token) {
      throw new Error("Inicia sesión para consultar tus notificaciones.");
    }
    return action(session.token);
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await withSession((token) =>
        listNotificationsWithApi(token),
      );
      setNotifications(result.notifications);
      return result.notifications;
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "No se pudieron cargar las notificaciones.",
      );
      throw loadError;
    } finally {
      setLoading(false);
    }
  }, [withSession]);

  useEffect(() => {
    if (!loadOnMount) return undefined;
    let active = true;
    const loadNotifications = async () => {
      try {
        await load();
      } catch {
        if (active) setNotifications([]);
      }
    };
    void loadNotifications();
    return () => {
      active = false;
    };
  }, [load, loadOnMount]);

  const markRead = useCallback(
    async (notificationId) => {
      setSaving(true);
      setError(null);
      try {
        const updatedNotification = await withSession((token) =>
          markNotificationReadWithApi(token, notificationId),
        );
        setNotifications((current) =>
          current.map((notification) =>
            String(notification._id ?? notification.id) ===
            String(notificationId)
              ? updatedNotification
              : notification,
          ),
        );
        return updatedNotification;
      } catch (mutationError) {
        setError(
          mutationError instanceof Error
            ? mutationError.message
            : "No se pudo actualizar la notificación.",
        );
        throw mutationError;
      } finally {
        setSaving(false);
      }
    },
    [withSession],
  );

  const markAllRead = useCallback(async () => {
    setSaving(true);
    setError(null);
    try {
      const updatedCount = await withSession((token) =>
        markAllNotificationsReadWithApi(token),
      );
      setNotifications((current) =>
        current.map((notification) => ({ ...notification, isRead: true })),
      );
      return updatedCount;
    } catch (mutationError) {
      setError(
        mutationError instanceof Error
          ? mutationError.message
          : "No se pudieron actualizar las notificaciones.",
      );
      throw mutationError;
    } finally {
      setSaving(false);
    }
  }, [withSession]);

  const registerPushToken = useCallback(
    (pushToken, platform, projectId) =>
      withSession((token) =>
        registerPushTokenWithApi(token, pushToken, platform, projectId),
      ),
    [withSession],
  );
  const deletePushToken = useCallback(
    (pushToken) =>
      withSession((token) => deletePushTokenWithApi(token, pushToken)),
    [withSession],
  );

  return {
    notifications,
    loading,
    saving,
    error,
    reload: load,
    markRead,
    markAllRead,
    registerPushToken,
    deletePushToken,
  };
}
