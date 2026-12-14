import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";

import Corazon from "../assets/iconos-svg/decorativos/Corazon.svg";
import IconoCheck from "../assets/iconos-svg/formularios/check.svg";
import { Colores, EstilosTexto } from "../constants/tema";
import { useTranslation } from "react-i18next";

export function SystemNotificationIcon({ size = 27 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 28 28">
      <Path
        d="M4 10h4v8H4zM8 9h3v10H8zM11 8h3v12h-3zM14 7h3v14h-3zM17 8h3v3h-3zM17 17h3v3h-3zM20 9h3v2h-3zM20 17h3v2h-3zM10 19h3v5h-3z"
        fill={Colores.marronOscuro}
      />
    </Svg>
  );
}

function AvatarFrame({ Avatar }) {
  return (
    <View style={styles.avatarFrame}>
      <Avatar width={38} height={38} />
    </View>
  );
}

function NewBadge() {
  return <View style={styles.newBadge} />;
}

function NotificationTime({ time, hasLike }) {
  return (
    <View style={styles.timeContainer}>
      {hasLike ? <Corazon width={15} height={15} /> : null}
      <Text style={styles.time}>{time}</Text>
    </View>
  );
}

function FriendshipActions({ notification, onAccept, onReject, t }) {
  return (
    <View style={styles.actions}>
      <Pressable
        accessibilityLabel={t("accessibility.rejectFriendRequest", { name: notification.name })}
        accessibilityRole="button"
        onPress={() => onReject?.(notification)}
        style={styles.actionButton}
      >
        <Svg width={14} height={14} viewBox="0 0 14 14">
          <Path
            d="m3 3 8 8m0-8-8 8"
            fill="none"
            stroke={Colores.marronOscuro}
            strokeLinecap="square"
            strokeWidth={1.8}
          />
        </Svg>
        <Text style={styles.rejectText}>{t("notifications.reject")}</Text>
      </Pressable>
      <Pressable
        accessibilityLabel={t("accessibility.acceptFriendRequest", { name: notification.name })}
        accessibilityRole="button"
        onPress={() => onAccept?.(notification)}
        style={[styles.actionButton, styles.acceptButton]}
      >
        <IconoCheck width={13} height={13} />
        <Text style={styles.acceptText}>{t("notifications.accept")}</Text>
      </Pressable>
    </View>
  );
}

function NotificationContent({
  notification,
  variant,
  onPress,
  onAccept,
  onReject,
  onMarkViewed,
  onRemoveViewed,
  t,
}) {
  const Avatar = notification.Avatar;
  const isSystemEvent = variant === "system" && !Avatar;
  const isFriendship = variant === "friendship";
  const isLike = variant === "like";

  return (
    <>
      {notification.isNew ? <NewBadge /> : null}
      <View style={styles.notificationRow}>
        {isSystemEvent ? (
          <Pressable
            accessibilityLabel={t("accessibility.openNotification", { description: notification.description })}
            accessibilityRole="button"
            className="active:opacity-[0.85]"
            onPress={() => onPress?.(notification)}
            style={styles.eventContent}
          >
            <View style={styles.eventIcon}>
              <SystemNotificationIcon />
            </View>
            <View style={styles.notificationInfo}>
              <Text style={styles.name}>{notification.name}</Text>
              <Text style={styles.description} numberOfLines={1}>
                {notification.description}
              </Text>
            </View>
            <NotificationTime time={notification.time} />
          </Pressable>
        ) : (
          <>
            {Avatar ? <AvatarFrame Avatar={Avatar} /> : null}
            <View style={styles.notificationInfo}>
              <Text style={styles.name}>{notification.name}</Text>
              <Text style={styles.description} numberOfLines={1}>
                {notification.description}
              </Text>
            </View>
            <NotificationTime
              time={notification.time}
              hasLike={isLike && notification.hasLike}
            />
          </>
        )}
        {notification.isNew ? (
          <Pressable
            accessibilityLabel={t("accessibility.markNotificationViewed", { name: notification.name })}
            accessibilityRole="button"
            onPress={() => onMarkViewed?.(notification)}
            style={styles.viewedButton}
          >
            <IconoCheck width={14} height={14} />
          </Pressable>
        ) : onRemoveViewed ? (
          <Pressable
            accessibilityLabel={t("accessibility.removeNotificationViewed", { name: notification.name })}
            accessibilityRole="button"
            className="active:opacity-[0.85]"
            onPress={() => onRemoveViewed(notification)}
            style={styles.removeViewedButton}
          >
            <Svg width={14} height={14} viewBox="0 0 14 14">
              <Path
                d="m3 3 8 8m0-8-8 8"
                fill="none"
                stroke={Colores.marronOscuro}
                strokeLinecap="square"
                strokeWidth={1.8}
              />
            </Svg>
          </Pressable>
        ) : null}
      </View>
      {isFriendship ? (
        <FriendshipActions
          notification={notification}
          onAccept={onAccept}
          onReject={onReject}
        t={t}
        />
      ) : null}
    </>
  );
}

