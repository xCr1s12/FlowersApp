import React, { useEffect, useRef, useState } from "react";
import {
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import JARRON from "../assets/maceta/spriteJarron.png";
import { Colores, EstilosTexto } from "../constants/tema";

const ANCHO = 512;
const ALTO = 640;
const SUELO = 590;
const CENTRO = 256;
const COLUMNAS_JARRON = 4;
const FILAS_JARRON = 4;
const CUADRO_JARRON = 512;
const CUADRO_FLOR = 256;
const COLUMNAS_FLOR = 4;
const FILAS_FLOR = 2;
const PROFUNDIDAD_FLOR = 70;
const PIXELADO =
  Platform.OS === "web" ? { imageRendering: "pixelated" } : undefined;
const CUADROS_JARRON = [
  { width: 180, height: 233, x: 172, y: 50 },
  { width: 172, height: 230, x: 172, y: 109 },
  { width: 176, height: 237, x: 172, y: 161 },
  { width: 177, height: 236, x: 173, y: 202 },
  { width: 177, height: 236, x: 173, y: 181 },
  { width: 166, height: 251, x: 173, y: 196 },
  { width: 180, height: 270, x: 167, y: 198 },
  { width: 172, height: 251, x: 167, y: 227 },
  { width: 174, height: 257, x: 165, y: 220 },
  { width: 165, height: 250, x: 173, y: 232 },
  { width: 225, height: 196, x: 143, y: 286 },
  { width: 167, height: 255, x: 173, y: 191 },
  { width: 181, height: 256, x: 166, y: 178 },
  { width: 176, height: 258, x: 164, y: 212 },
  { width: 166, height: 252, x: 173, y: 237 },
  { width: 165, height: 257, x: 173, y: 232 },
];
const PASOS = [
  ...Array.from({ length: 8 }, (_, index) => {
    const inicio = index / 8;
    const fin = (index + 1) / 8;
    return [index, 0.09, 430 * (1 - inicio * inicio), 430 * (1 - fin * fin)];
  }),
  [10, 0.14, 0, 0],
  [11, 0.1, 0, 45],
  [12, 0.1, 45, 45],
  [13, 0.1, 45, 0],
  [9, 0.1, 0, 0],
  [8, 0.08, 0, 0],
];
const FIN_JARRON = PASOS.reduce((total, paso) => total + paso[1], 0);
const INICIO_FLOR = FIN_JARRON + 0.25;
const CAIDA_FLOR = 0.75;
const DURACION = INICIO_FLOR + CAIDA_FLOR + 0.14;

function calcularEstado(t, florDisponible) {
  let acumulado = 0;
  let cuadro = 15;
  let altura = 0;

  for (const [indice, duracion, desde, hasta] of PASOS) {
    if (t < acumulado + duracion) {
      cuadro = indice;
      altura = desde + ((hasta - desde) * (t - acumulado)) / duracion;
      break;
    }
    acumulado += duracion;
  }

  const impacto = t - INICIO_FLOR - CAIDA_FLOR;
  if (impacto > 0 && impacto < 0.12) cuadro = 10;

  const marcoJarron = CUADROS_JARRON[cuadro];
  const base = SUELO - altura + (cuadro >= 14 ? 10 : 0);
  const estado = { cuadro, base, marcoJarron, flor: null };

  if (florDisponible && t >= INICIO_FLOR) {
    const progreso = Math.min((t - INICIO_FLOR) / CAIDA_FLOR, 1);
    const boca = base - marcoJarron.height + 28;
    const duracionCuadro = progreso < 1 ? 0.09 : 0.18;

    estado.flor = {
      cuadro:
        Math.floor((t - INICIO_FLOR) / duracionCuadro) %
        (COLUMNAS_FLOR * FILAS_FLOR),
      abajo:
        -10 +
        (boca + PROFUNDIDAD_FLOR + 10) * progreso * progreso,
      recorte: progreso > 0.7 ? boca : ALTO,
    };
  }

  return estado;
}

function SpriteRecortado({
  source,
  columnas,
  filas,
  anchoCuadro,
  altoCuadro,
  cuadro,
  escala,
  recorte,
  centroX,
  abajo,
}) {
  const columna = cuadro % columnas;
  const fila = Math.floor(cuadro / columnas);

  return (
    <View
      pointerEvents="none"
      style={[
        styles.spriteViewport,
        {
          left: (centroX - recorte.width / 2) * escala,
          top: (abajo - recorte.height) * escala,
          width: recorte.width * escala,
          height: recorte.height * escala,
        },
      ]}
    >
      <Image
        source={source}
        resizeMode="stretch"
        fadeDuration={0}
        style={[
          styles.spriteSheet,
          {
            width: columnas * anchoCuadro * escala,
            height: filas * altoCuadro * escala,
            left: -(columna * anchoCuadro + (recorte.x ?? 0)) * escala,
            top: -(fila * altoCuadro + (recorte.y ?? 0)) * escala,
          },
          PIXELADO,
        ]}
      />
    </View>
  );
}

function Control({ label, onPress, disabled = false }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      className="active:opacity-[0.8]"
      style={[styles.control, disabled && styles.controlDisabled]}
    >
      <Text style={styles.controlLabel}>{label}</Text>
    </Pressable>
  );
}

