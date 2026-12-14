import React from "react";
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  useFocusEffect,
  useLocalSearchParams,
  useRouter,
} from "expo-router";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useTranslation } from "react-i18next";

import BackButton from "../../components/navigation/BackButton";
import Aviso from "../../components/Aviso";
import { Colores, EstilosTexto } from "../../constants/tema";
import EnElJardinIcon from "../../assets/iconos-svg/inventario-y-jardin/en-el-jardin.svg";
import MedallaIcon from "../../assets/iconos-svg/inventario-y-jardin/medalla.svg";
import BotonBasuraIcon from "../../assets/iconos-svg/decorativos/boton-basura.svg";
import Avatar1 from "../../assets/iconos-svg/sprites/avatar-1.svg";
import Avatar2 from "../../assets/iconos-svg/sprites/avatar-2.svg";
import Avatar3 from "../../assets/iconos-svg/sprites/avatar-3.svg";
import Avatar4 from "../../assets/iconos-svg/sprites/avatar-4.svg";
import Avatar5 from "../../assets/iconos-svg/sprites/avatar-5.svg";
import Avatar6 from "../../assets/iconos-svg/sprites/avatar-6.svg";
import Button from "../../components/Button";
import LogoDialogo from "../../components/LogoDialogo";
import useAppData from "../../context/AppDataContext";
import useKeepsakeApi from "../../hooks/useKeepsakeApi";

function obtenerFecha(fecha, t) {
  if (typeof fecha !== "string") return null;

  const slashDate = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(fecha);
  const isoDate = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fecha);
  let day;
  let month;
  let year;
  if (slashDate) {
    [, day, month, year] = slashDate;
  } else if (isoDate) {
    [, year, month, day] = isoDate;
  } else {
    return null;
  }
  const monthNumber = Number(month);
  if (monthNumber < 1 || monthNumber > 12) return null;

  const monthName = t(`cardDetail.date.months.${monthNumber - 1}`);
  return t("cardDetail.date.obtained", {
    day: Number(day),
    month: monthName,
    year,
  });
}

function leerCard(parametro) {
  if (typeof parametro !== "string") return null;

  try {
    const card = JSON.parse(parametro);
    if (!card || typeof card !== "object" || typeof card.title !== "string") {
      return null;
    }
    return card;
  } catch {
    return null;
  }
}

function obtenerRemitente(card, t) {
  const remitente = [
    card?.senderName,
    card?.sender,
    card?.from,
    card?.remitente,
  ].find((valor) => typeof valor === "string" && valor.trim());

  return remitente ?? t("cardDetail.fallbackSender");
}

function obtenerMensaje(card, t) {
  if (typeof card?.message === "string") return card.message;
  if (typeof card?.text === "string") return card.text;
  return t("cardDetail.fallbackMessage");
}

function obtenerImagenRemitente(imagen) {
  if (typeof imagen === "number") return imagen;
  if (typeof imagen === "string" && imagen.length > 0) return { uri: imagen };
  if (imagen && typeof imagen.uri === "string") return imagen;
  return null;
}

function tieneAvatarRemitente(avatarId) {
  const id = Number(avatarId);
  return Number.isInteger(id) && id >= 1 && id <= 6;
}

function AvatarRemitente({ avatarId }) {
  switch (Number(avatarId)) {
    case 1:
      return <Avatar1 width={32} height={32} />;
    case 2:
      return <Avatar2 width={32} height={32} />;
    case 3:
      return <Avatar3 width={32} height={32} />;
    case 4:
      return <Avatar4 width={32} height={32} />;
    case 5:
      return <Avatar5 width={32} height={32} />;
    case 6:
      return <Avatar6 width={32} height={32} />;
    default:
      return null;
  }
}

function BotonAccion({ label, destacado = false, onPress, disabled = false }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      className="active:opacity-[0.85]"
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.actionButton,
        destacado && styles.primaryAction,
        disabled && styles.disabledAction,
      ]}
    >
      <Text style={[styles.actionLabel, destacado && styles.primaryActionLabel]}>
        {label}
      </Text>
    </Pressable>
  );
}

