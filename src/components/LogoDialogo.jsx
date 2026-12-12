import React from "react";
import { StyleSheet, View } from "react-native";
import Logo from "../assets/icon.svg";
import { Colores } from "../constants/tema";

export default function LogoDialogo() {
  return (
    <View
      accessible
      accessibilityLabel="Logo de FlowersApp"
      style={styles.marco}
    >
      <Logo height="100%" width="100%" />
    </View>
  );
}

const styles = StyleSheet.create({
  marco: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
    padding: 2,
    overflow: "hidden",
    borderColor: Colores.marronOscuro,
    borderRadius: 3,
    borderWidth: 2,
    backgroundColor: Colores.crema,
  },
});