export default function NotificationCard({
  notification,
  variant,
  onPress,
  onAccept,
  onReject,
  onMarkViewed,
  onRemoveViewed,
}) {
  const { t } = useTranslation("common");
  const isFriendship = variant === "friendship";
  const isEvent = variant === "system" && !notification.Avatar;
  const cardStyle = [
    styles.card,
    isFriendship
      ? styles.friendshipCard
      : isEvent
        ? styles.eventCard
        : styles.notificationCard,
  ];

  return (
    <View style={cardStyle}>
      <NotificationContent
        notification={notification}
        variant={variant}
        onPress={onPress}
        onAccept={onAccept}
        onReject={onReject}
        t={t}
        onMarkViewed={onMarkViewed}
        onRemoveViewed={onRemoveViewed}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    position: "relative",
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 13,
    paddingHorizontal: 10,
    paddingVertical: 9,
    borderWidth: 2,
    borderColor: Colores.marronOscuro,
    borderRadius: 5,
  },
  friendshipCard: {
    minHeight: 123,
    flexDirection: "column",
    alignItems: "stretch",
    paddingHorizontal: 11,
    paddingVertical: 10,
    backgroundColor: Colores.superficie,
  },
  notificationCard: {
    minHeight: 66,
    backgroundColor: Colores.superficie,
  },
  eventCard: {
    minHeight: 69,
    backgroundColor: "#F7D98E",
  },
  notificationRow: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
  },
  eventContent: {
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
  },
  avatarFrame: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
    borderWidth: 2,
    borderColor: Colores.marronOscuro,
    backgroundColor: Colores.crema,
  },
  notificationInfo: {
    flex: 1,
    minWidth: 0,
  },
  name: {
    ...EstilosTexto.cardTitulo,
    color: Colores.marronOscuro,
    marginBottom: 2,
    textTransform: "uppercase",
  },
  description: {
    ...EstilosTexto.meta,
    color: Colores.marronTexto,
  },
  timeContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 5,
    marginLeft: 8,
  },
  time: {
    ...EstilosTexto.cardTitulo,
    color: Colores.marronOscuro,
    textAlign: "right",
  },
  newBadge: {
    position: "absolute",
    zIndex: 1,
    top: -7,
    right: -2,
    width: 12,
    height: 12,
    borderWidth: 2,
    borderColor: Colores.marronOscuro,
    backgroundColor: Colores.aviso,
  },
  actions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 10,
  },
  actionButton: {
    flex: 1,
    minHeight: 39,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    borderWidth: 2,
    borderColor: Colores.marronOscuro,
    borderRadius: 5,
    backgroundColor: Colores.crema,
  },
  acceptButton: {
    backgroundColor: Colores.verde,
  },
  rejectText: {
    ...EstilosTexto.boton,
    color: Colores.marronOscuro,
    fontSize: 11,
  },
  acceptText: {
    ...EstilosTexto.boton,
    color: Colores.marronOscuro,
    fontSize: 11,
  },
  eventIcon: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
    borderWidth: 2,
    borderColor: Colores.marronOscuro,
    borderRadius: 4,
    backgroundColor: Colores.dorado,
  },
  viewedButton: {
    width: 26,
    height: 26,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 7,
    borderWidth: 1,
    borderColor: Colores.verdeOscuro,
    borderRadius: 4,
    backgroundColor: Colores.crema,
  },
  removeViewedButton: {
    width: 26,
    height: 26,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 7,
    borderWidth: 1,
    borderColor: Colores.aviso,
    borderRadius: 4,
    backgroundColor: Colores.crema,
  },
});
