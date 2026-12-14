import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Colores, EstilosTexto } from "../constants/tema";
import { useTranslation } from "react-i18next";

export default function MessageCard({ conversation, onPress }) {
  const { t } = useTranslation("common");
  const Avatar = conversation.Avatar;

  return (
    <Pressable
      accessibilityLabel={t("accessibility.openConversation", { name: conversation.name })}
      accessibilityRole="button"
      className="active:opacity-[0.85]"
      onPress={onPress}
      style={styles.card}
    >
      <View style={styles.avatarFrame}>
        <Avatar width={38} height={38} />
      </View>
      <View style={styles.conversationInfo}>
        <Text style={styles.name}>{conversation.name}</Text>
        <Text style={styles.preview} numberOfLines={1}>
          {conversation.preview}
        </Text>
      </View>
      <View style={styles.trailingInfo}>
        <Text style={styles.time}>{conversation.time}</Text>
        {conversation.unreadCount ? (
          <View style={styles.unreadBadge}>
            <Text style={styles.unreadCount}>{conversation.unreadCount}</Text>
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 54,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
    paddingHorizontal: 7,
    paddingVertical: 5,
    borderWidth: 2,
    borderColor: Colores.marronOscuro,
    borderRadius: 5,
    backgroundColor: Colores.superficie,
  },
  avatarFrame: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
    borderWidth: 2,
    borderColor: Colores.marronOscuro,
    backgroundColor: Colores.crema,
  },
  conversationInfo: {
    flex: 1,
    minWidth: 0,
  },
  name: {
    ...EstilosTexto.cardTitulo,
    color: Colores.marronOscuro,
    marginBottom: 1,
  },
  preview: {
    ...EstilosTexto.meta,
    color: Colores.marronTexto,
    fontSize: 9,
  },
  trailingInfo: {
    minWidth: 23,
    alignItems: "flex-end",
    justifyContent: "center",
    gap: 3,
    marginLeft: 5,
  },
  time: {
    ...EstilosTexto.cardTitulo,
    color: Colores.marronOscuro,
    fontSize: 9,
  },
  unreadBadge: {
    minWidth: 15,
    height: 15,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 2,
    borderWidth: 1,
    borderColor: Colores.marronOscuro,
    borderRadius: 2,
    backgroundColor: Colores.aviso,
  },
  unreadCount: {
    ...EstilosTexto.meta,
    color: Colores.superficie,
    fontSize: 8,
    lineHeight: 10,
  },
});
