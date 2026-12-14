import React, { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";

const FRAMES = {
  chico: [
    [["#FFFFFF", "M15 15h1v1h-1z"]],
    [
      ["#FFFFFF", "M15 15h1v1h-1z"],
      ["#4A76B0", "M16 15h1v1h-1zM14 15h1v1h-1zM15 16h1v1h-1zM15 14h1v1h-1z"],
    ],
    [
      ["#FFFFFF", "M15 15h1v1h-1z"],
      ["#7FD3E0", "M16 15h1v1h-1zM14 15h1v1h-1zM15 16h1v1h-1zM15 14h1v1h-1z"],
      ["#4A76B0", "M17 15h1v1h-1zM13 15h1v1h-1zM15 17h1v1h-1zM15 13h1v1h-1z"],
    ],
    [
      ["#FFFFFF", "M15 15h1v1h-1z"],
      ["#D9F9F4", "M16 15h1v1h-1zM14 15h1v1h-1zM15 16h1v1h-1zM15 14h1v1h-1z"],
      ["#7FD3E0", "M17 15h1v1h-1zM13 15h1v1h-1zM15 17h1v1h-1zM15 13h1v1h-1zM16 16h1v1h-1zM16 14h1v1h-1zM14 16h1v1h-1zM14 14h1v1h-1z"],
      ["#4A76B0", "M18 15h1v1h-1zM12 15h1v1h-1zM15 18h1v1h-1zM15 12h1v1h-1z"],
    ],
  ],
  mediano: [
    [["#FFFFFF", "M15 15h1v1h-1z"]],
    [
      ["#FFFFFF", "M15 15h1v1h-1z"],
      ["#4A76B0", "M16 15h1v1h-1zM14 15h1v1h-1zM15 16h1v1h-1zM15 14h1v1h-1z"],
    ],
    [
      ["#FFFFFF", "M15 15h1v1h-1z"],
      ["#D9F9F4", "M16 15h1v1h-1zM14 15h1v1h-1zM15 16h1v1h-1zM15 14h1v1h-1z"],
      ["#7FD3E0", "M17 15h1v1h-1zM13 15h1v1h-1zM15 17h1v1h-1zM15 13h1v1h-1zM16 16h1v1h-1zM16 14h1v1h-1zM14 16h1v1h-1zM14 14h1v1h-1z"],
      ["#4A76B0", "M18 15h1v1h-1zM12 15h1v1h-1zM15 18h1v1h-1zM15 12h1v1h-1z"],
    ],
    [
      ["#FFFFFF", "M15 15h1v1h-1zM16 15h1v1h-1zM14 15h1v1h-1zM15 16h1v1h-1zM15 14h1v1h-1z"],
      ["#D9F9F4", "M17 15h1v1h-1zM13 15h1v1h-1zM15 17h1v1h-1zM15 13h1v1h-1z"],
      ["#7FD3E0", "M18 15h1v1h-1zM12 15h1v1h-1zM15 18h1v1h-1zM15 12h1v1h-1zM19 15h1v1h-1zM11 15h1v1h-1zM15 19h1v1h-1zM15 11h1v1h-1zM16 16h1v1h-1zM16 14h1v1h-1zM14 16h1v1h-1zM14 14h1v1h-1z"],
      ["#4A76B0", "M20 15h1v1h-1zM10 15h1v1h-1zM15 20h1v1h-1zM15 10h1v1h-1zM21 15h1v1h-1zM9 15h1v1h-1zM15 21h1v1h-1zM15 9h1v1h-1zM17 17h1v1h-1zM17 13h1v1h-1zM13 17h1v1h-1zM13 13h1v1h-1z"],
    ],
  ],
  grande: [
    [["#FFFFFF", "M15 15h1v1h-1z"]],
    [
      ["#FFFFFF", "M15 15h1v1h-1z"],
      ["#7FD3E0", "M16 15h1v1h-1zM14 15h1v1h-1zM15 16h1v1h-1zM15 14h1v1h-1z"],
      ["#4A76B0", "M17 15h1v1h-1zM13 15h1v1h-1zM15 17h1v1h-1zM15 13h1v1h-1z"],
    ],
    [
      ["#FFFFFF", "M15 15h1v1h-1zM16 15h1v1h-1zM14 15h1v1h-1zM15 16h1v1h-1zM15 14h1v1h-1z"],
      ["#7FD3E0", "M17 15h1v1h-1zM13 15h1v1h-1zM15 17h1v1h-1zM15 13h1v1h-1zM18 15h1v1h-1zM12 15h1v1h-1zM15 18h1v1h-1zM15 12h1v1h-1zM16 16h1v1h-1zM16 14h1v1h-1zM14 16h1v1h-1zM14 14h1v1h-1z"],
      ["#4A76B0", "M19 15h1v1h-1zM11 15h1v1h-1zM15 19h1v1h-1zM15 11h1v1h-1zM20 15h1v1h-1zM10 15h1v1h-1zM15 20h1v1h-1zM15 10h1v1h-1z"],
    ],
    [
      ["#FFFFFF", "M15 15h1v1h-1zM16 15h1v1h-1zM14 15h1v1h-1zM15 16h1v1h-1zM15 14h1v1h-1z"],
      ["#D9F9F4", "M17 15h1v1h-1zM13 15h1v1h-1zM15 17h1v1h-1zM15 13h1v1h-1zM18 15h1v1h-1zM12 15h1v1h-1zM15 18h1v1h-1zM15 12h1v1h-1z"],
      ["#7FD3E0", "M19 15h1v1h-1zM11 15h1v1h-1zM15 19h1v1h-1zM15 11h1v1h-1zM20 15h1v1h-1zM10 15h1v1h-1zM15 20h1v1h-1zM15 10h1v1h-1zM21 15h1v1h-1zM9 15h1v1h-1zM15 21h1v1h-1zM15 9h1v1h-1zM16 16h1v1h-1zM16 14h1v1h-1zM14 16h1v1h-1zM14 14h1v1h-1z"],
      ["#4A76B0", "M22 15h1v1h-1zM8 15h1v1h-1zM15 22h1v1h-1zM15 8h1v1h-1zM23 15h1v1h-1zM7 15h1v1h-1zM15 23h1v1h-1zM15 7h1v1h-1zM24 15h1v1h-1zM6 15h1v1h-1zM15 24h1v1h-1zM15 6h1v1h-1zM17 17h1v1h-1zM17 13h1v1h-1zM13 17h1v1h-1zM13 13h1v1h-1zM18 18h1v1h-1zM18 12h1v1h-1zM12 18h1v1h-1zM12 12h1v1h-1z"],
    ],
  ],
};

const CIELO = [
  ["grande", 458, 491, 3200, 0],
  ["mediano", 904, 767, 2600, 0.42],
  ["mediano", 772, 820, 3600, 0.55],
  ["chico", 526, 386, 2200, 0.18],
  ["chico", 765, 375, 2900, 0.59],
  ["chico", 412, 800, 2400, 0.38],
  ["mediano", 430, 1160, 4100, 0.68],
  ["chico", 880, 1120, 3100, 0.06],
  ["chico", 560, 1250, 2700, 0.56],
];
const ANCHO_FONDO = 1329;
const ALTO_FONDO = 2576;
const TAMANO_MARCO = 224;

function getFrameIndex(time) {
  "worklet";
  const phase = time % 1;

  if (phase < 0.4) return 0;
  if (phase < 0.48) return 1;
  if (phase < 0.56) return 2;
  if (phase < 0.66) return 3;
  if (phase < 0.74) return 2;
  if (phase < 0.82) return 1;
  return 0;
}

function LuceroFrame({ frame, frameIndex, progress, phase, reducedMotion }) {
  const style = useAnimatedStyle(() => {
    const activeFrame = reducedMotion
      ? 1
      : getFrameIndex(progress.value + phase);

    return { opacity: activeFrame === frameIndex ? 1 : 0 };
  }, [frameIndex, phase, reducedMotion]);

  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, style]}>
      <Svg width="100%" height="100%" viewBox="0 0 32 32">
        {frame.map(([color, path]) => (
          <Path key={`${color}-${path}`} fill={color} d={path} />
        ))}
      </Svg>
    </Animated.View>
  );
}

