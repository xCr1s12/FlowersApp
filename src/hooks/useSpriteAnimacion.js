/* eslint-disable react-hooks/immutability -- Reanimated shared values are intentionally mutated. */
import { useCallback, useEffect, useRef } from "react";
import { Image } from "react-native";
import {
  useAnimatedStyle,
  useFrameCallback,
  useSharedValue,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

/**
 * Obtiene el tamaño en píxeles de la hoja de sprites.
 * Con `require()` se lee solo; con `{ uri }` hay que pasar anchoHoja/altoHoja.
 */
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

/** 2000 -> [2000, 2000]; [1000, 4000] -> [1000, 4000]; undefined -> [0, 0] */
function aRango(valor) {
  if (Array.isArray(valor)) return [valor[0] ?? 0, valor[1] ?? valor[0] ?? 0];
  return [valor ?? 0, valor ?? 0];
}

/**
 * Anima una hoja de sprites (sprite sheet) en forma de cuadrícula.
 *
 * Los frames se numeran de izquierda a derecha y de arriba abajo, desde 0.
 * El avance de frames ocurre en el hilo de UI: no provoca re-renders, así que
 * puedes tener muchas animaciones a la vez sin costo en el hilo de JS.
 *
 * Forma de la animación
 *  - loop=true, sin pausaEntre: se repite sin parar.
 *  - loop=false: se reproduce una vez y se queda en `frameDespues`.
 *  - loop=true + pausaEntre: se reproduce, descansa en `frameDespues` y repite
 *    (así la animación ocurre "de vez en cuando").
 *
 * @param {object}  opciones
 * @param {number|{uri:string}} opciones.source  require("...png") o { uri }
 * @param {number}  opciones.columnas            Frames por fila en la hoja
 * @param {number}  [opciones.filas=1]           Filas de la hoja
 * @param {number}  [opciones.totalFrames]       Si la última fila no está completa
 * @param {number}  [opciones.inicio=0]          Primer frame de la animación
 * @param {number}  [opciones.fin]               Último frame (incluido)
 * @param {number}  [opciones.fps=8]
 * @param {boolean} [opciones.loop=true]
 * @param {number|[number,number]} [opciones.pausaEntre]  ms de descanso entre
 *        repeticiones; con [min, max] se elige al azar cada vez
 * @param {number|[number,number]} [opciones.retraso]     ms de espera inicial
 *        antes de la primera reproducción (muestra `frameAntes`)
 * @param {number}  [opciones.frameAntes]        Imagen fija durante el retraso.
 *                                               Por defecto, el frame `inicio`
 * @param {number}  [opciones.frameDespues]      Imagen fija al terminar o entre
 *                                               pausas. Por defecto: el último
 *                                               frame si loop=false, o `inicio`
 *                                               si hay pausaEntre
 * @param {boolean} [opciones.reproduciendo=true]
 * @param {number}  [opciones.velocidad=1]       Multiplicador de fps
 * @param {number}  [opciones.desfase=0]         ms de adelanto de la primera
 *                                               reproducción (sin retraso)
 * @param {number}  [opciones.escala=1]          Usa tamaños enteros en pixel art
 * @param {number}  [opciones.anchoHoja]
 * @param {number}  [opciones.altoHoja]
 * @param {() => void} [opciones.onFin]          Solo se llama con loop=false
 */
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

  // Tamaño de un frame ya escalado y redondeado, para que no haya costuras.
  const anchoFrame = Math.round((hoja.ancho / columnas) * escala);
  const altoFrame = Math.round((hoja.alto / filas) * escala);
  const anchoHojaPx = anchoFrame * columnas;
  const altoHojaPx = altoFrame * filas;

  // Valores que lee el worklet (se mantienen al día con los props).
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

    // Descansando: se muestra la imagen fija hasta que se acabe la espera.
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

  // Deja la animación lista para empezar (con retraso, si lo hay).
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

  // Al cambiar de animación (otro rango de frames) se reinicia desde el principio.
  useEffect(() => {
    preparar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inicio, cantidad]);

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
