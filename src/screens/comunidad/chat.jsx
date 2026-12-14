import React, { useMemo, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import Svg, { Path } from "react-native-svg";

import Avatar1 from "../../assets/iconos-svg/sprites/avatar-1.svg";
import Avatar2 from "../../assets/iconos-svg/sprites/avatar-2.svg";
import Avatar3 from "../../assets/iconos-svg/sprites/avatar-3.svg";
import Avatar5 from "../../assets/iconos-svg/sprites/avatar-5.svg";
import DivisorDecorativo from "../../assets/iconos-svg/decorativos/divisor-decorativo.svg";
import FondoDestellos from "../../components/FondoDestellos";
import { Colores, EstilosTexto } from "../../constants/tema";
import useConversations from "../../hooks/useConversations";
import useSessionUser from "../../hooks/useSessionUser";

const avatars = [Avatar1, Avatar2, Avatar3, Avatar5];

function SquareButton({ label, onPress, children, style }) {
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      className="active:opacity-[0.8]"
      onPress={onPress}
      style={[styles.squareButton, style]}
    >
      {children}
    </Pressable>
  );
}

function MessageBubble({ message }) {
  return (
    <View
      style={[
        styles.messageBubble,
        message.sent ? styles.sentBubble : styles.receivedBubble,
      ]}
    >
      <Text
        style={[
          styles.messageText,
          message.sent ? styles.sentText : styles.receivedText,
        ]}
      >
        {message.text}
      </Text>
      <Text
        style={[
          styles.messageTime,
          message.sent ? styles.sentTime : styles.receivedTime,
        ]}
      >
        {message.time}
      </Text>
    </View>
  );
}

export default function ChatScreen() {
  const { t, i18n } = useTranslation("comunidad");
  const params = useLocalSearchParams();
  const id = typeof params.id === "string" ? params.id : "";
  const name = typeof params.name === "string" ? params.name : t("chat.fallbackConversationName");
  const avatarId = Number(
    typeof params.avatarId === "string" ? params.avatarId : 1,
  );
  const conversation = {
    name,
    Avatar: avatars[avatarId - 1] ?? Avatar1,
  };
  return (
    <ChatConversation
      key={id}
      conversation={conversation}
      conversationId={id}
      avatarId={avatarId}
      createdAt={typeof params.createdAt === "string" ? params.createdAt : ""}
      t={t}
      i18n={i18n}
    />
  );
}