function Lucero({ type, size, duration, phase, style }) {
  const progress = useSharedValue(0);
  const reducedMotion = useReducedMotion();
  const frames = FRAMES[type];

  useEffect(() => {
    if (reducedMotion) return undefined;

    progress.value = withRepeat(
      withTiming(1, { duration, easing: Easing.linear }),
      -1,
      false,
    );

    return () => {
      cancelAnimation(progress);
      progress.value = 0;
    };
  }, [duration, progress, reducedMotion]);

  return (
    <View
      pointerEvents="none"
      style={[{ position: "relative", width: size, height: size }, style]}
    >
      {frames.map((frame, index) => (
        <LuceroFrame
          key={`${type}-${index}`}
          frame={frame}
          frameIndex={index}
          progress={progress}
          phase={phase}
          reducedMotion={reducedMotion}
        />
      ))}
    </View>
  );
}

export default function LucerosVentana({ width, height }) {
  if (width <= 0 || height <= 0) return null;

  const scale = Math.max(width / ANCHO_FONDO, height / ALTO_FONDO);
  const offsetX = (width - ANCHO_FONDO * scale) / 2;
  const offsetY = (height - ALTO_FONDO * scale) / 2;

  return (
    <View
      pointerEvents="none"
      style={[styles.layer, { width, height }]}
    >
      {CIELO.map(([type, x, y, duration, phase], index) => {
        const size = TAMANO_MARCO * scale;

        return (
          <Lucero
            key={`lucero-${index}`}
            type={type}
            size={size}
            duration={duration}
            phase={phase}
            style={{
              position: "absolute",
              left: offsetX + x * scale - size / 2,
              top: offsetY + y * scale - size / 2,
            }}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  layer: {
    position: "absolute",
    top: 0,
    left: 0,
    zIndex: 2,
    elevation: 2,
  },
});
