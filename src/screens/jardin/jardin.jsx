import React from "react";
import {
  Alert,
  Image,
  ImageBackground,
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, useRouter } from "expo-router";
import Animated, { SlideInUp } from "react-native-reanimated";
import Svg, { Rect, Text as SvgText } from "react-native-svg";

import Aviso from "../../components/Aviso";
import { getCurrentMockMemories, getCurrentMockUser } from "../../data/mockData";
import SpriteAnimado from "../../components/SpriteAnimado";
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
import {
  readGardenAssignments,
  reconcileGardenAssignments,
  writeGardenAssignments,
} from "../../data/gardenAssignments";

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

export default function JardinScreen() {
  const router = useRouter();
  const [floresPlantadas, setFloresPlantadas] = React.useState(() => [
    ...getCurrentMockMemories().filter((memory) => memory.enJardin === true),
  ]);
  const jardinVacio = floresPlantadas.length === 0;
  const [asignaciones, setAsignaciones] = React.useState({});
  const [errorAlmacenamiento, setErrorAlmacenamiento] = React.useState("");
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

  // Al volver a la pestaña, reconcilia altas y bajas con las celdas guardadas.
  useFocusEffect(
    React.useCallback(() => {
      let activa = true;

      const sincronizarJardin = async () => {
        setAsignaciones({});
        setErrorAlmacenamiento("");
        const usuario = getCurrentMockUser();
        if (!usuario) {
          setFloresPlantadas([]);
          setAsignaciones({});
          return;
        }

        try {
          const guardadas = await readGardenAssignments(usuario.id);
          if (!activa) return;

          const plantas = getCurrentMockMemories().filter(
            (memory) => memory.enJardin === true,
          );
          const plantasVisibles = plantas.slice(0, VALID_CELLS.length);
          const ids = plantasVisibles.map(getPlantId);
          const actualizadas = reconcileGardenAssignments(ids, guardadas);

          setFloresPlantadas(plantas);
          setAsignaciones(actualizadas);
          setErrorAlmacenamiento("");
          await writeGardenAssignments(usuario.id, actualizadas);
        } catch (error) {
          if (!activa) return;

          const mensaje =
            error instanceof Error
              ? error.message
              : "Intenta volver a abrir la pestaña Jardín.";
          setErrorAlmacenamiento(mensaje);
          Alert.alert("No se pudo guardar el jardín", mensaje);
        }
      };

      void sincronizarJardin();
      return () => {
        activa = false;
      };
    }, []),
  );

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
                const spriteSheet = Image.resolveAssetSource(flor.spriteSheet);
                anchoFrameFlor = (spriteSheet?.width ?? 1024) / 4;
                const altoFrame = (spriteSheet?.height ?? 512) / 2;

                // Escala el frame para que su área visible, no el padding,
                // alcance FLOWER_WIDTH_RATIO del ancho total de la planta.
                anchoMarcoFlor =
                  anchoFlorVisible / FLOWER_VISIBLE_WIDTH_RATIO;
                altoFlor = anchoMarcoFlor * (altoFrame / anchoFrameFlor);
              } else {
                const imageInfo =
                  typeof source === "number"
                    ? Image.resolveAssetSource(source)
                    : source;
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
        {jardinVacio ? (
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
  plant: {
    position: "absolute",
    overflow: "visible",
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
