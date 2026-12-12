import { useCallback, useEffect, useRef } from "react";
import { Image } from "react-native";
import {
  useAnimatedStyle,
  useFrameCallback,
  useSharedValue,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

function medirHoja(source, anchoHoja, altoHoja) {
  if (anchoHoja && altoHoja) return { ancho: anchoHoja, alto: altoHoja };
  const info =
    typeof source === "number" ? Image.resolveAssetSource(source) : source;
  if (!info?.width || !info?.height) {
    if (__DEV__) {
      console.warn(
        "useSpriteAnimacion: no se pudo leer el tamaño de la hoja. Pasa anchoHoja y altoHoja.",
      );
    }
    return { ancho: 1, alto: 1 };
  }
  return { ancho: info.width, alto: info.height };
}

function aRango(valor) {
  if (Array.isArray(valor)) return [valor[0] ?? 0, valor[1] ?? valor[0] ?? 0];
  return [valor ?? 0, valor ?? 0];
}

export function useSpriteAnimacion({
  source,
  columnas,
  filas = 1,
  totalFrames,
  inicio = 0,
  fin,
  fps = 8,
  loop = true,
  pausaEntre,
  retraso,
  frameAntes,
  frameDespues,
  reproduciendo = true,
  velocidad = 1,
  desfase = 0,
  escala = 1,
  anchoHoja,
  altoHoja,
  onFin,
}) {
  const hoja = medirHoja(source, anchoHoja, altoHoja);
  const total = totalFrames ?? columnas * filas;
  const ultimo = Math.min(fin ?? total - 1, total - 1);
  const cantidad = Math.max(1, ultimo - inicio + 1);

  const [pausaMin, pausaMax] = aRango(pausaEntre);
  const [retrasoMin, retrasoMax] = aRango(retraso);
  const hayPausas = pausaMax > 0;
  const fotoAntes = frameAntes ?? inicio;
  const fotoDespues = frameDespues ?? (loop ? inicio : inicio + cantidad - 1);

  const anchoFrame = Math.round((hoja.ancho / columnas) * escala);
  const altoFrame = Math.round((hoja.alto / filas) * escala);
  const anchoHojaPx = anchoFrame * columnas;
  const altoHojaPx = altoFrame * filas;

  const transcurrido = useSharedValue(0);
  const frameActual = useSharedValue(retrasoMax > 0 ? fotoAntes : inicio);
  const terminado = useSharedValue(false);
  const enReposo = useSharedValue(false);
  const espera = useSharedValue(0);
  const fpsSV = useSharedValue(fps);
  const velocidadSV = useSharedValue(velocidad);
  const cantidadSV = useSharedValue(cantidad);
  const inicioSV = useSharedValue(inicio);
  const loopSV = useSharedValue(loop);
  const pausaMinSV = useSharedValue(pausaMin);
  const pausaMaxSV = useSharedValue(pausaMax);
  const fotoDespuesSV = useSharedValue(fotoDespues);

  const onFinRef = useRef(onFin);
  useEffect(() => {
    onFinRef.current = onFin;
  }, [onFin]);
  const avisarFin = useCallback(() => onFinRef.current?.(), []);

  const bucle = useFrameCallback((frame) => {
    "worklet";
    if (terminado.value) return;
    const dt = frame.timeSincePreviousFrame ?? 0;

    if (enReposo.value) {
      espera.value -= dt;
      if (espera.value > 0) return;
      enReposo.value = false;
      transcurrido.value = 0;
    }

    transcurrido.value += dt * velocidadSV.value;
    let pasos = Math.floor((transcurrido.value / 1000) * fpsSV.value);
    const n = cantidadSV.value;

    if (pasos >= n) {
      if (!loopSV.value) {
        terminado.value = true;
        frameActual.value = fotoDespuesSV.value;
        scheduleOnRN(avisarFin);
        return;
      }
      if (pausaMaxSV.value > 0) {
        enReposo.value = true;
        espera.value =
          pausaMinSV.value +
          Math.random() * (pausaMaxSV.value - pausaMinSV.value);
        frameActual.value = fotoDespuesSV.value;
        return;
      }
      pasos = pasos % n;
    }

    const siguiente = inicioSV.value + pasos;
    if (frameActual.value !== siguiente) frameActual.value = siguiente;
  }, false);

  useEffect(() => {
    fpsSV.value = fps;
    velocidadSV.value = velocidad;
    loopSV.value = loop;
    pausaMinSV.value = pausaMin;
    pausaMaxSV.value = pausaMax;
    fotoDespuesSV.value = fotoDespues;
  }, [
    fps, velocidad, loop, pausaMin, pausaMax, fotoDespues,
    fpsSV, velocidadSV, loopSV, pausaMinSV, pausaMaxSV, fotoDespuesSV,
  ]);

  const preparar = useCallback(() => {
    const espInicial = retrasoMin + Math.random() * (retrasoMax - retrasoMin);
    terminado.value = false;
    inicioSV.value = inicio;
    cantidadSV.value = cantidad;
    if (espInicial > 0) {
      enReposo.value = true;
      espera.value = espInicial;
      transcurrido.value = 0;
      frameActual.value = fotoAntes;
    } else {
      enReposo.value = false;
      transcurrido.value = desfase;
      frameActual.value = inicio;
    }
  }, [
    retrasoMin, retrasoMax, desfase, inicio, cantidad, fotoAntes,
    terminado, inicioSV, cantidadSV, enReposo, espera, transcurrido, frameActual,
  ]);

  useEffect(() => {
    preparar();
  }, [preparar]);

  useEffect(() => {
    bucle.setActive(reproduciendo);
  }, [reproduciendo, bucle]);

  const estiloHoja = useAnimatedStyle(() => {
    const f = frameActual.value;
    const col = f % columnas;
    const fila = Math.floor(f / columnas);
    return {
      transform: [{ translateX: -col * anchoFrame }, { translateY: -fila * altoFrame }],
    };
  });

  const reproducir = useCallback(() => bucle.setActive(true), [bucle]);
  const pausar = useCallback(() => bucle.setActive(false), [bucle]);
  const reiniciar = useCallback(() => {
    preparar();
    bucle.setActive(true);
  }, [bucle, preparar]);

  return {
    anchoFrame,
    altoFrame,
    anchoHojaPx,
    altoHojaPx,
    estiloHoja,
    frameActual,
    hayPausas,
    reproducir,
    pausar,
    reiniciar,
  };
}
