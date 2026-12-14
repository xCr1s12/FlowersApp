import React, { useCallback, useMemo, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import Svg, { Path } from "react-native-svg";

import MessageCard from "../../components/MessageCard";
import Avatar1 from "../../assets/iconos-svg/sprites/avatar-1.svg";
import Avatar2 from "../../assets/iconos-svg/sprites/avatar-2.svg";
import Avatar3 from "../../assets/iconos-svg/sprites/avatar-3.svg";
import Avatar5 from "../../assets/iconos-svg/sprites/avatar-5.svg";
import DivisorDecorativo from "../../assets/iconos-svg/decorativos/divisor-decorativo.svg";
import BackButton from "../../components/navigation/BackButton";
import FondoDestellos from "../../components/FondoDestellos";
import { Colores, EstilosTexto } from "../../constants/tema";
import useFriendships from "../../hooks/useFriendships";
import useConversations from "../../hooks/useConversations";
import useSessionUser from "../../hooks/useSessionUser";

const avatars = [Avatar1, Avatar2, Avatar3, Avatar5];

function formatTime(value, i18n) {
  if (!value) return "";
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "";
  const locale = i18n.language === "it" ? "it-IT" : i18n.language === "en" ? "en-US" : "es-CL";
  return date.toLocaleTimeString(locale, {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function MessagesScreen() {
  const { t, i18n } = useTranslation("comunidad");
  const router = useRouter();
  const [search, setSearch] = useState("");
  const { user } = useSessionUser();
  const {
    friends,
    loading: friendsLoading,
    error: friendsError,
  } = useFriendships(undefined, {
    loadCount: false,
    loadPendingRequests: false,
  });
  const {
    conversations,
    loading,
    loadingMore,
    hasMore,
    error,
    refresh,
    loadMoreConversations,
    createConversation,
  } = useConversations(undefined, { loadOnMount: false });
  const ultimaCargaRef = React.useRef(0);
  useFocusEffect(
    useCallback(() => {
      const task = requestIdleCallback(() => {
        const ahora = Date.now();
        if (
          ultimaCargaRef.current !== 0 &&
          ahora - ultimaCargaRef.current < 30_000
        ) {
          return;
        }

        void refresh()
          .then(() => {
            ultimaCargaRef.current = Date.now();
          })
          .catch(() => {});
      });

      return () => cancelIdleCallback(task);
    }, [refresh]),
  );
  const userId = String(user?.id ?? user?._id ?? "");
  const friendById = useMemo(
    () =>
      new Map(friends.map((friend) => [String(friend.userId), friend])),
    [friends],
  );
  const conversationCards = useMemo(
    () =>
      conversations
        .filter((conversation) => conversation.lastMessage?.text)
        .map((conversation) => {
          const participantIds = Array.isArray(conversation.participantIds)
            ? conversation.participantIds.map(String)
            : [];
          const participantId =
            participantIds.find((participant) => participant !== userId) ?? "";
          const friend = friendById.get(participantId);
          const avatarId = friend?.avatarId ?? 1;
          const lastMessage = conversation.lastMessage;
          const preview = `${String(lastMessage.senderId) === userId ? t("messages.previewCurrentUserPrefix") : ""}${lastMessage.text}`;
          return {
            id: String(conversation._id ?? conversation.id),
            conversationId: String(conversation._id ?? conversation.id),
            participantId,
            name: friend?.username?.toUpperCase() ?? t("messages.fallbackConversationName"),
            preview,
            time: formatTime(lastMessage.sentAt ?? conversation.updatedAt, i18n),
            Avatar: avatars[avatarId - 1] ?? Avatar1,
            avatarId,
            unreadCount: conversation.unreadCount,
            createdAt: lastMessage.sentAt ?? conversation.createdAt ?? "",
          };
        }),
    [conversations, friendById, userId, i18n, t],
  );
  const friendCards = useMemo(() => {
    const activeParticipantIds = new Set(
      conversationCards.map((conversation) => conversation.participantId),
    );
    return friends
      .filter((friend) => !activeParticipantIds.has(String(friend.userId)))
      .map((friend) => ({
        id: String(friend.userId),
        participantId: String(friend.userId),
        name: friend.username?.toUpperCase() ?? "",
        preview: t("messages.startConversation"),
        time: "",
        Avatar: avatars[(friend.avatarId ?? 1) - 1] ?? Avatar1,
        avatarId: friend.avatarId ?? 1,
      }));
  }, [conversationCards, friends, t]);
  const filteredConversations = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return conversationCards.filter(
      ({ name, preview }) =>
        name.toLocaleLowerCase().includes(query) ||
        preview.toLocaleLowerCase().includes(query),
    );
  }, [conversationCards, search]);
  const filteredFriends = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return friendCards.filter(({ name }) => name.toLocaleLowerCase().includes(query));
  }, [friendCards, search]);

  const abrirConversacion = (conversation) => {
    router.push({
      pathname: "/comunidad/[id]",
      params: {
        id: conversation.conversationId,
        name: conversation.name,
        avatarId: String(conversation.avatarId),
        createdAt: conversation.createdAt,
      },
    });
  };

  const iniciarConversacion = async (contacto) => {
    try {
      const conversation = await createConversation(contacto.participantId);
      const conversationId = conversation._id ?? conversation.id;
      if (typeof conversationId !== "string") {
        throw new Error(t("messages.missingConversationIdError"));
      }
      router.push({
        pathname: "/comunidad/[id]",
        params: {
          id: conversationId,
          name: contacto.name,
          avatarId: String(contacto.avatarId),
          createdAt: conversation.lastMessage?.sentAt ?? conversation.createdAt ?? "",
        },
      });
    } catch (openError) {
      Alert.alert(
        t("messages.openConversationErrorTitle"),
        openError instanceof Error
          ? openError.message
          : t("chatSettings.retryMessage"),
      );
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <StatusBar style="light" />
      <View style={styles.screen}>
        <FondoDestellos />
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <BackButton
            accessibilityLabel={t("notifications.backAccessibility")}
            label={t("notifications.backLabel")}
            onPress={() => router.replace("/(tabs)/comunidad")}
          />

          <View style={styles.pageHeader}>
            <Text style={styles.heading}>{t("messages.pageTitle")}</Text>
            <DivisorDecorativo
              width={256}
              height={15}
              style={styles.divider}
            />
          </View>

          <View style={styles.searchBar}>
            <Svg
              width={19}
              height={19}
              viewBox="0 0 24 24"
              style={styles.searchIcon}
            >
              <Path
                d="m20 20-5-5m2-5a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z"
                fill="none"
                stroke={Colores.marronOscuro}
                strokeLinecap="square"
                strokeWidth={2.5}
              />
            </Svg>
            <TextInput
              accessibilityLabel={t("messages.searchAccessibility")}
              autoCapitalize="none"
              autoCorrect={false}
              onChangeText={setSearch}
              placeholder={t("messages.searchPlaceholder")}
              placeholderTextColor={Colores.placeholder}
              returnKeyType="search"
              style={styles.searchInput}
              value={search}
            />
            {search.length > 0 ? (
              <Pressable
                accessibilityLabel={t("messages.clearSearchAccessibility")}
                accessibilityRole="button"
                onPress={() => setSearch("")}
                style={styles.clearButton}
              >
                <Text style={styles.clearButtonText}>×</Text>
              </Pressable>
            ) : null}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t("messages.conversationsHeading")}</Text>
            {filteredConversations.map((conversation) => (
              <MessageCard
                key={conversation.id}
                conversation={conversation}
                onPress={() => abrirConversacion(conversation)}
              />
            ))}
          </View>

          {loading ? (
            <Text style={styles.emptyState}>{t("messages.loadingConversations")}</Text>
          ) : null}
          {error ? (
            <Text accessibilityLiveRegion="polite" style={styles.emptyState}>
              {error}
            </Text>
          ) : null}
          {!loading && !error && filteredConversations.length === 0 ? (
            <View style={styles.section}>
              <Text style={styles.emptyState}>
                {search
                  ? t("messages.noSearchResults")
                   : t("messages.emptyConversations")}
              </Text>
            </View>
          ) : null}
          {hasMore ? (
            <Pressable
              accessibilityRole="button"
              disabled={loadingMore}
              onPress={() => void loadMoreConversations().catch(() => {})}
              style={styles.loadMoreButton}
            >
              <Text style={styles.loadMoreText}>
                {loadingMore ? t("messages.loadingMore") : t("messages.loadMore")}
              </Text>
            </Pressable>
          ) : null}
          {filteredFriends.length > 0 ? (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t("messages.startConversationHeading")}</Text>
              {filteredFriends.map((contacto) => (
                <MessageCard
                  key={contacto.id}
                  conversation={contacto}
                  onPress={() => void iniciarConversacion(contacto)}
                />
              ))}
            </View>
          ) : null}
          {friendsLoading ? (
            <Text style={styles.emptyState}>{t("messages.loadingFriends")}</Text>
          ) : null}
          {friendsError ? (
            <Text accessibilityLiveRegion="polite" style={styles.emptyState}>
              {friendsError}
            </Text>
          ) : null}
        </ScrollView>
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
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 24,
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
  searchBar: {
    minHeight: 42,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 13,
    paddingHorizontal: 9,
    borderWidth: 2,
    borderColor: Colores.marronOscuro,
    borderRadius: 5,
    backgroundColor: Colores.superficie,
  },
  searchIcon: {
    marginRight: 7,
  },
  searchInput: {
    flex: 1,
    minWidth: 0,
    paddingVertical: 8,
    ...EstilosTexto.cuerpo,
    color: Colores.marronOscuro,
    fontSize: 12,
  },
  clearButton: {
    width: 28,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  clearButtonText: {
    color: Colores.marronTexto,
    fontSize: 22,
    lineHeight: 26,
  },
  section: {
    marginBottom: 2,
  },
  sectionTitle: {
    ...EstilosTexto.cardTitulo,
    color: Colores.marronOscuro,
    marginBottom: 9,
  },
  emptyState: {
    ...EstilosTexto.cuerpo,
    color: Colores.marronTexto,
    paddingVertical: 18,
    textAlign: "center",
  },
  loadMoreButton: {
    alignItems: "center",
    paddingVertical: 12,
  },
  loadMoreText: {
    ...EstilosTexto.cardTitulo,
    color: Colores.marronOscuro,
  },
});