function ChatConversation({ conversation, conversationId, avatarId, createdAt, t, i18n }) {
  const router = useRouter();
  const Avatar = conversation.Avatar;
  const { user } = useSessionUser();
  const {
    messages: apiMessages,
    loading,
    sending,
    error,
    sendMessage: sendMessageWithApi,
  } = useConversations(conversationId);
  const [draft, setDraft] = useState("");
  const ownUserId = user?.id ?? user?._id;
  const messages = useMemo(
    () =>
      apiMessages.map((message) => ({
        id: String(message._id ?? message.id),
        text: message.text,
        time: message.sentAt
          ? new Date(message.sentAt).toLocaleTimeString(i18n.language === "it" ? "it-IT" : i18n.language === "en" ? "en-US" : "es-CL", {
              hour: "2-digit",
              minute: "2-digit",
            })
          : "",
        sent: String(message.senderId) === String(ownUserId),
      })),
    [apiMessages, ownUserId, i18n.language],
  );

  const sendMessage = async () => {
    const text = draft.trim();
    if (!text || sending) return;
    try {
      await sendMessageWithApi(text);
      setDraft("");
    } catch {
      return;
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <StatusBar style="light" backgroundColor={Colores.marronOscuro} />
      <View style={styles.screen}>
        <FondoDestellos />
        <View style={styles.header}>
          <SquareButton
            label={t("chat.backToMessagesAccessibility")}
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <Text style={styles.backArrow}>‹</Text>
          </SquareButton>
          <View style={styles.avatarFrame}>
            <Avatar width={34} height={34} />
          </View>
          <View style={styles.contactInfo}>
            <Text style={styles.contactName}>{conversation.name}</Text>
          </View>
          <SquareButton
            label={t("chat.moreOptionsAccessibility")}
            onPress={() =>
              router.push({
                pathname: "/comunidad/chat-settings",
                params: {
                  id: conversationId,
                  name: conversation.name,
                  avatarId: String(avatarId),
                  createdAt,
                },
              })
            }
            style={styles.menuButton}
          >
            <View style={styles.menuDots}>
              <View style={styles.menuDot} />
              <View style={styles.menuDot} />
              <View style={styles.menuDot} />
            </View>
          </SquareButton>
        </View>

        <View style={styles.divider}>
          <DivisorDecorativo width={214} height={13} />
        </View>

        {createdAt ? (
          <Text style={styles.dayLabel}>
            {new Date(createdAt).toLocaleDateString(i18n.language === "it" ? "it-IT" : i18n.language === "en" ? "en-US" : "es-CL")}
          </Text>
        ) : null}

        <ScrollView
          contentContainerStyle={styles.messageList}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {loading ? (
            <Text style={styles.messageStatus}>{t("chat.loadingMessages")}</Text>
          ) : null}
          {!loading && messages.map((message) => (
            <MessageBubble key={message.id} message={message} />
          ))}
          {error ? (
            <Text accessibilityLiveRegion="polite" style={styles.messageStatus}>
              {error}
            </Text>
          ) : null}
        </ScrollView>

        <View style={styles.composer}>
          <SquareButton label={t("chat.attachAccessibility")} style={styles.attachButton}>
            <Text style={styles.plusSign}>+</Text>
          </SquareButton>
          <TextInput
            accessibilityLabel={t("chat.messageInputAccessibility")}
            onChangeText={setDraft}
            onSubmitEditing={() => void sendMessage()}
            placeholder={t("chat.messageInputPlaceholder")}
            placeholderTextColor={Colores.placeholder}
            returnKeyType="send"
            style={styles.messageInput}
            value={draft}
          />
          <Pressable
            accessibilityLabel={t("chat.sendMessageAccessibility")}
            accessibilityRole="button"
            accessibilityState={{
              disabled: draft.trim().length === 0 || sending,
            }}
            className="active:opacity-[0.8]"
            disabled={draft.trim().length === 0 || sending}
            onPress={() => void sendMessage()}
            style={styles.sendButton}
          >
            <Svg width={21} height={21} viewBox="0 0 24 24">
              <Path
                d="M5 2 22 12 5 22v-8l9-2-9-2V2Z"
                fill={Colores.crema}
              />
            </Svg>
          </Pressable>
        </View>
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
    paddingHorizontal: 26,
  },
  header: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 12,
  },
  squareButton: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: Colores.marronOscuro,
    borderRadius: 4,
    backgroundColor: Colores.crema,
  },
  backButton: {
    marginRight: 2,
  },
  backArrow: {
    color: Colores.marronOscuro,
    fontFamily: EstilosTexto.tituloPantalla.fontFamily,
    fontSize: 25,
    lineHeight: 28,
    marginTop: -2,
  },
  avatarFrame: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: Colores.marronOscuro,
    backgroundColor: Colores.crema,
  },
  contactInfo: {
    flex: 1,
    minWidth: 0,
    justifyContent: "center",
    marginLeft: 2,
  },
  contactName: {
    ...EstilosTexto.cardTitulo,
    color: Colores.marronOscuro,
    fontSize: 13,
  },
  menuButton: {
    marginLeft: "auto",
  },
  menuDots: {
    flexDirection: "row",
    gap: 3,
  },
  menuDot: {
    width: 4,
    height: 4,
    backgroundColor: Colores.marronOscuro,
  },
  divider: {
    alignItems: "center",
    marginTop: 1,
  },
  dayLabel: {
    ...EstilosTexto.meta,
    color: Colores.marronTexto,
    fontSize: 9,
    textAlign: "center",
    marginTop: 9,
    marginBottom: 9,
  },
  messageStatus: {
    ...EstilosTexto.meta,
    color: Colores.marronTexto,
    alignSelf: "center",
    paddingVertical: 10,
    textAlign: "center",
  },
  messageList: {
    flexGrow: 1,
    alignItems: "flex-start",
    gap: 10,
    paddingBottom: 12,
  },
  messageBubble: {
    maxWidth: "60%",
    minWidth: 102,
    paddingHorizontal: 10,
    paddingTop: 8,
    paddingBottom: 6,
    borderWidth: 2,
    borderRadius: 5,
  },
  receivedBubble: {
    alignSelf: "flex-start",
    borderColor: Colores.marronOscuro,
    backgroundColor: Colores.crema,
  },
  sentBubble: {
    alignSelf: "flex-end",
    borderColor: Colores.verdeOscuro,
    backgroundColor: Colores.verdeOscuro,
  },
  messageText: {
    ...EstilosTexto.cuerpo,
    fontSize: 11,
    lineHeight: 15,
  },
  receivedText: {
    color: Colores.marronOscuro,
  },
  sentText: {
    color: Colores.crema,
  },
  messageTime: {
    ...EstilosTexto.meta,
    alignSelf: "flex-end",
    fontSize: 8,
    lineHeight: 10,
    marginTop: 2,
  },
  receivedTime: {
    color: Colores.marronTexto,
  },
  sentTime: {
    color: Colores.crema,
  },
  typingBubble: {
    height: 35,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingHorizontal: 10,
    borderWidth: 2,
    borderColor: Colores.marronOscuro,
    borderRadius: 5,
    backgroundColor: Colores.crema,
  },
  typingDot: {
    width: 5,
    height: 5,
    backgroundColor: Colores.marronTexto,
  },
  composer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingTop: 8,
    paddingBottom: 18,
  },
  attachButton: {
    width: 39,
    height: 39,
    flexShrink: 0,
  },
  plusSign: {
    color: Colores.marronOscuro,
    fontFamily: EstilosTexto.cuerpo.fontFamily,
    fontSize: 29,
    lineHeight: 32,
    marginTop: -2,
  },
  messageInput: {
    flex: 1,
    minWidth: 0,
    height: 39,
    paddingHorizontal: 10,
    paddingVertical: 0,
    borderWidth: 2,
    borderColor: Colores.marronOscuro,
    borderRadius: 5,
    backgroundColor: Colores.superficie,
    ...EstilosTexto.cuerpo,
    color: Colores.marronOscuro,
    fontSize: 11,
  },
  sendButton: {
    width: 39,
    height: 39,
    flexShrink: 0,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: Colores.marronOscuro,
    borderRadius: 5,
    backgroundColor: Colores.verdeOscuro,
  },
});
