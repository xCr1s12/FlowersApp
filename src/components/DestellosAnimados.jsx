import { useEffect, useMemo, useRef } from "react";
import { StyleSheet } from "react-native";
import Animated, {
  Easing,
  ReduceMotion,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

import DestelloInventario from "../assets/iconos-svg/inventario-y-jardin/destello-inventario-1.svg";
import useAnimacionVisible from "../hooks/useAnimacionVisible";

const DURACION_CICLO_DESTELLO = 1200;
const OPACIDAD_MINIMA_DESTELLO = 0.25;
const SEMILLA_ALEATORIA = Math.floor(Math.random() * 2 ** 32);

function DestelloIntermitente({
  position,
  index,
  cantidad,
  reloj,
  size,
  activo,
}) {
  const translateY = useSharedValue(0);
  const parametrosAnimacion = useRef(null);
  const animacionIniciada = useRef(false);

  useEffect(() => {
    if (!activo) {
      cancelAnimation(translateY);
      return undefined;
    }

    if (!parametrosAnimacion.current) {
      const duracion = 2600 + Math.random() * 1000;
      parametrosAnimacion.current = {
        amplitud: 3 + Math.random() * 2,
        duracion,
        retraso: Math.random() * duracion,
      };
    }

    const { amplitud, duracion, retraso } = parametrosAnimacion.current;
    const animacion = withRepeat(
      withTiming(amplitud * 2, {
        duration: duracion,
        easing: Easing.inOut(Easing.sin),
        reduceMotion: ReduceMotion.System,
      }),
      -1,
      true,
      undefined,
      ReduceMotion.System,
    );

    if (animacionIniciada.current) {
      translateY.value = animacion;
    } else {
      translateY.value = -amplitud;
      translateY.value = withDelay(retraso, animacion);
      animacionIniciada.current = true;
    }

    return () => {
      cancelAnimation(translateY);
    };
  }, [activo, translateY]);

  const estiloAnimado = useAnimatedStyle(() => {
    const fase =
      (((reloj.value * cantidad - index) % cantidad) + cantidad) % cantidad;

    const intensidad =
      fase >= 1
        ? 1
        : fase < 0.5
          ? 1 - fase * 2
          : (fase - 0.5) * 2;
    const opacity =
      OPACIDAD_MINIMA_DESTELLO +
      intensidad * (1 - OPACIDAD_MINIMA_DESTELLO);

    return {
      opacity,
      transform: [{ translateY: translateY.value }],
    };
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.destello,
        { ...position, width: size, height: size },
        estiloAnimado,
      ]}
    >
      <DestelloInventario width={size} height={size} />
    </Animated.View>
  );
}

export default function DestellosAnimados({
  positions,
  size = 10,
}) {
  const animacionVisible = useAnimacionVisible();
  const reloj = useSharedValue(0);

  const ordenAleatorio = useMemo(() => {
    const indices = positions.map((_, index) => index);
    let semilla =
      (SEMILLA_ALEATORIA + positions.length * 1013904223) >>> 0;

    const siguienteAleatorio = () => {
      semilla = (semilla * 1664525 + 1013904223) >>> 0;
      return semilla / 2 ** 32;
    };

    for (let indice = indices.length - 1; indice > 0; indice -= 1) {
      const aleatorio = Math.floor(siguienteAleatorio() * (indice + 1));
      [indices[indice], indices[aleatorio]] = [
        indices[aleatorio],
        indices[indice],
      ];
    }

    const orden = indices.reduce((resultado, indice, prioridad) => {
      resultado[indice] = prioridad;
      return resultado;
    }, []);

    return orden;
  }, [positions]);

  useEffect(() => {
    if (!animacionVisible || positions.length === 0) {
      cancelAnimation(reloj);
      return undefined;
    }

    reloj.value = withRepeat(
      withTiming(1, {
        duration: positions.length * DURACION_CICLO_DESTELLO,
        easing: Easing.linear,
        reduceMotion: ReduceMotion.System,
      }),
      -1,
    );

    return () => cancelAnimation(reloj);
  }, [animacionVisible, positions.length, reloj]);

  return (
    <>
      {positions.map((position, index) => (
        <DestelloIntermitente
          key={`destello-${index}`}
          position={position}
          index={ordenAleatorio[index]}
          cantidad={positions.length}
          reloj={reloj}
          size={size}
          activo={animacionVisible}
        />
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  destello: {
    position: "absolute",
  },
});
