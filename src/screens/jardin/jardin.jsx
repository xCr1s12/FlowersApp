import React from "react";
import {
  Alert,
  Image,
  ImageBackground,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import Animated, { SlideInUp } from "react-native-reanimated";
import Svg, { Rect, Text as SvgText } from "react-native-svg";

import Aviso from "../../components/Aviso";
import Button from "../../components/Button";
import SpriteAnimado from "../../components/SpriteAnimado";
import PuestoLibre from "../../assets/iconos-svg/inventario-y-jardin/puesto-libre.svg";
import PuestoOcupado from "../../assets/iconos-svg/inventario-y-jardin/puesto-ocupado.svg";
import { Colores, EstilosTexto } from "../../constants/tema";
import {
  COLS,
  DEBUG_GRID,
  FLOWER_VISIBLE_CENTER_OFFSET_RATIO,
  FLOWER_OVERLAP,
  FLOWER_VISIBLE_WIDTH_RATIO,
  FLOWER_WIDTH_RATIO,
  PLANT_WIDTH_PCT,
  POT_WIDTH_RATIO,
  POT_VISIBLE_BOTTOM_PADDING_RATIO,
  POT_VISIBLE_SIZE_RATIO,
  ROWS,
  SCENE_HEIGHT,
  SCENE_WIDTH,
  VALID_CELLS,
  cellToPercent,
} from "../../constants/jardin";
import { getAuthSession } from "../../data/sessionStorage";
import useKeepsakeApi from "../../hooks/useKeepsakeApi";

let avisoJardinAnimado = false;
const entradaAvisoJardin = SlideInUp.duration(650);
const BACKGROUND_IMAGE = require("../../assets/fondo/Jardin.jpeg");
const POT_IMAGE = require("../../assets/maceta/maceta_32x32.png");
const SCENE_ASPECT = SCENE_WIDTH / SCENE_HEIGHT;
const PIXELATED_STYLE =
  Platform.OS === "web" ? { imageRendering: "pixelated" } : undefined;

function getPlantId(plant, index) {
  return String(plant.id ?? `plant-${index}`);
}

function getCellKey([col, row]) {
  return `${col},${row}`;
}

function getRandomCell(cells) {
  return cells[Math.floor(Math.random() * cells.length)];
}

function resolveImageSource(source) {
  if (typeof source !== "number") return source;

  return typeof Image.resolveAssetSource === "function"
    ? Image.resolveAssetSource(source)
    : null;
}

function mapApiKeepsake(keepsake, flowersById) {
  const flowerId =
    typeof keepsake.flowerId === "object"
      ? keepsake.flowerId?._id ?? keepsake.flowerId?.id
      : keepsake.flowerId;
  const flower = flowersById.get(String(flowerId));

  return {
    ...keepsake,
    id: keepsake._id ?? keepsake.id,
    title: keepsake.titleSnapshot,
    date: keepsake.receivedAt
      ? new Date(keepsake.receivedAt).toLocaleDateString("es")
      : "",
    text: keepsake.message ?? "",
    message: keepsake.message ?? "",
    senderName: keepsake.sender?.displayName ?? "",
    favorite: keepsake.favorite === true,
    enHogar: keepsake.location === "home",
    enJardin: keepsake.location === "garden",
    image: flower?.imageUrl ? { uri: flower.imageUrl } : undefined,
    spriteSheet: flower?.spriteUrl
      ? { uri: flower.spriteUrl, width: 1024, height: 512 }
      : undefined,
    imageResizeMode: flower?.imageResizeMode ?? "contain",
    accent: flower?.accentColor,
  };
}

export default function JardinScreen() {
  const router = useRouter();
  const { listFlowers, listKeepsakes, plantKeepsake } = useKeepsakeApi();
  const { plantId, plantTitle } = useLocalSearchParams();
  const idPlantaPendiente = Array.isArray(plantId) ? plantId[0] : plantId;
  const tituloPlantaPendiente = Array.isArray(plantTitle)
    ? plantTitle[0]
    : plantTitle;
  const dialogoPlantacionVisible = Boolean(idPlantaPendiente);
  const [floresPlantadas, setFloresPlantadas] = React.useState([]);
  const [recuerdosApi, setRecuerdosApi] = React.useState([]);
  const jardinVacio = floresPlantadas.length === 0;
  const [asignaciones, setAsignaciones] = React.useState({});
  const [errorAlmacenamiento, setErrorAlmacenamiento] = React.useState("");
  const [sincronizandoJardin, setSincronizandoJardin] = React.useState(true);
  const [plantacionEnCurso, setPlantacionEnCurso] = React.useState(false);
  const [tamanoDisponible, setTamanoDisponible] = React.useState({
    width: 0,
    height: 0,
  });
  const [animarAviso] = React.useState(
    () => jardinVacio && !avisoJardinAnimado,
  );

  const registrarTamanoDisponible = React.useCallback(
    ({ nativeEvent: { layout } }) => {
      setTamanoDisponible((actuales) =>
        actuales.width === layout.width && actuales.height === layout.height
          ? actuales
          : { width: layout.width, height: layout.height },
      );
    },
    [],
  );

  // Al volver a la pestaña, sincroniza plantas y ubicaciones con la API.
  useFocusEffect(
    React.useCallback(() => {
      let activa = true;

      const sincronizarJardin = async () => {
        setSincronizandoJardin(true);
        setAsignaciones({});
        setFloresPlantadas([]);
        setRecuerdosApi([]);
        setErrorAlmacenamiento("");

        try {
          const session = await getAuthSession();
          if (!session) {
            throw new Error("Inicia sesión para cargar tu jardín.");
          }

          const [keepsakes, flowers] = await Promise.all([
            listKeepsakes(session.token),
            listFlowers(),
          ]);
          if (!activa) return;

          const flowersById = new Map(
            flowers.map((flower) => [
              String(flower._id ?? flower.id),
              flower,
            ]),
          );
          const mappedKeepsakes = keepsakes.map((keepsake) =>
            mapApiKeepsake(keepsake, flowersById),
          );
          const plants = mappedKeepsakes.filter(
            (keepsake) => keepsake.location === "garden",
          );
          const gardenAssignments = Object.fromEntries(
            plants
              .filter(
                (plant) =>
                  Number.isInteger(plant.placement?.slot) &&
                  plant.placement.slot >= 1 &&
                  plant.placement.slot <= VALID_CELLS.length,
              )
              .map((plant) => [
                getPlantId(plant),
                VALID_CELLS[plant.placement.slot - 1],
              ]),
          );

          setRecuerdosApi(mappedKeepsakes);
          setFloresPlantadas(plants);
          setAsignaciones(gardenAssignments);
          setSincronizandoJardin(false);
        } catch (error) {
          if (!activa) return;

          const mensaje =
            error instanceof Error
              ? error.message
              : "Intenta volver a abrir la pestaña Jardín.";
          setFloresPlantadas([]);
          setRecuerdosApi([]);
          setErrorAlmacenamiento(mensaje);
          setSincronizandoJardin(false);
          Alert.alert("No se pudo sincronizar el jardín", mensaje);
        }
      };

      void sincronizarJardin();
      return () => {
        activa = false;
      };
    }, [listFlowers, listKeepsakes]),
  );

  const cerrarDialogoPlantacion = () => {
    router.setParams({ plantId: undefined, plantTitle: undefined });
  };

  const plantarEnCelda = async (celdaElegida = null) => {
    if (!idPlantaPendiente || sincronizandoJardin || plantacionEnCurso) return;

    setPlantacionEnCurso(true);
    try {
      const session = await getAuthSession();
      if (!session) {
        throw new Error("Tu sesión expiró. Inicia sesión nuevamente.");
      }

      const keepsake = recuerdosApi.find(
        (recuerdo) =>
          String(recuerdo.id) === idPlantaPendiente &&
          recuerdo.location === "inventory",
      );
      if (!keepsake) {
        throw new Error(
          "El recuerdo ya no está en el inventario. Vuelve a cargarlo e inténtalo nuevamente.",
        );
      }

      const ocupadas = new Set(
        recuerdosApi
          .filter((recuerdo) => recuerdo.location === "garden")
          .map((recuerdo) => recuerdo.placement?.slot)
          .filter(
            (slot) =>
              Number.isInteger(slot) &&
              slot >= 1 &&
              slot <= VALID_CELLS.length,
          )
          .map((slot) => getCellKey(VALID_CELLS[slot - 1])),
      );
      const libres = VALID_CELLS.filter(
        (celda) => !ocupadas.has(getCellKey(celda)),
      );
      const destino = celdaElegida
        ? libres.find(
            (celda) => getCellKey(celda) === getCellKey(celdaElegida),
          )
        : getRandomCell(libres);

      if (!destino) {
        Alert.alert(
          "El jardín está lleno",
          "No quedan espacios libres para plantar otra flor.",
        );
        return;
      }

      const slot = VALID_CELLS.findIndex(
        (celda) => getCellKey(celda) === getCellKey(destino),
      ) + 1;
      const planted = await plantKeepsake(
        session.token,
        idPlantaPendiente,
        slot,
      );
      const plantedKeepsake = {
        ...keepsake,
        ...planted,
        location: "garden",
        placement: planted.placement ?? { slot },
        enHogar: false,
        enJardin: true,
      };
      const updatedKeepsakes = recuerdosApi.map((recuerdo) =>
        String(recuerdo.id) === idPlantaPendiente
          ? plantedKeepsake
          : recuerdo,
      );

      setRecuerdosApi(updatedKeepsakes);
      setFloresPlantadas(
        updatedKeepsakes.filter((recuerdo) => recuerdo.location === "garden"),
      );
      setAsignaciones((actuales) => ({
        ...actuales,
        [idPlantaPendiente]: destino,
      }));
      setErrorAlmacenamiento("");
      cerrarDialogoPlantacion();
    } catch (error) {
      const mensaje =
        error instanceof Error
          ? error.message
          : "Intenta volver a abrir la pestaña Jardín.";
      setErrorAlmacenamiento(mensaje);
      Alert.alert("No se pudo sincronizar el jardín", mensaje);
    } finally {
      setPlantacionEnCurso(false);
    }
  };

  const plantarAleatoriamente = () => plantarEnCelda();

  React.useEffect(() => {
    if (animarAviso) avisoJardinAnimado = true;
  }, [animarAviso]);

  const anchoEscena =
    tamanoDisponible.width > 0 && tamanoDisponible.height > 0
      ? Math.max(
          tamanoDisponible.width,
          tamanoDisponible.height * SCENE_ASPECT,
        )
      : 0;
  const altoEscena = anchoEscena > 0 ? anchoEscena / SCENE_ASPECT : 0;
  const izquierdaEscena = (tamanoDisponible.width - anchoEscena) / 2;
  const arribaEscena = tamanoDisponible.height - altoEscena;

  const plantasVisibles = floresPlantadas.slice(0, VALID_CELLS.length);
  const celdasValidas = new Set(
    VALID_CELLS.map(([col, fila]) => `${col},${fila}`),
  );
  const celdasOcupadas = new Set(
    Object.values(asignaciones).map(([col, fila]) => `${col},${fila}`),
  );

  return (
    <SafeAreaView className="flex-1 bg-[#4A2F21]" edges={["top"]}>
      <StatusBar style="dark" />
      <View style={styles.sceneStage} onLayout={registrarTamanoDisponible}>
        {tamanoDisponible.width > 0 ? (
          <ImageBackground
            source={BACKGROUND_IMAGE}
            resizeMode="stretch"
            imageStyle={PIXELATED_STYLE}
            fadeDuration={0}
            style={[
              styles.scene,
              {
                width: anchoEscena,
                height: altoEscena,
                left: izquierdaEscena,
                top: arribaEscena,
              },
            ]}
          >
            {VALID_CELLS.map((celda) => {
              const [col, fila] = celda;
              const clave = getCellKey(celda);
              const { x, y } = cellToPercent(celda);
              const anchoPuesto = (anchoEscena * 34) / SCENE_WIDTH;
              const altoPuesto = (altoEscena * 36) / SCENE_HEIGHT;

              const slotPosition = {
                left: `${x * 100}%`,
                top: `${y * 100}%`,
              };

              if (celdasOcupadas.has(clave)) {
                return (
                  <PuestoOcupado
                    key={clave}
                    width={anchoPuesto}
                    height={altoPuesto}
                    pointerEvents="none"
                    style={[
                      styles.slot,
                      {
                        ...slotPosition,
                        marginLeft: -anchoPuesto / 2,
                        marginTop: -altoPuesto,
                      },
                    ]}
                  />
                );
              }

              if (!dialogoPlantacionVisible) return null;

              const anchoObjetivo = Math.max(anchoPuesto, 44);
              const altoObjetivo = Math.max(altoPuesto, 44);

              return (
                <Pressable
                  key={clave}
                  accessibilityRole="button"
                  accessibilityLabel={`Plantar en el puesto ${col + 1}, ${fila + 1}`}
                  accessibilityState={{
                    disabled: sincronizandoJardin || plantacionEnCurso,
                  }}
                  disabled={sincronizandoJardin || plantacionEnCurso}
                  onPress={() => plantarEnCelda(celda)}
                  style={[
                    styles.slotTouchTarget,
                    {
                      ...slotPosition,
                      width: anchoObjetivo,
                      height: altoObjetivo,
                      marginLeft: -anchoObjetivo / 2,
                      marginTop: -(altoPuesto + altoObjetivo) / 2,
                    },
                  ]}
                >
                  <PuestoLibre width={anchoPuesto} height={altoPuesto} />
                </Pressable>
              );
            })}
            {plantasVisibles.map((flor, index) => {
              const id = getPlantId(flor, index);
              const celda = asignaciones[id];
              const source = flor.spriteSheet ?? flor.image;
              if (!celda || !source) return null;

              const { x, y } = cellToPercent(celda);
              const anchoPlanta = (anchoEscena * PLANT_WIDTH_PCT) / 100;
              const anchoMacetaVisible = anchoPlanta * POT_WIDTH_RATIO;
              const altoMacetaVisible = anchoMacetaVisible;
              const anchoMarcoMaceta =
                anchoMacetaVisible / POT_VISIBLE_SIZE_RATIO;
              const altoMarcoMaceta =
                altoMacetaVisible / POT_VISIBLE_SIZE_RATIO;
              const anchoFlorVisible = anchoPlanta * FLOWER_WIDTH_RATIO;
              let vistaFlor;
              let altoFlor;
              let anchoMarcoFlor;
              let anchoFrameFlor;

              if (flor.spriteSheet) {
                const spriteSheet = resolveImageSource(flor.spriteSheet);
                anchoFrameFlor = (spriteSheet?.width ?? 1024) / 4;
                const altoFrame = (spriteSheet?.height ?? 512) / 2;

                // Escala el frame para que su área visible, no el padding,
                // alcance FLOWER_WIDTH_RATIO del ancho total de la planta.
                anchoMarcoFlor =
                  anchoFlorVisible / FLOWER_VISIBLE_WIDTH_RATIO;
                altoFlor = anchoMarcoFlor * (altoFrame / anchoFrameFlor);
              } else {
                const imageInfo = resolveImageSource(source);
                const ratio =
                  imageInfo?.width && imageInfo?.height
                    ? imageInfo.height / imageInfo.width
                    : 1;
                anchoMarcoFlor = anchoFlorVisible;
                altoFlor = anchoMarcoFlor * ratio;
              }

              const solapamiento = altoMacetaVisible * FLOWER_OVERLAP;
              const altoPlanta =
                altoFlor + altoMacetaVisible - solapamiento;

              if (flor.spriteSheet) {
                vistaFlor = (
                  <SpriteAnimado
                    source={flor.spriteSheet}
                    columnas={4}
                    filas={2}
                    totalFrames={8}
                    inicio={0}
                    fin={7}
                    fps={8}
                    loop
                    pausaEntre={[5000, 12000]}
                    retraso={[1800, 6500]}
                    frameAntes={7}
                    frameDespues={7}
                    escala={anchoMarcoFlor / anchoFrameFlor}
                    accessibilityLabel={`${flor.title ?? "Flor"} plantada`}
                    style={[
                      styles.flower,
                      {
                        left:
                          (anchoPlanta - anchoMarcoFlor) / 2 -
                          anchoMarcoFlor *
                            FLOWER_VISIBLE_CENTER_OFFSET_RATIO,
                        top: 0,
                        width: anchoMarcoFlor,
                        height: altoFlor,
                      },
                    ]}
                  />
                );
              } else {
                vistaFlor = (
                  <Image
                    source={source}
                    resizeMode="contain"
                    fadeDuration={0}
                    accessibilityLabel={`${flor.title ?? "Flor"} plantada`}
                    style={[
                      styles.flower,
                      {
                        left: (anchoPlanta - anchoMarcoFlor) / 2,
                        top: 0,
                        width: anchoMarcoFlor,
                        height: altoFlor,
                      },
                      PIXELATED_STYLE,
                    ]}
                  />
                );
              }

              return (
                <View
                  key={id}
                  style={[
                    styles.plant,
                    {
                      width: anchoPlanta,
                      height: altoPlanta,
                      left: `${x * 100}%`,
                      top: `${y * 100}%`,
                      marginLeft: -anchoPlanta / 2,
                      marginTop: -altoPlanta,
                    },
                  ]}
                >
                  <Image
                    source={POT_IMAGE}
                    resizeMode="stretch"
                    fadeDuration={0}
                    pointerEvents="none"
                    style={[
                      styles.pot,
                      {
                        width: anchoMarcoMaceta,
                        height: altoMarcoMaceta,
                        left: (anchoPlanta - anchoMarcoMaceta) / 2,
                        bottom:
                          -(altoMarcoMaceta *
                            POT_VISIBLE_BOTTOM_PADDING_RATIO),
                      },
                      PIXELATED_STYLE,
                    ]}
                  />
                  {vistaFlor}
                </View>
              );
            })}
            {DEBUG_GRID ? (
              <Svg
                pointerEvents="none"
                width="100%"
                height="100%"
                viewBox={`0 0 ${COLS} ${ROWS}`}
                preserveAspectRatio="none"
                style={styles.debugGrid}
              >
                {Array.from({ length: COLS * ROWS }, (_, index) => {
                  const col = index % COLS;
                  const fila = Math.floor(index / COLS);
                  const esValida = celdasValidas.has(`${col},${fila}`);

                  return (
                    <React.Fragment key={`${col},${fila}`}>
                      <Rect
                        x={col}
                        y={fila}
                        width={1}
                        height={1}
                        fill={esValida ? "rgba(40, 210, 80, 0.38)" : "transparent"}
                        stroke={esValida ? "#B4FF50" : "#FF50DC"}
                        strokeWidth={0.035}
                      />
                      <Rect
                        x={col + 0.3}
                        y={fila + 0.36}
                        width={0.4}
                        height={0.28}
                        rx={0.04}
                        fill="rgba(0, 0, 0, 0.82)"
                      />
                      <SvgText
                        x={col + 0.5}
                        y={fila + 0.56}
                        fill="#FFFFFF"
                        fontSize={0.19}
                        fontWeight="bold"
                        textAnchor="middle"
                      >
                        {index + 1}
                      </SvgText>
                    </React.Fragment>
                  );
                })}
              </Svg>
            ) : null}
            {errorAlmacenamiento ? (
              <View style={styles.errorNotice}>
                <Text style={styles.errorText}>
                  No se pudo guardar la distribución: {errorAlmacenamiento}
                </Text>
              </View>
            ) : null}
          </ImageBackground>
        ) : null}
        {jardinVacio && !dialogoPlantacionVisible ? (
          <Animated.View
            entering={animarAviso ? entradaAvisoJardin : undefined}
            style={styles.noticeContainer}
          >
            <View style={styles.noticeCard}>
              <Aviso
                titulo="Tu jardín está vacío"
                cuerpo="Planta flores desde tu inventario para verlas crecer aquí."
                botones={[
                  {
                    label: "Ir al inventario",
                    onPress: () => router.push("/inventario"),
                  },
                ]}
              />
            </View>
          </Animated.View>
        ) : null}
        {dialogoPlantacionVisible ? (
          <View pointerEvents="box-none" style={styles.plantDialogLayer}>
            <View accessibilityViewIsModal style={styles.plantDialog}>
              <Text style={styles.plantDialogTitle}>
                PLANTAR {(tituloPlantaPendiente ?? "FLOR").toUpperCase()}
              </Text>
              <Text style={styles.plantDialogBody}>
                Elige un espacio en la estantería.
              </Text>
              <View style={styles.plantDialogButtons}>
                <View style={styles.randomButton}>
                  <Button
                    disabled={sincronizandoJardin || plantacionEnCurso}
                    label="PLANTAR ALEATORIAMENTE"
                    onPress={plantarAleatoriamente}
                    size="compact"
                    variant="primary"
                  />
                </View>
                <View style={styles.cancelButton}>
                  <Button
                    disabled={plantacionEnCurso}
                    label="CANCELAR"
                    onPress={cerrarDialogoPlantacion}
                    size="compact"
                    variant="neutral"
                  />
                </View>
              </View>
            </View>
          </View>
        ) : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  sceneStage: {
    flex: 1,
    backgroundColor: "#4A2F21",
    overflow: "hidden",
  },
  scene: {
    position: "absolute",
    overflow: "hidden",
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
  plantDialogLayer: {
    position: "absolute",
    top: 12,
    left: 0,
    right: 0,
    zIndex: 30,
    alignItems: "center",
  },
  plantDialog: {
    width: "88%",
    maxWidth: 360,
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderWidth: 2,
    borderColor: Colores.marronOscuro,
    borderRadius: 3,
    backgroundColor: Colores.superficie,
  },
  plantDialogTitle: {
    ...EstilosTexto.cardTitulo,
    color: Colores.marronOscuro,
    fontSize: 13,
    textAlign: "center",
  },
  plantDialogBody: {
    ...EstilosTexto.meta,
    color: Colores.marronTexto,
    marginTop: 7,
    marginBottom: 9,
    textAlign: "center",
  },
  plantDialogButtons: {
    width: "100%",
    flexDirection: "row",
    gap: 8,
  },
  randomButton: {
    flex: 1.35,
  },
  cancelButton: {
    flex: 1,
  },
  plant: {
    position: "absolute",
    overflow: "visible",
  },
  slot: {
    position: "absolute",
    zIndex: 0,
  },
  slotTouchTarget: {
    position: "absolute",
    zIndex: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  pot: {
    position: "absolute",
    zIndex: 1,
  },
  flower: {
    position: "absolute",
    zIndex: 2,
  },
  debugGrid: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 20,
  },
  errorNotice: {
    position: "absolute",
    top: 12,
    left: 12,
    right: 12,
    zIndex: 20,
    padding: 8,
    backgroundColor: "rgba(74, 47, 33, 0.94)",
    borderWidth: 1,
    borderColor: "#F4B99A",
  },
  errorText: {
    color: "#FFF3D6",
    fontSize: 12,
    textAlign: "center",
  },
});
