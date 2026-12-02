import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Colores } from "../constants/tema";

export default function StatusBarBackground() {
  const { top } = useSafeAreaInsets();

  return (
    <View
      pointerEvents="none"
      style={[styles.background, { height: top }]}
    />
  );
}

const styles = StyleSheet.create({
  background: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: Colores.marronOscuro,
  },
});
