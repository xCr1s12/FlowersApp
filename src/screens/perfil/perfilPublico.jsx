import React, { useEffect, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";

import Avatar1 from "../../assets/iconos-svg/sprites/avatar-1.svg";
import Avatar2 from "../../assets/iconos-svg/sprites/avatar-2.svg";
import Avatar3 from "../../assets/iconos-svg/sprites/avatar-3.svg";
import Avatar4 from "../../assets/iconos-svg/sprites/avatar-4.svg";
import Avatar5 from "../../assets/iconos-svg/sprites/avatar-5.svg";
import Avatar6 from "../../assets/iconos-svg/sprites/avatar-6.svg";
import ComunidadIcon from "../../assets/iconos-svg/navegacion/comunidad.svg";
import HogarIcon from "../../assets/iconos-svg/navegacion/hogar.svg";
import InventarioIcon from "../../assets/iconos-svg/navegacion/inventario.svg";
import JardinIcon from "../../assets/iconos-svg/navegacion/jardin.svg";
import PerfilIcon from "../../assets/iconos-svg/navegacion/perfil.svg";
import AmigoIcon from "../../assets/iconos-svg/decorativos/Amigo.svg";
import AmigosIcon from "../../assets/iconos-svg/amigos.svg";
import NivelIcon from "../../assets/iconos-svg/decorativos/Nivel.svg";
import RecuerdosIcon from "../../assets/iconos-svg/decorativos/Recuerdos.svg";
import TrofeoIcon from "../../assets/iconos-svg/decorativos/Trofeo.svg";
import DivisorDecorativo from "../../assets/iconos-svg/decorativos/divisor-decorativo.svg";
import Aviso from "../../components/Aviso";
import CorazonMeGustaAnimado from "../../components/CorazonMeGustaAnimado";
import BackButton from "../../components/navigation/BackButton";
import FondoDestellos from "../../components/FondoDestellos";
import { Colores, EstilosTexto } from "../../constants/tema";
import useLikeUsuario from "../../hooks/useLikeUsuario";
import useSessionUser from "../../hooks/useSessionUser";
import useFriendships from "../../hooks/useFriendships";
import useRankingPosition from "../../hooks/useRankingPosition";
import usePublicUserStats from "../../hooks/usePublicUserStats";
import { useTranslation } from "react-i18next";

const avatars = [Avatar1, Avatar2, Avatar3, Avatar4, Avatar5, Avatar6];

const tabs = [
  { labelKey: "inventory", route: "/(tabs)/inventario", Icon: InventarioIcon },
  { labelKey: "garden", route: "/(tabs)/jardin", Icon: JardinIcon },
  { labelKey: "home", route: "/(tabs)", Icon: HogarIcon },
  { labelKey: "community", route: "/(tabs)/comunidad", Icon: ComunidadIcon },
  { labelKey: "profile", route: "/(tabs)/perfil", Icon: PerfilIcon },
];

const getStringParam = (param) => (typeof param === "string" ? param : "");
const normalizeUsername = (username) =>
  typeof username === "string" ? username.trim().toLocaleLowerCase() : "";

function getUserIdFromRelation(relation) {
  if (typeof relation === "string") return relation;
  if (!relation || typeof relation !== "object") return null;

  const id = relation.id ?? relation._id ?? relation.userId;
  return typeof id === "string" ? id : null;
}

function getPendingCounterpartId(request, direction) {
  if (!request || typeof request !== "object") return null;

  const relation =
    direction === "sent"
      ? request.recipient ??
        request.recipientId ??
        request.toUser ??
        request.to
      : request.requester ??
        request.requesterId ??
        request.sender ??
        request.senderId ??
        request.fromUser ??
        request.from;

  return getUserIdFromRelation(relation);
}

function ProfileTabs({ router, t }) {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.tabsContainer}>
      <View style={styles.tabsTopBorder} />
      <View style={styles.tabsHighlight} />
      <View
        style={[
          styles.tabs,
          { paddingBottom: Math.max(insets.bottom, 8) },
        ]}
      >
        {tabs.map(({ labelKey, route, Icon }, index) => {
          const active = index === tabs.length - 1;
          const label = t(`perfilPublico.tabs.${labelKey}`);
          return (
            <Pressable
              key={route}
              accessibilityRole="button"
              accessibilityLabel={label}
              accessibilityState={active ? { selected: true } : {}}
              onPress={() => router.navigate(route)}
              className="active:opacity-[0.85]"
              style={styles.tabWrapper}
            >
              <View style={[styles.tab, active && styles.activeTab]}>
                <Icon width={32} height={32} opacity={active ? 1 : 0.8} />
                <Text
                  numberOfLines={1}
                  style={[
                    styles.tabLabel,
                    { color: active ? "#FFF3D6" : "#E8D0A0" },
                  ]}
                >
                  {label}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function StatCard({ Icon, value, label, backgroundColor }) {
  return (
    <View style={[styles.statCard, backgroundColor && { backgroundColor }]}>
      <Icon width={23} height={23} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

export default function PerfilPublicoScreen() {
  const { t, i18n } = useTranslation("perfil");
  const router = useRouter();
  const params = useLocalSearchParams();
  const [solicitudEnviada, setSolicitudEnviada] = useState(false);
  const [estadoAvisoSolicitud, setEstadoAvisoSolicitud] = useState(null);
  const {
    user: ownUser,
    loading: identityLoading,
    error: identityError,
  } = useSessionUser();
  const {
    friends,
    loading: friendshipLoading,
    saving: friendshipSaving,
    count: friendCount,
    error: friendshipError,
    sendRequest,
    receivedRequests,
    sentRequests,
  } = useFriendships(getStringParam(params.id), {
    loadCount: false,
    loadFriends: true,
    loadPendingRequests: true,
  });
  const userId = getStringParam(params.id);
  const routeName = getStringParam(params.nombre);
  const {
    data: publicProfile,
    loading: publicStatsLoading,
    error: publicStatsError,
  } = usePublicUserStats(routeName);
  const nombre = publicProfile?.user.username ?? routeName;
  const descripcion =
    publicProfile?.user.profileDescription ??
    getStringParam(params.descripcion);
  const posicion = Number(getStringParam(params.posicion));
  const avatarId =
    publicProfile?.user.avatarId ?? Number(getStringParam(params.avatarId));
  const recuerdos = getStringParam(params.recuerdos);
  const nivel = getStringParam(params.nivel);
  const amigosParam = Number(getStringParam(params.amigos));
  const amigos = Number.isFinite(amigosParam) && amigosParam >= 0
    ? String(amigosParam)
    : "0";
  const rankingBackgroundColor =
    posicion === 1
      ? Colores.dorado
      : posicion === 2
        ? Colores.plata
        : posicion === 3
          ? Colores.terracota
          : Colores.superficie;
  const Avatar = avatars[avatarId - 1] ?? Avatar1;
  const { position: rankingData } = useRankingPosition(userId);
  const perfilValido = Boolean(userId && nombre);
  const publicStats = publicProfile?.stats;
  const esPerfilPropio =
    (ownUser?.id ?? ownUser?._id) === userId ||
    (Boolean(ownUser?.username) &&
      normalizeUsername(ownUser.username) === normalizeUsername(nombre));
  const accionesDeshabilitadas =
    identityLoading || Boolean(identityError) || esPerfilPropio;
  const esAmigo = friends.some(
    (friend) => String(friend.userId) === String(ownUser?.id ?? ownUser?._id),
  );
  const solicitudPendiente =
    solicitudEnviada ||
    sentRequests.some(
      (request) =>
        getPendingCounterpartId(request, "sent") === String(userId),
    ) ||
    receivedRequests.some(
      (request) =>
        getPendingCounterpartId(request, "received") === String(userId),
    );
  const solicitudAmistadDeshabilitada =
    accionesDeshabilitadas ||
    friendshipLoading ||
    friendshipSaving ||
    Boolean(friendshipError) ||
    esAmigo ||
    solicitudPendiente;
  const friendsCountLabel =
    publicStats?.friends === undefined
      ? friendCount === null
        ? amigos
        : String(friendCount)
      : String(publicStats.friends);
  const keepsakeCountLabel =
    publicStats?.keepsakes?.total === undefined
      ? recuerdos || "—"
      : String(publicStats.keepsakes.total);
  const levelLabel =
    publicStats?.progress?.level === undefined
      ? nivel || "—"
      : String(publicStats.progress.level);
  const gardenPreview = publicStats?.keepsakes?.garden ?? [];

  useEffect(() => {
    if (
      estadoAvisoSolicitud !== "enviada" &&
      estadoAvisoSolicitud !== "cancelada"
    ) {
      return undefined;
    }

    const timeout = setTimeout(() => setEstadoAvisoSolicitud(null), 3500);
    return () => clearTimeout(timeout);
  }, [estadoAvisoSolicitud]);

  const enviarSolicitud = async () => {
    if (solicitudPendiente || solicitudAmistadDeshabilitada) return;

    try {
      await sendRequest(userId);
      setSolicitudEnviada(true);
      setEstadoAvisoSolicitud("enviada");
    } catch (requestError) {
      setEstadoAvisoSolicitud(null);
      Alert.alert(
        t("perfilPublico.send_request_error_title"),
        requestError instanceof Error
          ? requestError.message
          : t("perfilPublico.default_retry_error"),
      );
    }
  };

  const {
    count: meGustaCount,
    liked,
    loading: likesLoading,
    saving: likeSaving,
    error: likesError,
    ready: likesReady,
    refresh: refreshLikes,
    toggleLike,
  } = useLikeUsuario(perfilValido ? userId : "");
  const likeCountLabel =
    meGustaCount === null
      ? publicStats?.likesReceived?.toLocaleString(i18n.language) ?? "—"
      : meGustaCount.toLocaleString(i18n.language);

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <StatusBar style="light" backgroundColor={Colores.marronOscuro} />
      <View style={styles.screen}>
        <FondoDestellos />
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <BackButton
            accessibilityLabel={t("perfilPublico.accessibility_back")}
            label={t("perfilPublico.back")}
            onPress={() => router.replace("/(tabs)/comunidad")}
          />
          <View style={styles.pageHeader}>
            <Text style={styles.heading}>{t("perfilPublico.title")}</Text>
            <DivisorDecorativo
              width={218}
              height={13}
              style={styles.divider}
            />
          </View>

          {perfilValido ? (
            <>
              <View style={styles.profileCard}>
                <View style={styles.avatarFrame}>
                  <Avatar width={64} height={64} />
                </View>
                <View style={styles.profileInfo}>
                  <Text style={styles.name} numberOfLines={1}>
                    {nombre.toUpperCase()}
                  </Text>
                  <Text style={styles.description} numberOfLines={1}>
                    {descripcion || t("perfilPublico.default_description")}
                  </Text>
                  <View style={styles.likeCount}>
                    <CorazonMeGustaAnimado liked={liked} size={21} />
                    <Text style={styles.likeCountValue}>
                      {likeCountLabel}
                    </Text>
                  </View>
                  <Text style={styles.receivedLabel}>
                    {t("perfilPublico.likes_received")}
                  </Text>
                </View>
              </View>

              <View style={styles.statsRow}>
                <StatCard
                  Icon={TrofeoIcon}
                  value={
                    Number.isFinite(rankingData?.position ?? posicion) &&
                    (rankingData?.position ?? posicion) > 0
                      ? `#${rankingData?.position ?? posicion}`
                      : "#—"
                  }
                  label={t("perfilPublico.ranking")}
                  backgroundColor={rankingBackgroundColor}
                />
                <StatCard
                  Icon={RecuerdosIcon}
                  value={keepsakeCountLabel}
                  label={t("perfilPublico.memories")}
                />
                <StatCard
                  Icon={NivelIcon}
                  value={levelLabel}
                  label={t("perfilPublico.level")}
                />
                <StatCard
                  Icon={AmigosIcon}
                  value={friendsCountLabel}
                  label={t("perfilPublico.friends")}
                />
              </View>

              <View style={styles.actions}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={
                    likesLoading || likeSaving
                      ? t("perfilPublico.loading_accessibility")
                      : !likesReady && likesError
                        ? t("perfilPublico.retry")
                        : liked
                          ? t("perfilPublico.liked_accessibility")
                          : t("perfilPublico.like_accessibility")
                  }
                  accessibilityState={{
                    disabled:
                      accionesDeshabilitadas ||
                      likesLoading ||
                      likeSaving ||
                      (!likesReady && !likesError),
                  }}
                  onPress={likesReady ? toggleLike : refreshLikes}
                  disabled={
                    accionesDeshabilitadas ||
                    likesLoading ||
                    likeSaving ||
                    (!likesReady && !likesError)
                  }
                  className="active:opacity-[0.85]"
                  style={[
                    styles.likeButton,
                    accionesDeshabilitadas && styles.disabledAction,
                  ]}
                >
                  <CorazonMeGustaAnimado liked={liked} size={20} />
                  <Text style={styles.likeButtonText}>
                    {likesLoading || likeSaving
                      ? t("perfilPublico.loading")
                      : !likesReady && likesError
                        ? t("perfilPublico.retry")
                        : liked
                          ? t("perfilPublico.liked")
                          : t("perfilPublico.like")}
                  </Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={
                    esAmigo
                      ? t("perfilPublico.friends")
                      : solicitudPendiente
                      ? t("perfilPublico.pending_friend_request_accessibility")
                      : t("perfilPublico.send_friend_request_accessibility")
                  }
                  accessibilityState={{
                    disabled: solicitudAmistadDeshabilitada,
                  }}
                  onPress={() => {
                    if (solicitudAmistadDeshabilitada) return;
                    setEstadoAvisoSolicitud("confirmacion");
                  }}
                  disabled={solicitudAmistadDeshabilitada}
                  className="active:opacity-[0.85]"
                  style={[
                    styles.friendButton,
                    solicitudAmistadDeshabilitada && styles.disabledAction,
                  ]}
                >
                  {esAmigo ? (
                    <AmigosIcon width={20} height={20} />
                  ) : (
                    <AmigoIcon width={20} height={20} />
                  )}
                  <Text style={styles.friendButtonText}>
                    {friendshipLoading
                      ? t("perfilPublico.loading")
                      : esAmigo
                        ? t("perfilPublico.friends")
                        : solicitudPendiente
                          ? t("perfilPublico.pending_friend_request")
                          : t("perfilPublico.send_friend_request")}
                  </Text>
                </Pressable>
              </View>
              {likesError ? (
                <Text accessibilityLiveRegion="polite" style={styles.likeError}>
                  {likesError}
                </Text>
              ) : null}
              {identityError ? (
                <Text accessibilityLiveRegion="polite" style={styles.likeError}>
                  {identityError}
                </Text>
              ) : null}
              {friendshipError ? (
                <Text accessibilityLiveRegion="polite" style={styles.likeError}>
                  {friendshipError}
                </Text>
              ) : null}
              {publicStatsError ? (
                <Text accessibilityLiveRegion="polite" style={styles.likeError}>
                  {publicStatsError}
                </Text>
              ) : null}

              <Text style={styles.gardenHeading}>
                {t("perfilPublico.garden_title", {
                  name: nombre.toUpperCase(),
                })}
              </Text>
              {publicStatsLoading ? (
                <Text style={styles.gardenPreviewEmpty}>
                  {t("perfilPublico.garden_loading")}
                </Text>
              ) : gardenPreview.length > 0 ? (
                <View style={styles.gardenPreview}>
                  {gardenPreview.map((keepsake) => (
                    <View key={keepsake.id} style={styles.gardenPreviewItem}>
                      <Text style={styles.gardenPreviewName} numberOfLines={1}>
                        {keepsake.flower?.name ?? keepsake.title}
                      </Text>
                      <Text style={styles.gardenPreviewSlot}>
                        {keepsake.slot
                          ? t("perfilPublico.garden_slot", {
                              slot: keepsake.slot,
                            })
                          : ""}
                      </Text>
                    </View>
                  ))}
                </View>
              ) : publicProfile ? (
                <Text style={styles.gardenPreviewEmpty}>
                  {t("perfilPublico.garden_empty")}
                </Text>
              ) : null}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t("perfilPublico.garden_accessibility", {
                  name: nombre,
                })}
                onPress={() => router.navigate("/(tabs)/jardin")}
                className="active:opacity-[0.85]"
                style={styles.gardenButton}
              >
                <JardinIcon width={20} height={20} />
                <Text style={styles.gardenButtonText}>
                  {t("perfilPublico.view_garden")}
                </Text>
              </Pressable>
            </>
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>
                {t("perfilPublico.profile_not_found")}
              </Text>
            </View>
          )}
        </ScrollView>
        {estadoAvisoSolicitud ? (
          <View
            key={estadoAvisoSolicitud}
            style={styles.noticeContainer}
          >
            <View style={styles.noticeCard}>
              <Aviso
                titulo={
                  estadoAvisoSolicitud === "enviada"
                    ? t("perfilPublico.request_sent_title")
                    : estadoAvisoSolicitud === "cancelada"
                      ? t("perfilPublico.request_cancelled_title")
                      : t("perfilPublico.send_request_title")
                }
                cuerpo={
                  estadoAvisoSolicitud === "enviada"
                    ? t("perfilPublico.request_sent_body", { name: nombre })
                    : estadoAvisoSolicitud === "cancelada"
                      ? t("perfilPublico.request_cancelled_body", {
                          name: nombre,
                        })
                      : t("perfilPublico.send_request_confirm", { name: nombre })
                }
                botones={
                  estadoAvisoSolicitud === "confirmacion"
                    ? [
                        {
                          label: t("perfilPublico.send_request_confirm_button"),
                          onPress: enviarSolicitud,
                        },
                        {
                          label: t("perfilPublico.cancel"),
                          onPress: () => setEstadoAvisoSolicitud(null),
                          variant: "neutral",
                        },
                      ]
                    : []
                }
                persist={estadoAvisoSolicitud === "confirmacion"}
              />
            </View>
          </View>
        ) : null}
        <ProfileTabs router={router} t={t} />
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
    flexGrow: 1,
    paddingHorizontal: 28,
    paddingTop: 12,
    paddingBottom: 20,
  },
  pageHeader: {
    alignItems: "center",
    marginTop: 10,
  },
  heading: {
    ...EstilosTexto.tituloPantalla,
    color: Colores.marronOscuro,
    fontSize: 17,
    letterSpacing: 0.5,
    textAlign: "center",
  },
  divider: {
    alignSelf: "center",
    marginTop: 6,
  },
  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "stretch",
    gap: 12,
    backgroundColor: Colores.crema,
    borderColor: Colores.marronOscuro,
    borderRadius: 4,
    borderWidth: 2,
    marginTop: 12,
    padding: 14,
  },
  avatarFrame: {
    width: 130,
    height: 74,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colores.superficie,
    borderColor: Colores.marronOscuro,
    borderRadius: 4,
    borderWidth: 2,
  },
  profileInfo: {
    flex: 1,
    minWidth: 0,
    justifyContent: "center",
  },
  name: {
    ...EstilosTexto.subtitulo,
    color: Colores.marronOscuro,
    fontSize: 15,
  },
  description: {
    ...EstilosTexto.meta,
    color: Colores.marronTexto,
    marginTop: 1,
  },
  likeCount: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 4,
  },
  likeCountValue: {
    ...EstilosTexto.subtitulo,
    color: Colores.marronOscuro,
    fontSize: 20,
  },
  receivedLabel: {
    ...EstilosTexto.meta,
    color: Colores.marronTexto,
    fontSize: 9,
  },
  statsRow: {
    flexDirection: "row",
    alignSelf: "stretch",
    gap: 7,
    marginTop: 11,
  },
  statCard: {
    flex: 1,
    minWidth: 0,
    height: 93,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colores.superficie,
    borderColor: Colores.marronOscuro,
    borderRadius: 4,
    borderWidth: 2,
  },
  statValue: {
    ...EstilosTexto.subtitulo,
    color: Colores.marronOscuro,
    fontSize: 19,
    marginTop: 1,
  },
  statLabel: {
    ...EstilosTexto.meta,
    color: Colores.marronTexto,
    fontSize: 9,
    marginTop: 1,
  },
  actions: {
    flexDirection: "row",
    alignSelf: "stretch",
    gap: 9,
    marginTop: 11,
  },
  likeButton: {
    flex: 1,
    minWidth: 0,
    height: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    backgroundColor: Colores.crema,
    borderWidth: 2,
    borderColor: Colores.aviso,
    borderRadius: 5,
    paddingHorizontal: 6,
  },
  likeButtonText: {
    ...EstilosTexto.boton,
    color: Colores.aviso,
    fontSize: 11,
  },
  friendButton: {
    flex: 1,
    minWidth: 0,
    height: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "#E2C293",
    borderWidth: 2,
    borderColor: "#72C8D6",
    borderRadius: 5,
    paddingHorizontal: 6,
  },
  friendButtonText: {
    ...EstilosTexto.boton,
    color: Colores.marronTexto,
    fontSize: 10,
  },
  disabledAction: {
    opacity: 0.45,
  },
  likeError: {
    ...EstilosTexto.meta,
    color: Colores.aviso,
    textAlign: "center",
    marginTop: 6,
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
  gardenHeading: {
    ...EstilosTexto.cardTitulo,
    color: Colores.marronTexto,
    fontSize: 11,
    marginTop: 18,
  },
  gardenPreview: {
    gap: 6,
    marginTop: 8,
  },
  gardenPreviewItem: {
    minHeight: 38,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    paddingHorizontal: 10,
    borderWidth: 2,
    borderColor: Colores.marronOscuro,
    borderRadius: 4,
    backgroundColor: Colores.superficie,
  },
  gardenPreviewName: {
    ...EstilosTexto.cuerpo,
    flex: 1,
    color: Colores.marronOscuro,
  },
  gardenPreviewSlot: {
    ...EstilosTexto.meta,
    color: Colores.marronTexto,
  },
  gardenPreviewEmpty: {
    ...EstilosTexto.meta,
    color: Colores.marronTexto,
    marginTop: 7,
    textAlign: "center",
  },
  gardenButton: {
    alignSelf: "stretch",
    height: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: Colores.verde,
    borderWidth: 2,
    borderColor: Colores.marronOscuro,
    borderRadius: 5,
    marginTop: 7,
  },
  gardenButtonText: {
    ...EstilosTexto.boton,
    color: Colores.marronOscuro,
    fontSize: 11,
  },
  emptyState: {
    alignItems: "center",
    alignSelf: "stretch",
    backgroundColor: Colores.superficie,
    borderColor: Colores.marronOscuro,
    borderRadius: 4,
    borderWidth: 2,
    marginTop: 14,
    padding: 16,
  },
  emptyText: {
    ...EstilosTexto.cuerpo,
    color: Colores.marronOscuro,
    textAlign: "center",
  },
  tabsContainer: {
    backgroundColor: Colores.marronOscuro,
  },
  tabsTopBorder: {
    height: 3,
    backgroundColor: "#8F5F40",
  },
  tabsHighlight: {
    height: 2,
    backgroundColor: "#6E4631",
  },
  tabs: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    backgroundColor: Colores.marronOscuro,
    paddingTop: 6,
    paddingHorizontal: 6,
  },
  tabWrapper: {
    flex: 1,
    alignItems: "center",
  },
  tab: {
    minWidth: 58,
    paddingVertical: 5,
    paddingHorizontal: 4,
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
    borderColor: "transparent",
    borderRadius: 5,
    borderWidth: 2,
  },
  activeTab: {
    backgroundColor: "#5DA84B",
    borderColor: "#2F6B2A",
  },
  tabLabel: {
    ...EstilosTexto.meta,
    fontSize: 10,
    letterSpacing: 0.1,
  },
});
