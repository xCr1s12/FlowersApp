import React from "react";
import { Pressable, StyleSheet, Text } from "react-native";

import { Colores, EstilosTexto, fuentePixelBold } from "../../constants/tema";

export default function BackButton({ accessibilityLabel, label, onPress }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      className="active:opacity-[0.85]"
      style={styles.button}
    >
      <Text style={styles.arrow}>‹</Text>
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignSelf: "stretch",
    flexDirection: "row",
    alignItems: "center",
    minHeight: 20,
  },
  arrow: {
    color: Colores.marronTexto,
    fontFamily: fuentePixelBold,
    fontSize: 17,
    lineHeight: 18,
  },
  label: {
    ...EstilosTexto.boton,
    textTransform: "none",
    color: Colores.marronTexto,
    marginLeft: 2,
  },
});