export default function CardDetailScreen() {
  const { t } = useTranslation("inventario");
  const router = useRouter();
  const { actualizarRecuerdo, eliminarRecuerdo } = useAppData();
  const { deleteKeepsake, moveKeepsake, setKeepsakeFavorite } =
    useKeepsakeApi();
  const { card: cardParam } = useLocalSearchParams();
  const serializedCard = Array.isArray(cardParam) ? cardParam[0] : cardParam;
  const card = leerCard(serializedCard);
  const remitente = obtenerRemitente(card, t);
  const mensaje = obtenerMensaje(card, t);
  const imagenRemitente = obtenerImagenRemitente(card?.senderImage);
  const remitenteTieneAvatar = tieneAvatarRemitente(card?.senderAvatarId);
  const [accionEnCurso, setAccionEnCurso] = React.useState(false);
  const [aviso, setAviso] = React.useState(null);
  const siguienteAvisoId = React.useRef(0);
  const [dialogoEliminacionVisible, setDialogoEliminacionVisible] =
    React.useState(false);
  const [ubicacionesCard, setUbicacionesCard] = React.useState(() => ({
    id: card?.id,
    enHogar: card?.location === "home",
    enJardin: card?.location === "garden",
    favorito: card?.favorite === true,
  }));

  useFocusEffect(
    React.useCallback(() => {
      const focusedCard = leerCard(serializedCard);
      if (!focusedCard?.id) return;

      setUbicacionesCard({
        id: focusedCard.id,
        enHogar: focusedCard.location === "home",
        enJardin: focusedCard.location === "garden",
        favorito: focusedCard.favorite === true,
      });
    }, [serializedCard]),
  );

  const ubicacionesActuales =
    ubicacionesCard.id === card?.id
      ? ubicacionesCard
      : {
          id: card?.id,
          enHogar: card?.location === "home",
          enJardin: card?.location === "garden",
          favorito: card?.favorite === true,
        };
  const { enHogar, enJardin, favorito } = ubicacionesActuales;
  const noAptoParaHogar = (card?.growthStage ?? 1) === 1;
  const giro = useSharedValue(0);
  const [estaGirado, setEstaGirado] = React.useState(false);
  const mostrarAviso = (titulo, cuerpo) => {
    siguienteAvisoId.current += 1;
    setAviso({ id: siguienteAvisoId.current, titulo, cuerpo });
  };

  const cambiarUbicacion = async (destino) => {
    if (!card || accionEnCurso) return;
    if (destino === "hogar" && !enHogar && noAptoParaHogar) return;

    if (destino === "jardin" && !enJardin) {
      router.navigate({
        pathname: "/(tabs)/jardin",
        params: { plantId: String(card.id), plantTitle: card.title },
      });
      return;
    }

    const nuevaUbicacion =
      destino === "hogar" && !enHogar ? "home" : "inventory";
    setAccionEnCurso(true);
    try {
      const updatedKeepsake = await moveKeepsake(
        card.id,
        nuevaUbicacion,
      );
      actualizarRecuerdo(updatedKeepsake, card.id);
      setUbicacionesCard({
        id: card.id,
        enHogar: nuevaUbicacion === "home",
        enJardin: false,
        favorito,
      });
    } catch (error) {
      mostrarAviso(
        t("cardDetail.locationError.title"),
        error instanceof Error
          ? error.message
          : t("cardDetail.actionFallbackError"),
      );
    } finally {
      setAccionEnCurso(false);
    }
  };

  const cambiarFavorito = async () => {
    if (!card || accionEnCurso) return;

    const nuevoFavorito = !favorito;
    setAccionEnCurso(true);
    try {
      const updatedKeepsake = await setKeepsakeFavorite(
        card.id,
        nuevoFavorito,
      );
      actualizarRecuerdo(updatedKeepsake, card.id);

      setUbicacionesCard({
        id: card.id,
        enHogar,
        enJardin,
        favorito: nuevoFavorito,
      });
    } catch (error) {
      mostrarAviso(
        t("cardDetail.favoriteError.title"),
        error instanceof Error
          ? error.message
          : t("cardDetail.actionFallbackError"),
      );
    } finally {
      setAccionEnCurso(false);
    }
  };

  const confirmarEliminacion = async () => {
    if (!card?.id || accionEnCurso) return;

    setAccionEnCurso(true);
    try {
      await deleteKeepsake(card.id);
      eliminarRecuerdo(card.id);
      setDialogoEliminacionVisible(false);
      router.replace("/inventario");
    } catch (error) {
      setDialogoEliminacionVisible(false);
      mostrarAviso(
        t("cardDetail.delete.errorTitle"),
        error instanceof Error
          ? error.message
          : t("cardDetail.actionFallbackError"),
      );
    } finally {
      setAccionEnCurso(false);
    }
  };

  const caraFrontal = useAnimatedStyle(() => ({
    transform: [
      { perspective: 900 },
      { rotateX: `${giro.value}deg` },
    ],
  }));
  const reverso = useAnimatedStyle(() => ({
    transform: [
      { perspective: 900 },
      { rotateX: `${giro.value + 180}deg` },
    ],
  }));

  const girarTarjeta = () => {
    const mostrarReverso = !estaGirado;
    giro.value = withTiming(mostrarReverso ? 180 : 0, {
      duration: 650,
      easing: Easing.inOut(Easing.cubic),
    });
    setEstaGirado(mostrarReverso);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <StatusBar style="light" backgroundColor={Colores.marronOscuro} />
      <View style={styles.screen}>
        <View style={styles.backButtonContainer}>
          <BackButton
            accessibilityLabel={t("cardDetail.back.accessibilityLabel")}
            label={t("cardDetail.back.label")}
            onPress={() =>
              router.canGoBack() ? router.back() : router.replace("/inventario")
            }
          />
        </View>

        {card ? (
          <ScrollView
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.card}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={
                  estaGirado
                    ? t("cardDetail.flip.showFront")
                    : t("cardDetail.flip.showMessage")
                }
                accessibilityHint={t("cardDetail.flip.accessibilityHint")}
                onPress={girarTarjeta}
                className="active:opacity-[0.85]"
                style={styles.flipCard}
              >
                <Animated.View
                  accessibilityElementsHidden={estaGirado}
                  importantForAccessibility={estaGirado ? "no-hide-descendants" : "yes"}
                  style={[styles.cardFace, styles.frontFace, caraFrontal]}
                >
                  <View
                    style={[
                      styles.preview,
                      { backgroundColor: card.accent ?? "#F9DF8D" },
                    ]}
                  >
                    {card.image ? (
                      <Image
                        source={card.image}
                        resizeMode={card.imageResizeMode ?? "contain"}
                        style={styles.image}
                      />
                    ) : null}
                    {enJardin ? (
                      <View style={styles.gardenBadges}>
                        <EnElJardinIcon width={18} height={18} />
                      </View>
                    ) : null}
                    {favorito ? (
                      <View style={styles.favoriteBadge}>
                        <MedallaIcon width={16} height={21} />
                      </View>
                    ) : null}
                  </View>
                  <Text style={styles.title} numberOfLines={1}>
                    {card.title.toUpperCase()}
                  </Text>
                  <Text style={styles.date}>
                    {obtenerFecha(card.date, t) ??
                      t("cardDetail.date.unavailable")}
                  </Text>
                </Animated.View>

                <Animated.View
                  accessibilityElementsHidden={!estaGirado}
                  importantForAccessibility={estaGirado ? "yes" : "no-hide-descendants"}
                  style={[styles.cardFace, styles.backFace, reverso]}
                >
                  <View style={styles.messageSide}>
                    <Text style={styles.messageHeading}>
                      {t("cardDetail.messageHeading")}
                    </Text>
                    <Text style={styles.messageText} numberOfLines={3}>
                      {mensaje}
                    </Text>
                    <View style={styles.divider}>
                      <View style={styles.dividerLine} />
                      <Text style={styles.dividerDecoration}>✦ ❀ ✦</Text>
                      <View style={styles.dividerLine} />
                    </View>
                    <Text style={styles.fromLabel}>
                      {t("cardDetail.fromLabel")}
                    </Text>
                    <View style={styles.senderRow}>
                      {imagenRemitente ? (
                        <Image
                          source={imagenRemitente}
                          style={styles.senderAvatar}
                        />
                      ) : remitenteTieneAvatar ? (
                        <View style={styles.senderAvatar}>
                          <AvatarRemitente avatarId={card.senderAvatarId} />
                        </View>
                      ) : (
                        <View style={styles.senderAvatar}>
                          <Text style={styles.senderInitial}>
                            {remitente.charAt(0).toUpperCase()}
                          </Text>
                        </View>
                      )}
                      <Text style={styles.senderName} numberOfLines={1}>
                        {remitente}
                      </Text>
                    </View>
                  </View>
                </Animated.View>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t("cardDetail.delete.accessibilityLabel")}
                accessibilityHint={t("cardDetail.delete.accessibilityHint")}
                accessibilityState={{ disabled: accionEnCurso }}
                className="active:opacity-[0.85]"
                disabled={accionEnCurso}
                onPress={() => setDialogoEliminacionVisible(true)}
                style={styles.deleteButton}
              >
                <BotonBasuraIcon width={52} height={52} />
              </Pressable>
              <Text style={styles.flipHint}>{t("cardDetail.flip.hint")}</Text>
            </View>

            <View style={styles.actions}>
              <BotonAccion
                label={t(
                  enHogar
                    ? "cardDetail.actions.removeFromHome"
                    : noAptoParaHogar
                      ? "cardDetail.actions.notSuitable"
                      : "cardDetail.actions.putInHome",
                )}
                destacado
                disabled={accionEnCurso || (!enHogar && noAptoParaHogar)}
                onPress={() => cambiarUbicacion("hogar")}
              />
              <BotonAccion
                label={t(
                  enJardin
                    ? "cardDetail.actions.removeFromGarden"
                    : "cardDetail.actions.plantInGarden",
                )}
                disabled={accionEnCurso}
                onPress={() => void cambiarUbicacion("jardin")}
              />
              <BotonAccion
                label={t(
                  favorito
                    ? "cardDetail.actions.removeFromFavorites"
                    : "cardDetail.actions.addToFavorites",
                )}
                disabled={accionEnCurso}
                onPress={() => void cambiarFavorito()}
              />
            </View>
          </ScrollView>
        ) : (
          <View style={styles.errorState}>
            <Text style={styles.errorTitle}>
              {t("cardDetail.errorState.title")}
            </Text>
            <Text style={styles.errorText}>
              {t("cardDetail.errorState.body")}
            </Text>
          </View>
        )}
      </View>
      {aviso ? (
        <View pointerEvents="box-none" style={styles.avisoContainer}>
          <Aviso
            key={aviso.id}
            titulo={aviso.titulo}
            cuerpo={aviso.cuerpo}
          />
        </View>
      ) : null}
      <Modal
        animationType="fade"
        onRequestClose={() => {
          if (!accionEnCurso) setDialogoEliminacionVisible(false);
        }}
        transparent
        visible={dialogoEliminacionVisible}
      >
        <View style={styles.dialogBackdrop}>
          <View accessibilityViewIsModal style={styles.deleteDialog}>
            <LogoDialogo />
            <Text style={styles.dialogTitle}>
              {t("cardDetail.delete.title")}
            </Text>
            <Text style={styles.dialogBody}>
              {t("cardDetail.delete.body", { title: card?.title ?? "" })}
            </Text>
            <View style={styles.dialogButtons}>
              <Button
                label={t("cardDetail.delete.cancel")}
                onPress={() => setDialogoEliminacionVisible(false)}
                disabled={accionEnCurso}
                size="compact"
                variant="neutral"
              />
              <Button
                label={t(
                  accionEnCurso
                    ? "cardDetail.delete.deleting"
                    : "cardDetail.delete.confirm",
                )}
                onPress={() => void confirmarEliminacion()}
                disabled={accionEnCurso}
                size="compact"
                variant="danger"
              />
            </View>
          </View>
        </View>
      </Modal>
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
  avisoContainer: {
    position: "absolute",
    top: 12,
    left: 18,
    right: 18,
    zIndex: 20,
  },
  backButtonContainer: {
    paddingHorizontal: 28,
    paddingTop: 12,
  },
  content: {
    alignItems: "center",
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 24,
  },
  card: {
    width: "100%",
    maxWidth: 360,
    aspectRatio: 1.4,
    position: "relative",
  },
  deleteButton: {
    position: "absolute",
    right: 0,
    top: 500,
    zIndex: 1,
    width: 52,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
  },
  flipCard: {
    flex: 1,
  },
  cardFace: {
    ...StyleSheet.absoluteFill,
    borderWidth: 1,
    borderColor: Colores.dorado,
    borderRadius: 4,
    backgroundColor: Colores.superficie,
    backfaceVisibility: "hidden",
  },
  frontFace: {
    padding: 5,
  },
  backFace: {
    padding: 7,
    borderWidth: 2,
    borderColor: "#F5A623",
    borderRadius: 4,
    backgroundColor: "#FFF9EF",
  },
  messageSide: {
    flex: 1,
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 10,
    paddingVertical: 20,
    borderWidth: 1,
    borderColor: "#F5A623",
    borderRadius: 2,
  },
  messageHeading: {
    ...EstilosTexto.cardTitulo,
    color: Colores.marronTexto,
    letterSpacing: 0.5,
  },
  messageText: {
    ...EstilosTexto.subtitulo,
    color: Colores.marronOscuro,
    marginTop: 6,
    textAlign: "center",
  },
  divider: {
    width: "86%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  dividerLine: {
    flex: 1,
    height: 2,
    backgroundColor: "#E8D0A0",
  },
  dividerDecoration: {
    ...EstilosTexto.meta,
    color: Colores.verdeOscuro,
    marginHorizontal: 5,
  },
  fromLabel: {
    ...EstilosTexto.cardTitulo,
    alignSelf: "center",
    color: Colores.marronTexto,
    marginTop: 4,
  },
  senderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  senderAvatar: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: Colores.marronTexto,
    borderRadius: 4,
    backgroundColor: Colores.crema,
  },
  senderInitial: {
    ...EstilosTexto.subtitulo,
    color: Colores.verdeOscuro,
  },
  senderName: {
    ...EstilosTexto.subtitulo,
    color: Colores.marronOscuro,
    maxWidth: "70%",
  },
  flipHint: {
    ...EstilosTexto.meta,
    color: Colores.marronTexto,
    marginTop: 12,
    textAlign: "center",
  },
  preview: {
    flex: 1,
    minHeight: 50,
    position: "relative",
    overflow: "hidden",
    borderRadius: 2,
  },
  image: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  gardenBadges: {
    position: "absolute",
    top: 5,
    left: 5,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 4,
  },
  favoriteBadge: {
    position: "absolute",
    top: 4,
    right: 5,
  },
  title: {
    ...EstilosTexto.cardTitulo,
    color: Colores.marronOscuro,
    marginTop: 5,
    textAlign: "center",
  },
  date: {
    ...EstilosTexto.meta,
    color: Colores.marronTexto,
    marginTop: 3,
    textAlign: "center",
  },
  actions: {
    width: "100%",
    maxWidth: 360,
    gap: 8,
    marginTop: 22,
  },
  actionButton: {
    minHeight: 36,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
    borderWidth: 2,
    borderColor: Colores.marronTexto,
    borderRadius: 4,
    backgroundColor: Colores.crema,
  },
  primaryAction: {
    borderColor: Colores.marronOscuro,
    backgroundColor: Colores.verdeOscuro,
  },
  actionLabel: {
    ...EstilosTexto.boton,
    color: Colores.marronOscuro,
  },
  disabledAction: {
    opacity: 0.6,
  },
  primaryActionLabel: {
    color: Colores.superficie,
  },
  errorState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
  },
  errorTitle: {
    ...EstilosTexto.subtitulo,
    color: Colores.marronOscuro,
    textAlign: "center",
  },
  errorText: {
    ...EstilosTexto.cuerpo,
    color: Colores.marronTexto,
    marginTop: 8,
    textAlign: "center",
  },
  dialogBackdrop: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(35, 25, 19, 0.68)",
    paddingHorizontal: 16,
  },
  deleteDialog: {
    width: "80%",
    maxWidth: 340,
    alignItems: "center",
    borderColor: Colores.marronOscuro,
    borderRadius: 4,
    borderWidth: 2,
    backgroundColor: Colores.superficie,
    padding: 14,
  },
  dialogTitle: {
    ...EstilosTexto.subtitulo,
    color: Colores.marronOscuro,
    textAlign: "center",
    marginBottom: 8,
  },
  dialogBody: {
    ...EstilosTexto.cuerpo,
    color: Colores.marronTexto,
    textAlign: "center",
  },
  dialogButtons: {
    width: "100%",
    gap: 8,
    marginTop: 12,
  },
});