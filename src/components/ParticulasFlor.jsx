import { useEffect, useRef } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import Heart from "../assets/particulas/heart.svg";
import Leaf from "../assets/particulas/leaf.svg";
import Petal from "../assets/particulas/petal.svg";
import Spark from "../assets/particulas/spark.svg";

const particles = [
  { Icon: Petal, size: 14, x: -40, y: -40, rotation: -32 },
  { Icon: Spark, size: 13, x: -28, y: -58, rotation: 18 },
  { Icon: Heart, size: 13, x: -12, y: -44, rotation: -12 },
  { Icon: Leaf, size: 14, x: 8, y: -62, rotation: 28 },
  { Icon: Petal, size: 16, x: 27, y: -48, rotation: 42 },
  { Icon: Spark, size: 11, x: 42, y: -34, rotation: -24 },
  { Icon: Leaf, size: 12, x: -46, y: -20, rotation: 16 },
  { Icon: Petal, size: 12, x: 46, y: -18, rotation: -38 },
];

function ParticulaAnimada({ accent, progress, particle }) {
  const { Icon, size, x, y, rotation } = particle;
  const animatedStyle = useAnimatedStyle(() => ({
    opacity: 1 - progress.value,
    transform: [
      { translateX: x * progress.value },
      { translateY: y * progress.value },
      { rotate: `${rotation * progress.value}deg` },
    ],
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.particle,
        {
          left: -size / 2,
          top: -size / 2,
          width: size,
          height: size,
        },
        animatedStyle,
      ]}
    >
      <Icon
        width={size}
        height={size}
        color={Icon === Petal ? accent : undefined}
      />
    </Animated.View>
  );
}

export default function ParticulasFlor({ accent, onComplete, style }) {
  const progress = useSharedValue(0);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    progress.value = withTiming(1, {
      duration: 780,
      easing: Easing.out(Easing.cubic),
    });

    const timeout = setTimeout(() => onCompleteRef.current(), 850);

    return () => {
      clearTimeout(timeout);
      cancelAnimation(progress);
    };
  }, [progress]);

  return (
    <View pointerEvents="none" style={[styles.burst, style]}>
      {particles.map((particle, index) => (
        <ParticulaAnimada
          key={index}
          accent={accent}
          particle={particle}
          progress={progress}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  burst: {
    position: "absolute",
    width: 0,
    height: 0,
    overflow: "visible",
    zIndex: 5,
  },
  particle: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
  },
});
