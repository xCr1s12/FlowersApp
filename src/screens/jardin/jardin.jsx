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
import { useLocalSearchParams, useRouter } from "expo-router";
import Svg, { Rect, Text as SvgText } from "react-native-svg";

import Aviso from "../../components/Aviso";
import Button from "../../components/Button";
import LogoDialogo from "../../components/LogoDialogo";
import ParticulasFlor from "../../components/ParticulasFlor";
import SpriteAnimado from "../../components/SpriteAnimado";
import PuestoLibre from "../../assets/iconos-svg/inventario-y-jardin/puesto-libre.svg";
import PuestoOcupado from "../../assets/iconos-svg/inventario-y-jardin/puesto-ocupado.svg";
import { getGrowthFrameIndex } from "../../constants/crecimiento";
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
import useAppData from "../../context/AppDataContext";
import useKeepsakeApi from "../../hooks/useKeepsakeApi";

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
    growthSpriteSheet: flower?.growthSpriteUrl
      ? { uri: flower.growthSpriteUrl, width: 1024, height: 512 }
      : undefined,
    growthStage: keepsake.growthStage,
    imageResizeMode: flower?.imageResizeMode ?? "contain",
    accent: flower?.accentColor,
  };
}

export default function JardinScreen() {
  const router = useRouter();
  const { plantKeepsake } = useKeepsakeApi();
  const {
    recuerdos: recuerdosApiRaw,
    flores,
    inicializado,
    error: errorCarga,
    actualizarRecuerdo,
  } = useAppData();
  const { plantId, plantTitle } = useLocalSearchParams();
  const idPlantaPendiente = Array.isArray(plantId) ? plantId[0] : plantId;
  const tituloPlantaPendiente = Array.isArray(plantTitle)
    ? plantTitle[0]
    : plantTitle;
  const dialogoPlantacionVisible = Boolean(idPlantaPendiente);
  const floresById = React.useMemo(
    () => new Map(flores.map((flower) => [String(flower._id ?? flower.id), flower])),
    [flores],
  );
  const recuerdosApi = React.useMemo(
    () =>
      recuerdosApiRaw.map((keepsake) =>
        mapApiKeepsake(keepsake, floresById),
      ),
    [floresById, recuerdosApiRaw],
  );
  const floresPlantadas = React.useMemo(
    () => recuerdosApi.filter((keepsake) => keepsake.location === "garden"),
    [recuerdosApi],
  );
  const jardinVacio = inicializado && floresPlantadas.length === 0;
  const asignaciones = React.useMemo(
    () =>
      Object.fromEntries(
        floresPlantadas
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
      ),
    [floresPlantadas],
  );
  const [errorAlmacenamiento, setErrorAlmacenamiento] = React.useState("");
  const [rafagasParticulas, setRafagasParticulas] = React.useState([]);
  const siguienteRafagaId = React.useRef(0);
  const sincronizandoJardin = !inicializado;
  const [plantacionEnCurso, setPlantacionEnCurso] = React.useState(false);
  const [tamanoDisponible, setTamanoDisponible] = React.useState({
    width: 0,
    height: 0,
  });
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

  const cerrarDialogoPlantacion = () => {
    router.setParams({ plantId: undefined, plantTitle: undefined });
  };

  const desplegarParticulas = React.useCallback((plantId) => {
    const id = siguienteRafagaId.current;
    siguienteRafagaId.current += 1;
    setRafagasParticulas((rafagas) => [...rafagas, { id, plantId }]);
  }, []);
  const retirarRafaga = React.useCallback((id) => {
    setRafagasParticulas((rafagas) =>
      rafagas.filter((rafaga) => rafaga.id !== id),
    );
  }, []);

  const plantarEnCelda = async (celdaElegida = null) => {
    if (!idPlantaPendiente || sincronizandoJardin || plantacionEnCurso) return;

    setPlantacionEnCurso(true);
    try {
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
        idPlantaPendiente,
        slot,
      );
      const plantedKeepsake = {
        ...keepsake,
        ...planted,
        _id: planted._id ?? planted.id ?? keepsake.id,
        location: "garden",
        placement: planted.placement ?? { slot },
        enHogar: false,
        enJardin: true,
      };
      actualizarRecuerdo(plantedKeepsake);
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
              const spriteSheet = flor.growthSpriteSheet ?? flor.spriteSheet;
              const muestraFaseCrecimiento = Boolean(flor.growthSpriteSheet);
              const indiceFase = getGrowthFrameIndex(flor.growthStage);
              const source = spriteSheet ?? flor.image;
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

              if (spriteSheet) {
                const spriteSheetInfo = resolveImageSource(spriteSheet);
                anchoFrameFlor = (spriteSheetInfo?.width ?? 1024) / 4;
                const altoFrame = (spriteSheetInfo?.height ?? 512) / 2;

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

              if (spriteSheet) {
                vistaFlor = (
                  <SpriteAnimado
                    source={spriteSheet}
                    columnas={4}
                    filas={2}
                    totalFrames={8}
                    inicio={muestraFaseCrecimiento ? indiceFase : 0}
                    fin={muestraFaseCrecimiento ? indiceFase : 7}
                    fps={8}
                    loop={!muestraFaseCrecimiento}
                    pausaEntre={
                      muestraFaseCrecimiento ? undefined : [5000, 12000]
                    }
                    retraso={
                      muestraFaseCrecimiento ? undefined : [1800, 6500]
                    }
                    frameAntes={muestraFaseCrecimiento ? indiceFase : 7}
                    frameDespues={muestraFaseCrecimiento ? indiceFase : 7}
                    reproduciendo={!muestraFaseCrecimiento}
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
                <Pressable
                  key={id}
                  accessibilityRole="button"
                  accessibilityLabel={`Tocar ${flor.title ?? "flor"} para desplegar partículas`}
                  onPress={() => desplegarParticulas(id)}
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
                  {rafagasParticulas
                    .filter((rafaga) => rafaga.plantId === id)
                    .map((rafaga) => (
                      <ParticulasFlor
                        key={rafaga.id}
                        accent={flor.accent || "#F5C842"}
                        onComplete={() => retirarRafaga(rafaga.id)}
                        style={{
                          left: anchoPlanta / 2,
                          top: altoFlor * 0.32,
                        }}
                      />
                    ))}
                </Pressable>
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
            {errorCarga || errorAlmacenamiento ? (
              <View style={styles.errorNotice}>
                <Text style={styles.errorText}>
                  {errorCarga
                    ? `No se pudo cargar el jardín: ${errorCarga}`
                    : `No se pudo guardar la distribución: ${errorAlmacenamiento}`}
                </Text>
              </View>
            ) : null}
          </ImageBackground>
        ) : null}
        {jardinVacio && !dialogoPlantacionVisible ? (
          <View style={styles.noticeContainer}>
            <View style={styles.noticeCard}>
              <Aviso
                titulo="Tu jardín está vacío"
                cuerpo="Planta flores desde tu inventario para verlas crecer aquí."
                persist
                botones={[
                  {
                    label: "Ir al inventario",
                    onPress: () => router.push("/inventario"),
                  },
                ]}
              />
            </View>
          </View>
        ) : null}
        {dialogoPlantacionVisible ? (
          <View pointerEvents="box-none" style={styles.plantDialogLayer}>
            <View accessibilityViewIsModal style={styles.plantDialog}>
              <LogoDialogo />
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
