import React, { useCallback, useMemo, useRef, useState } from "react";
import {
  FlatList,
  Pressable,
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

import Avatar1 from "../../assets/iconos-svg/sprites/avatar-1.svg";
import Avatar2 from "../../assets/iconos-svg/sprites/avatar-2.svg";
import Avatar3 from "../../assets/iconos-svg/sprites/avatar-3.svg";
import Avatar4 from "../../assets/iconos-svg/sprites/avatar-4.svg";
import Avatar5 from "../../assets/iconos-svg/sprites/avatar-5.svg";
import Avatar6 from "../../assets/iconos-svg/sprites/avatar-6.svg";
import DivisorDecorativo from "../../assets/iconos-svg/decorativos/divisor-decorativo.svg";
import BotonCampana from "../../assets/iconos-svg/boton-campana.svg";
import BotonMensajes from "../../assets/iconos-svg/boton-mensajes.svg";
import FondoDestellos from "../../components/FondoDestellos";
import { Colores, EstilosTexto } from "../../constants/tema";
import useBusquedaUsuarios from "../../hooks/useBusquedaUsuarios";
import useCommunityRanking from "../../hooks/useCommunityRanking";
import useConversations from "../../hooks/useConversations";
import useNotifications from "../../hooks/useNotifications";

function TarjetaJardinera({ jardinera, posicion, onPress }) {
  const { t, i18n } = useTranslation("comunidad");
  const Avatar = jardinera.Avatar;

  return (
    <Pressable
      accessibilityLabel={t("community.profileAccessibility", { nombre: jardinera.nombre })}
      accessibilityRole="button"
      className="active:opacity-[0.85]"
      onPress={onPress}
      style={styles.memberCard}
    >
      {posicion ? (
        <View
          style={[
            styles.rankBadge,
            posicion === 1 && styles.rankBadgeFirst,
            posicion === 2 && styles.rankBadgeSecond,
            posicion === 3 && styles.rankBadgeThird,
          ]}
        >
          <Text style={styles.rankNumber}>{posicion}</Text>
        </View>
      ) : null}
      <View style={styles.avatarFrame}>
        <Avatar width={38} height={38} />
      </View>
      <View style={styles.memberInfo}>
        <Text style={styles.memberName} numberOfLines={1}>
          {jardinera.nombre}
        </Text>
        <Text style={styles.memberDescription} numberOfLines={1}>
          {jardinera.descripcion}
        </Text>
      </View>
      {Number.isInteger(jardinera.meGusta) ? (
        <Text
          accessibilityLabel={t("community.likesAccessibility", { meGusta: jardinera.meGusta })}
          style={styles.likesLabel}
        >
          ♥ {jardinera.meGusta.toLocaleString(i18n.language === "it" ? "it-IT" : i18n.language === "en" ? "en-US" : "es-CL")}
        </Text>
      ) : null}
    </Pressable>
  );
}

export default function ComunidadScreen() {
  const { t } = useTranslation("comunidad");
  const router = useRouter();
  const [busqueda, setBusqueda] = useState("");
  const {
    notifications,
    error: notificationsError,
    reload: reloadNotifications,
  } = useNotifications({ loadOnMount: false });
  const {
    conversations,
    error: conversationsError,
    refresh: reloadConversations,
  } = useConversations(undefined, { loadOnMount: false, limit: 100 });
  const ultimaCargaRef = useRef(0);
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

        void Promise.all([reloadNotifications(), reloadConversations()])
          .then(() => {
            ultimaCargaRef.current = Date.now();
          })
          .catch(() => {});
      });

      return () => cancelIdleCallback(task);
    }, [reloadConversations, reloadNotifications]),
  );
  const unreadNotifications = notifications.filter(
    (notification) => !notification.isRead,
  ).length;
  const unreadConversations = useMemo(
    () =>
      conversations.filter(
        (conversation) =>
          Number.isInteger(conversation.unreadCount) &&
          conversation.unreadCount > 0,
      ).length,
    [conversations],
  );
  const { usuario, buscando, error } = useBusquedaUsuarios(busqueda);
  const {
    ranking,
    loading: rankingLoading,
    error: rankingError,
  } = useCommunityRanking();
  const termino = busqueda.trim();
  const avatarPorId = [Avatar1, Avatar2, Avatar3, Avatar4, Avatar5, Avatar6];
  const resultado = usuario
    ? {
        id: usuario.id,
        nombre: usuario.username,
        descripcion: usuario.profileDescription ?? "",
        avatarId: usuario.avatarId,
        amigos: usuario.friendsCount ?? usuario.friendCount ?? usuario.amigos ?? 0,
        Avatar: avatarPorId[(usuario.avatarId ?? 1) - 1] ?? Avatar1,
      }
    : null;
  const rankingResults = ranking.map((entry, index) => ({
    id: entry.userId,
    nombre: entry.username,
    descripcion: "",
    avatarId: 1,
    amigos: 0,
    meGusta: entry.count,
    posicion: index + 1,
    Avatar: Avatar1,
  }));
  const listData = termino ? (resultado ? [resultado] : []) : rankingResults;
  const terminoValido = termino.length >= 3;
  const emptyTitle = !termino
    ? rankingLoading
      ? t("community.loadingRanking")
      : rankingError
        ? t("community.rankingLoadError")
        : t("community.rankingEmpty")
    : !terminoValido
      ? t("community.minimumSearchCharacters")
    : buscando
      ? t("community.searchLoading")
      : error
        ? t("community.searchError")
        : t("community.searchNoResults");
  const emptyText = !termino
    ? rankingError
      ? rankingError
      : t("community.rankingEmptyDescription")
    : !terminoValido
      ? t("community.minimumSearchCharactersDescription")
    : buscando
      ? t("community.searchLoadingDescription")
      : error
        ? error
         : t("community.searchErrorDescription");

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <StatusBar style="light" />
      <View style={styles.screen}>
        <FondoDestellos />
        <View style={styles.pageHeader}>
          <Text style={styles.heading}>{t("community.pageTitle")}</Text>
          <DivisorDecorativo width={196} height={12} />
        </View>

        <View style={styles.searchBar}>
          <Svg
            width={21}
            height={21}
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
            accessibilityLabel={t("community.searchAccessibility")}
            autoCapitalize="none"
            autoCorrect={false}
            onChangeText={setBusqueda}
            maxLength={25}
            placeholder={t("community.searchPlaceholder")}
            placeholderTextColor={Colores.placeholder}
            returnKeyType="search"
            style={styles.searchInput}
            value={busqueda}
          />
          {busqueda.length > 0 ? (
            <Pressable
              accessibilityLabel={t("community.clearSearchAccessibility")}
              accessibilityRole="button"
              onPress={() => setBusqueda("")}
              style={styles.clearButton}
            >
              <Text style={styles.clearButtonText}>×</Text>
            </Pressable>
          ) : null}
        </View>

        <FlatList
          data={listData}
          keyExtractor={(jardinera) => jardinera.id}
          keyboardDismissMode="on-drag"
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyTitle}>{emptyTitle}</Text>
              <Text style={styles.emptyText}>{emptyText}</Text>
            </View>
          }
          ListHeaderComponent={
            <Text style={styles.listHeading}>
              {termino ? t("community.searchResultsHeading") : t("community.rankingHeading")}
            </Text>
          }
          renderItem={({ item }) => (
            <TarjetaJardinera
              jardinera={item}
              posicion={item.posicion}
              onPress={() =>
                router.push({
                  pathname: "/perfil-publico/[id]",
                  params: {
                    id: item.id,
                    nombre: item.nombre,
                    descripcion: item.descripcion,
                    avatarId: String(item.avatarId ?? 1),
                    amigos: String(item.amigos ?? 0),
                    posicion: String(item.posicion ?? ""),
                  },
                })
              }
            />
          )}
          showsVerticalScrollIndicator={false}
        />
      <View pointerEvents="box-none" style={styles.floatingActions}>
  <Pressable
    accessibilityLabel={notificationsError ? t("community.notificationsErrorAccessibility", { error: notificationsError }) : t("community.notificationsUnreadAccessibility", { count: unreadNotifications })}
    accessibilityRole="button"
    className="active:opacity-[0.65]"
    onPress={() => router.push("/notificaciones")}
    style={[styles.floatingButton, styles.notificationsButton]}
  >
    <BotonCampana width={55} height={55} />
    {unreadNotifications > 0 ? (
      <View pointerEvents="none" style={styles.countBadge}>
        <Text style={styles.countBadgeText}>
          {unreadNotifications > 99 ? "99+" : unreadNotifications}
        </Text>
      </View>
    ) : null}
  </Pressable>

  <Pressable
    accessibilityLabel={conversationsError ? t("community.chatErrorAccessibility", { error: conversationsError }) : t("community.chatUnreadAccessibility", { count: unreadConversations })}
    accessibilityRole="button"
    className="active:opacity-[0.65]"
    onPress={() => router.push("/comunidad/messages")}
    style={[styles.floatingButton, styles.chatButton]}
  >
    <BotonMensajes width={55} height={55} />
    {unreadConversations > 0 ? (
      <View pointerEvents="none" style={styles.countBadge}>
        <Text style={styles.countBadgeText}>
          {unreadConversations > 99 ? "99+" : unreadConversations}
        </Text>
      </View>
    ) : null}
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
  },
  floatingActions: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 2,
  },
  floatingButton: {
    position: "absolute",
    width: 50,
    height: 50,
  },
  countBadge: {
    position: "absolute",
    top: -3,
    right: -5,
    minWidth: 18,
    height: 18,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 3,
    borderWidth: 1,
    borderColor: Colores.superficie,
    borderRadius: 2,
    backgroundColor: "#D92525",
  },
  countBadgeText: {
    ...EstilosTexto.meta,
    color: Colores.superficie,
    fontSize: 9,
    lineHeight: 12,
    fontWeight: "700",
  },
  notificationsButton: {
    right: 27,
    bottom: 79,
  },
  chatButton: {
    right: 27,
    bottom: 15,
  },
  floatingButtonPressed: {
    opacity: 0.65,
  },
  pageHeader: {
    alignItems: "center",
    marginTop: 12,
    paddingHorizontal: 16,
  },
  heading: {
    ...EstilosTexto.tituloPantalla,
    color: Colores.marronOscuro,
    letterSpacing: 0.4,
    marginBottom: 8,
  },
  searchBar: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginTop: 14,
    paddingHorizontal: 12,
    borderWidth: 2,
    borderColor: Colores.marronOscuro,
    borderRadius: 6,
    backgroundColor: Colores.superficie,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    minWidth: 0,
    paddingVertical: 10,
    ...EstilosTexto.cuerpo,
    color: Colores.marronOscuro,
  },
  clearButton: {
    width: 30,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  clearButtonText: {
    color: Colores.marronTexto,
    fontSize: 24,
    lineHeight: 28,
  },
  listContent: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingBottom: 96,
  },
  listHeading: {
    ...EstilosTexto.cardTitulo,
    color: Colores.marronOscuro,
    marginTop: 14,
    marginBottom: 10,
  },
  memberCard: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 66,
    marginBottom: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderWidth: 2,
    borderColor: Colores.marronOscuro,
    borderRadius: 6,
    backgroundColor: Colores.superficie,
  },
  rankBadge: {
    width: 30,
    height: 30,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
    borderWidth: 2,
    borderColor: Colores.marronOscuro,
    borderRadius: 5,
    backgroundColor: Colores.crema,
  },
  rankBadgeFirst: {
    backgroundColor: Colores.dorado,
  },
  rankBadgeSecond: {
    backgroundColor: Colores.navInactivo,
  },
  rankBadgeThird: {
    backgroundColor: Colores.terracota,
  },
  rankNumber: {
    ...EstilosTexto.cardTitulo,
    color: Colores.marronOscuro,
  },
  avatarFrame: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
    borderWidth: 2,
    borderColor: Colores.marronOscuro,
    borderRadius: 0,
    backgroundColor: Colores.crema,
  },
  memberInfo: {
    flex: 1,
    minWidth: 0,
  },
  memberName: {
    ...EstilosTexto.cardTitulo,
    color: Colores.marronOscuro,
    marginBottom: 2,
    textTransform: "uppercase",
  },
  memberDescription: {
    ...EstilosTexto.meta,
    color: Colores.marronTexto,
  },
  likesLabel: {
    ...EstilosTexto.cardTitulo,
    color: Colores.aviso,
    marginLeft: 8,
  },
  emptyState: {
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 30,
    borderWidth: 2,
    borderColor: Colores.marronOscuro,
    borderRadius: 6,
    backgroundColor: Colores.superficie,
  },
  emptyTitle: {
    ...EstilosTexto.subtitulo,
    color: Colores.marronOscuro,
    textAlign: "center",
    marginBottom: 5,
  },
  emptyText: {
    ...EstilosTexto.cuerpo,
    color: Colores.marronTexto,
    textAlign: "center",
  },
});