export default function JarronRecibimiento({
  flor,
  tituloFlor,
  avisoFlor = "",
  t,
  onVerInventario,
  onEscanearOtro,
}) {
  const { width: anchoPantalla, height: altoPantalla } = useWindowDimensions();
  const anchoEscena = Math.min(
    anchoPantalla * 0.94,
    440,
    Math.max(220, (altoPantalla - 300) / (ALTO / ANCHO)),
  );
  const escala = anchoEscena / ANCHO;
  const altoEscena = ALTO * escala;
  const [tiempo, setTiempo] = useState(0);
  const tiempoRef = useRef(0);
  const [pausada, setPausada] = useState(false);
  const [velocidad, setVelocidad] = useState(1);
  const [reinicio, setReinicio] = useState(0);
  const estado = calcularEstado(tiempo, Boolean(flor?.source));
  const animacionTerminada = tiempo >= DURACION;

  useEffect(() => {
    if (pausada || tiempoRef.current >= DURACION) return undefined;

    let frameId;
    let anterior = null;
    const avanzar = (ahora) => {
      if (anterior === null) anterior = ahora;
      const delta = (Math.min(ahora - anterior, 50) / 1000) * velocidad;
      anterior = ahora;
      const siguiente = Math.min(DURACION, tiempoRef.current + delta);
      tiempoRef.current = siguiente;
      setTiempo(siguiente);
      if (siguiente < DURACION) frameId = requestAnimationFrame(avanzar);
    };

    frameId = requestAnimationFrame(avanzar);
    return () => cancelAnimationFrame(frameId);
  }, [pausada, reinicio, velocidad]);

  const repetir = () => {
    tiempoRef.current = 0;
    setTiempo(0);
    setPausada(false);
    setReinicio((actual) => actual + 1);
  };

  const cambiarVelocidad = (delta) => {
    setVelocidad((actual) =>
      Math.min(2, Math.max(0.2, Math.round((actual + delta) * 10) / 10)),
    );
  };

  const etiquetaVelocidad = `${velocidad.toFixed(1).replace(/\.0$/, "")}×`;

  return (
    <SafeAreaView style={styles.screen} edges={["bottom"]}>
      <View style={styles.heading}>
        <Text style={styles.title}>{t("scanner.successTitle")}</Text>
        <Text style={styles.subtitle} numberOfLines={1}>
          {tituloFlor || t("scanner.inventoryFallbackTitle")}
        </Text>
      </View>

      <View
        accessible
        accessibilityLabel={t("scanner.animation.sceneAccessibilityLabel")}
        style={[
          styles.scene,
          { width: anchoEscena, height: altoEscena },
        ]}
      >
        <SpriteRecortado
          source={JARRON}
          columnas={COLUMNAS_JARRON}
          filas={FILAS_JARRON}
          anchoCuadro={CUADRO_JARRON}
          altoCuadro={CUADRO_JARRON}
          cuadro={estado.cuadro}
          escala={escala}
          recorte={estado.marcoJarron}
          centroX={CENTRO}
          abajo={estado.base}
        />
        {estado.flor ? (
          <View
            pointerEvents="none"
            style={[
              styles.florClip,
              {
                width: anchoEscena,
                height: estado.flor.recorte * escala,
              },
            ]}
          >
            <SpriteRecortado
              source={flor.source}
              columnas={COLUMNAS_FLOR}
              filas={FILAS_FLOR}
              anchoCuadro={CUADRO_FLOR}
              altoCuadro={CUADRO_FLOR}
              cuadro={estado.flor.cuadro}
              escala={escala * 0.85}
              recorte={{
                x: 0,
                y: 0,
                width: CUADRO_FLOR,
                height: CUADRO_FLOR,
              }}
              centroX={CENTRO}
              abajo={estado.flor.abajo}
            />
          </View>
        ) : null}
      </View>

      <View style={styles.controls}>
        <Control
          label={t("scanner.animation.repeat")}
          onPress={repetir}
        />
        <Control
          label={t(
            pausada ? "scanner.animation.resume" : "scanner.animation.pause",
          )}
          onPress={() => setPausada((actual) => !actual)}
          disabled={animacionTerminada}
        />
      </View>

      <View style={styles.speedControls}>
        <Text style={styles.speedLabel}>{t("scanner.animation.speed")}</Text>
        <Control
          label="−"
          onPress={() => cambiarVelocidad(-0.1)}
          disabled={velocidad <= 0.2}
        />
        <Text accessibilityLiveRegion="polite" style={styles.speedValue}>
          {etiquetaVelocidad}
        </Text>
        <Control
          label="+"
          onPress={() => cambiarVelocidad(0.1)}
          disabled={velocidad >= 2}
        />
      </View>

      {avisoFlor ? (
        <Text style={styles.warning}>{avisoFlor}</Text>
      ) : null}

      {animacionTerminada ? (
        <View style={styles.resultActions}>
          <Control
            label={t("scanner.viewInventory")}
            onPress={onVerInventario}
          />
          <Control
            label={t("scanner.scanAnother")}
            onPress={onEscanearOtro}
          />
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: "center",
    justifyContent: "space-evenly",
    backgroundColor: "#F4EAD8",
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  heading: {
    maxWidth: "100%",
    alignItems: "center",
    gap: 4,
  },
  title: {
    ...EstilosTexto.subtitulo,
    color: Colores.marronOscuro,
    textAlign: "center",
  },
  subtitle: {
    ...EstilosTexto.cuerpo,
    color: Colores.marronTexto,
    textAlign: "center",
  },
  scene: {
    position: "relative",
    overflow: "hidden",
    borderRadius: 8,
    backgroundColor: "#FFFAF0",
  },
  spriteViewport: {
    position: "absolute",
    overflow: "hidden",
  },
  spriteSheet: {
    position: "absolute",
  },
  florClip: {
    position: "absolute",
    top: 0,
    left: 0,
    overflow: "hidden",
  },
  controls: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
  },
  speedControls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  speedLabel: {
    ...EstilosTexto.cuerpo,
    color: Colores.marronOscuro,
  },
  speedValue: {
    ...EstilosTexto.boton,
    minWidth: 42,
    color: Colores.marronOscuro,
    textAlign: "center",
  },
  control: {
    minHeight: 38,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: Colores.marronTexto,
    borderRadius: 6,
    backgroundColor: Colores.superficie,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  controlDisabled: {
    opacity: 0.45,
  },
  controlLabel: {
    ...EstilosTexto.boton,
    color: Colores.marronOscuro,
    textAlign: "center",
  },
  warning: {
    ...EstilosTexto.meta,
    color: Colores.aviso,
    textAlign: "center",
  },
  resultActions: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
  },
});
