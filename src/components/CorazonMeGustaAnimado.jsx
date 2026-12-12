import { useEffect, useRef } from "react";
import Animated, {
  Easing,
  ReduceMotion,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from "react-native-reanimated";

import CorazonContornoIcon from "../assets/iconos-svg/decorativos/Corazon contorno.svg";
import CorazonIcon from "../assets/iconos-svg/decorativos/Corazon.svg";
import useAnimacionVisible from "../hooks/useAnimacionVisible";

export default function CorazonMeGustaAnimado({ liked, size }) {
  const animacionVisible = useAnimacionVisible();
  const likedAnterior = useRef(liked);
  const escalaEntrada = useSharedValue(1);
  const escalaLatido = useSharedValue(1);
  const opacidadRelleno = useSharedValue(liked ? 1 : 0);

  useEffect(() => {
    const activarEntrada = liked && !likedAnterior.current;
    likedAnterior.current = liked;

    if (!animacionVisible) {
      escalaEntrada.value = 1;
      escalaLatido.value = 1;
      opacidadRelleno.value = liked ? 1 : 0;
      return undefined;
    }

    if (activarEntrada) {
      escalaEntrada.value = withSequence(
        withTiming(1.45, {
          duration: 360,
          easing: Easing.out(Easing.cubic),
          reduceMotion: ReduceMotion.System,
        }),
        withTiming(1, {
          duration: 420,
          easing: Easing.out(Easing.cubic),
          reduceMotion: ReduceMotion.System,
        }),
      );
      opacidadRelleno.value = withDelay(
        360,
        withTiming(1, {
          duration: 140,
          easing: Easing.out(Easing.cubic),
          reduceMotion: ReduceMotion.System,
        }),
      );
      escalaLatido.value = withDelay(
        900,
        withSequence(
          withTiming(1.14, {
            duration: 320,
            easing: Easing.out(Easing.cubic),
            reduceMotion: ReduceMotion.System,
          }),
          withTiming(1, {
            duration: 360,
            easing: Easing.inOut(Easing.cubic),
            reduceMotion: ReduceMotion.System,
          }),
          withTiming(1.08, {
            duration: 240,
            easing: Easing.out(Easing.cubic),
            reduceMotion: ReduceMotion.System,
          }),
          withTiming(1, {
            duration: 560,
            easing: Easing.inOut(Easing.cubic),
            reduceMotion: ReduceMotion.System,
          }),
        ),
      );
    } else if (liked) {
      opacidadRelleno.value = 1;
    } else {
      escalaEntrada.value = 1;
      cancelAnimation(escalaLatido);
      escalaLatido.value = 1;
      opacidadRelleno.value = withTiming(0, {
        duration: 150,
        easing: Easing.out(Easing.cubic),
        reduceMotion: ReduceMotion.System,
      });
    }

    return () => {
      cancelAnimation(escalaEntrada);
      cancelAnimation(escalaLatido);
      cancelAnimation(opacidadRelleno);
    };
  }, [animacionVisible, liked, escalaEntrada, escalaLatido, opacidadRelleno]);

  const estiloAnimado = useAnimatedStyle(() => ({
    transform: [{ scale: escalaEntrada.value * escalaLatido.value }],
  }));
  const estiloContorno = useAnimatedStyle(() => ({
    opacity: 1 - opacidadRelleno.value,
  }));
  const estiloRelleno = useAnimatedStyle(() => ({
    opacity: opacidadRelleno.value,
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.corazon,
        { width: size, height: size },
        estiloAnimado,
      ]}
    >
      <Animated.View style={[styles.icono, estiloContorno]}>
        <CorazonContornoIcon width={size} height={size} />
      </Animated.View>
      <Animated.View style={[styles.icono, estiloRelleno]}>
        <CorazonIcon width={size} height={size} />
      </Animated.View>
    </Animated.View>
  );
}

const styles = {
  corazon: {
    position: "relative",
  },
  icono: {
    position: "absolute",
    top: 0,
    left: 0,
  },
};
