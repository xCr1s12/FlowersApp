import React from "react";
import {
  Alert,
  Image,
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

import BackButton from "../../components/navigation/BackButton";
import { Colores, EstilosTexto } from "../../constants/tema";
import EnElJardinIcon from "../../assets/iconos-svg/inventario-y-jardin/en-el-jardin.svg";
import MedallaIcon from "../../assets/iconos-svg/inventario-y-jardin/medalla.svg";
import Avatar1 from "../../assets/iconos-svg/sprites/avatar-1.svg";
import Avatar2 from "../../assets/iconos-svg/sprites/avatar-2.svg";
import Avatar3 from "../../assets/iconos-svg/sprites/avatar-3.svg";
import Avatar4 from "../../assets/iconos-svg/sprites/avatar-4.svg";
import Avatar5 from "../../assets/iconos-svg/sprites/avatar-5.svg";
import Avatar6 from "../../assets/iconos-svg/sprites/avatar-6.svg";
import { getAuthSession } from "../../data/sessionStorage";
import useAppData from "../../context/AppDataContext";
import useKeepsakeApi from "../../hooks/useKeepsakeApi";

const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

function obtenerFecha(fecha) {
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

  return `Obtenido el ${Number(day)} de ${MESES[monthNumber - 1]} de ${year}`;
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

function obtenerRemitente(card) {
  const remitente = [
    card?.senderName,
    card?.sender,
    card?.from,
    card?.remitente,
  ].find((valor) => typeof valor === "string" && valor.trim());

  return remitente ?? "Alguien especial";
}

function obtenerMensaje(card) {
  if (typeof card?.message === "string") return card.message;
  if (typeof card?.text === "string") return card.text;
  return "Sin mensaje";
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
  const router = useRouter();
  const { actualizarRecuerdo } = useAppData();
  const { moveKeepsake, setKeepsakeFavorite } = useKeepsakeApi();
  const { card: cardParam } = useLocalSearchParams();
  const serializedCard = Array.isArray(cardParam) ? cardParam[0] : cardParam;
  const card = leerCard(serializedCard);
  const remitente = obtenerRemitente(card);
  const mensaje = obtenerMensaje(card);
  const imagenRemitente = obtenerImagenRemitente(card?.senderImage);
  const remitenteTieneAvatar = tieneAvatarRemitente(card?.senderAvatarId);
  const [accionEnCurso, setAccionEnCurso] = React.useState(false);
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
  const giro = useSharedValue(0);
  const [estaGirado, setEstaGirado] = React.useState(false);

  const cambiarUbicacion = async (destino) => {
    if (!card || accionEnCurso) return;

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
      const session = await getAuthSession();
      if (!session) {
        Alert.alert(
          "Inicia sesión",
          "Necesitas iniciar sesión para actualizar la ubicación.",
        );
        return;
      }

      const updatedKeepsake = await moveKeepsake(
        session.token,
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
      Alert.alert(
        "No se pudo actualizar la ubicación",
        error instanceof Error ? error.message : "Inténtalo nuevamente.",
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
      const session = await getAuthSession();
      if (!session) {
        Alert.alert(
          "Inicia sesión",
          "Necesitas iniciar sesión para actualizar tus favoritos.",
        );
        return;
      }

      const updatedKeepsake = await setKeepsakeFavorite(
        session.token,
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
      Alert.alert(
        "No se pudo actualizar el favorito",
        error instanceof Error ? error.message : "Inténtalo nuevamente.",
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
            accessibilityLabel="Volver al inventario"
            label="VOLVER AL INVENTARIO"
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
                  estaGirado ? "Mostrar frente de la tarjeta" : "Mostrar mensaje de la tarjeta"
                }
                accessibilityHint="Gira la tarjeta sobre el eje horizontal"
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
                    {obtenerFecha(card.date) ?? "Fecha de obtención no disponible"}
                  </Text>
                </Animated.View>

                <Animated.View
                  accessibilityElementsHidden={!estaGirado}
                  importantForAccessibility={estaGirado ? "yes" : "no-hide-descendants"}
                  style={[styles.cardFace, styles.backFace, reverso]}
                >
                  <View style={styles.messageSide}>
                    <Text style={styles.messageHeading}>MENSAJE</Text>
                    <Text style={styles.messageText} numberOfLines={3}>
                      {mensaje}
                    </Text>
                    <View style={styles.divider}>
                      <View style={styles.dividerLine} />
                      <Text style={styles.dividerDecoration}>✦ ❀ ✦</Text>
                      <View style={styles.dividerLine} />
                    </View>
                    <Text style={styles.fromLabel}>De:</Text>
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
              <Text style={styles.flipHint}>TOCA LA TARJETA PARA GIRARLA</Text>
            </View>

            <View style={styles.actions}>
              <BotonAccion
                label={enHogar ? "QUITAR DEL HOGAR" : "PONER EN EL HOGAR"}
                destacado
                disabled={accionEnCurso}
                onPress={() => cambiarUbicacion("hogar")}
              />
              <BotonAccion
                label={enJardin ? "QUITAR DEL JARDÍN" : "PLANTAR EN EL JARDÍN"}
                disabled={accionEnCurso}
                onPress={() => void cambiarUbicacion("jardin")}
              />
              <BotonAccion
                label={favorito ? "QUITAR DE FAVORITOS" : "AÑADIR A FAVORITOS"}
                disabled={accionEnCurso}
                onPress={() => void cambiarFavorito()}
              />
            </View>
          </ScrollView>
        ) : (
          <View style={styles.errorState}>
            <Text style={styles.errorTitle}>No se pudo cargar la tarjeta</Text>
            <Text style={styles.errorText}>
              Vuelve al inventario y selecciona una tarjeta para ver su detalle.
            </Text>
          </View>
        )}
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
});