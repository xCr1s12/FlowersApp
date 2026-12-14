import React, { useEffect, useMemo, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";

import DivisorDecorativo from "../../assets/iconos-svg/decorativos/divisor-decorativo.svg";
import Aviso from "../../components/Aviso";
import NotificationCard from "../../components/NotificationCard";
import BackButton from "../../components/navigation/BackButton";
import FondoDestellos from "../../components/FondoDestellos";
import { Colores, EstilosTexto } from "../../constants/tema";
import useNotifications from "../../hooks/useNotifications";
import useNotificationPermissions from "../../hooks/useNotificationPermissions";
import useFriendships from "../../hooks/useFriendships";
import {
  getHiddenNotificationIds,
  hideNotificationFromView,
} from "../../data/hiddenNotificationsStorage";

function formatTime(createdAt, t, i18n) {
  if (!createdAt) return "";
  const timestamp = new Date(createdAt).getTime();
  if (!Number.isFinite(timestamp)) return "";
  const minutes = Math.max(0, Math.floor((Date.now() - timestamp) / 60000));
  if (minutes < 1) return t("notifications.relativeNow");
  if (minutes < 60) return t("notifications.relativeMinutes", { minutes });
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return t("notifications.relativeHours", { hours });
  const locale = i18n.language === "it" ? "it-IT" : i18n.language === "en" ? "en-US" : "es-CL";
  return new Date(createdAt).toLocaleDateString(locale);
}

export default function NotificationScreen() {
  const { t, i18n } = useTranslation("comunidad");
  const router = useRouter();
  const { error: permissionError } = useNotificationPermissions();
  const {
    notifications: apiNotifications,
    loading,
    error,
    reload,
    markRead,
  } = useNotifications();
  const {
    acceptRequest,
    rejectRequest,
    error: friendshipError,
  } = useFriendships(undefined, { loadOnMount: false });
  const [solicitudPorAceptar, setSolicitudPorAceptar] = useState(null);
  const [hiddenNotificationIds, setHiddenNotificationIds] = useState([]);
  const [hiddenNotificationsLoaded, setHiddenNotificationsLoaded] =
    useState(false);
  const [hiddenNotificationsError, setHiddenNotificationsError] =
    useState(null);
  useEffect(() => {
    let active = true;
    getHiddenNotificationIds()
      .then((ids) => {
        if (active) setHiddenNotificationIds(ids);
      })
      .catch((storageError) => {
        if (active) {
          setHiddenNotificationsError(
            storageError instanceof Error
              ? storageError.message
              : t("notifications.hiddenNotificationsLoadError"),
          );
        }
      })
      .finally(() => {
        if (active) setHiddenNotificationsLoaded(true);
      });

    return () => {
      active = false;
    };
  }, [t]);
  const notifications = useMemo(
    () =>
      apiNotifications.map((notification) => {
        const type = notification.type;
        const variant =
          type === "friend_request"
            ? "friendship"
            : type === "new_like"
              ? "like"
              : "system";
        return {
          ...notification,
          id: String(notification._id ?? notification.id),
          source: notification,
          variant,
          section: notification.isRead ? "viewed" : "new",
          name: notification.title,
          description: notification.body,
          detail: notification.metadata?.detail ?? notification.body,
          time: formatTime(notification.createdAt, t, i18n),
          hasLike: type === "new_like",
          isNew: !notification.isRead,
        };
      }),
    [apiNotifications, i18n, t],
  );

  const confirmarSolicitud = async () => {
    if (!solicitudPorAceptar) return;
    const friendshipId =
      solicitudPorAceptar.source?.metadata?.friendshipId;
    try {
      if (!friendshipId) {
        throw new Error(t("notifications.missingFriendshipIdError"));
      }
      await acceptRequest(friendshipId);
      setSolicitudPorAceptar(null);
      await reload();
    } catch {
      setSolicitudPorAceptar(null);
    }
  };

  const removeNotification = async (notification) => {
    try {
      const friendshipId = notification.source?.metadata?.friendshipId;
      if (!friendshipId) {
        throw new Error(t("notifications.missingFriendshipIdError"));
      }
      await rejectRequest(friendshipId);
      await reload();
    } catch {
      return;
    }
  };

  const markNotificationViewed = (notification) => {
    void markRead(notification.id).catch(() => {});
  };

  const hideViewedNotification = async (notification) => {
    try {
      const ids = await hideNotificationFromView(notification.id);
      setHiddenNotificationIds(ids);
      setHiddenNotificationsError(null);
    } catch (storageError) {
      setHiddenNotificationsError(
        storageError instanceof Error
          ? storageError.message
          : t("notifications.hideNotificationError"),
      );
    }
  };

  const openSystemNotification = (notification) => {
    router.push({
      pathname: "/notificacion-sistema",
      params: {
        name: notification.name,
        description: notification.description,
        detail: notification.detail,
        time: notification.time,
      },
    });
  };

  const renderNotification = (notification) => (
    <NotificationCard
      key={notification.id}
      notification={notification}
      variant={notification.variant}
      onAccept={setSolicitudPorAceptar}
      onReject={removeNotification}
      onMarkViewed={markNotificationViewed}
      onRemoveViewed={hideViewedNotification}
      onPress={notification.source?.type === "system_announcement"
        ? openSystemNotification
        : undefined}
    />
  );

  const visibleNotifications = notifications.filter(
    (notification) => !hiddenNotificationIds.includes(notification.id),
  );
  const newNotifications = visibleNotifications.filter(
    (notification) => notification.section === "new",
  );
  const viewedNotifications = visibleNotifications.filter(
    (notification) => notification.section === "viewed",
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <StatusBar style="light" />
      <View style={styles.screen}>
        <FondoDestellos />
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <BackButton
            accessibilityLabel={t("notifications.backAccessibility")}
            label={t("notifications.backLabel")}
            onPress={() => router.replace("/(tabs)/comunidad")}
          />

          <View style={styles.pageHeader}>
            <Text style={styles.heading}>{t("notifications.pageTitle")}</Text>
            <DivisorDecorativo
              width={256}
              height={15}
              style={styles.divider}
            />
          </View>

          <Text style={styles.sectionTitle}>{t("notifications.newHeading")}</Text>
          {newNotifications.map(renderNotification)}
          {!loading &&
          visibleNotifications.length > 0 &&
          newNotifications.length === 0 ? (
            <Text style={styles.emptyState}>{t("notifications.noNewNotifications")}</Text>
          ) : null}

          <Text style={[styles.sectionTitle, styles.viewedHeading]}>
            {t("notifications.viewedHeading")}
          </Text>
          {viewedNotifications.map(renderNotification)}
          {loading ? (
            <Text style={styles.emptyState}>{t("notifications.loadingNotifications")}</Text>
          ) : null}
          {error ? (
            <Text accessibilityLiveRegion="polite" style={styles.emptyState}>
              {error}
            </Text>
          ) : null}
          {permissionError ? (
            <Text accessibilityLiveRegion="polite" style={styles.emptyState}>
              {permissionError}
            </Text>
          ) : null}
          {hiddenNotificationsError ? (
            <Text accessibilityLiveRegion="polite" style={styles.emptyState}>
              {hiddenNotificationsError}
            </Text>
          ) : null}
          {friendshipError ? (
            <Text accessibilityLiveRegion="polite" style={styles.emptyState}>
              {friendshipError}
            </Text>
          ) : null}
          {!loading &&
          hiddenNotificationsLoaded &&
          visibleNotifications.length === 0 &&
          !error ? (
            <Text style={styles.emptyState}>
              {notifications.length > 0
                ? t("notifications.visibleNotificationsEmpty")
                 : t("notifications.notificationsEmpty")}
            </Text>
          ) : null}
        </ScrollView>
        {solicitudPorAceptar ? (
          <View style={styles.noticeContainer}>
            <View style={styles.noticeCard}>
              <Aviso
                titulo={t("notifications.confirmRequestTitle")}
                cuerpo={t("notifications.confirmRequestBody", { nombre: solicitudPorAceptar.name })}
                persist
                botones={[
                  {
                    label: t("notifications.cancelLabel"),
                    onPress: () => setSolicitudPorAceptar(null),
                    variant: "neutral",
                  },
                  {
                    label: t("notifications.acceptLabel"),
                    onPress: confirmarSolicitud,
                  },
                ]}
              />
            </View>
          </View>
        ) : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colores.marronOscuro,
  },
  screen: {
    flex: 1,
    backgroundColor: Colores.fondo,
  },
  content: {
    paddingHorizontal: 32,
    paddingTop: 12,
    paddingBottom: 28,
  },
  pageHeader: {
    alignItems: "center",
    marginTop: 10,
  },
  heading: {
    ...EstilosTexto.tituloPantalla,
    color: Colores.marronOscuro,
    textAlign: "center",
    letterSpacing: 0.4,
  },
  divider: {
    alignSelf: "center",
    marginTop: 6,
    marginBottom: 12,
  },
  sectionTitle: {
    ...EstilosTexto.cardTitulo,
    color: Colores.marronOscuro,
    marginBottom: 11,
  },
  emptyState: {
    ...EstilosTexto.cuerpo,
    color: Colores.marronTexto,
    paddingVertical: 12,
    textAlign: "center",
  },
  viewedHeading: {
    marginTop: 1,
  },
  noticeContainer: {
    position: "absolute",
    top: 16,
    left: 24,
    right: 24,
    zIndex: 11,
    alignItems: "center",
  },
  noticeCard: {
    width: "100%",
    maxWidth: 340,
  },
});
