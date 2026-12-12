import { useEffect, useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import Animated, { SlideInUp, SlideOutUp } from "react-native-reanimated";

import Button from "./Button";
import { Colores, EstilosTexto } from "../constants/tema";

const DURACION_AVISO = 5000;
const entradaAviso = SlideInUp.duration(650);
const salidaAviso = SlideOutUp.duration(300);

export default function Aviso({
  titulo,
  cuerpo,
  imagen,
  botones = [],
  accessibilityLabelImagen,
  persist = false,
}) {
  const [avisoDescartado, setAvisoDescartado] = useState(null);
  const claveAviso = JSON.stringify([titulo, cuerpo]);
  const visible = persist || avisoDescartado !== claveAviso;

  useEffect(() => {
    if (persist) return undefined;

    const timeout = setTimeout(
      () => setAvisoDescartado(claveAviso),
      DURACION_AVISO,
    );
    return () => clearTimeout(timeout);
  }, [claveAviso, persist]);

  if (!visible) return null;

  return (
    <Animated.View
      entering={entradaAviso}
      exiting={salidaAviso}
      style={styles.container}
    >
      {imagen ? (
        <Image
          accessibilityLabel={accessibilityLabelImagen}
          source={imagen}
          resizeMode="contain"
          style={styles.image}
        />
      ) : null}

      <Text style={styles.title}>{titulo}</Text>
      <Text style={styles.body}>{cuerpo}</Text>

      {botones.length > 0 ? (
        <View style={styles.buttons}>
          {botones.map(({ label, onPress, variant = "primary", disabled }, index) => (
            <Button
              key={`${label}-${index}`}
              label={label}
              onPress={onPress}
              variant={variant}
              disabled={disabled}
            />
          ))}
        </View>
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    alignItems: "center",
    borderWidth: 2,
    borderColor: Colores.marronOscuro,
    borderRadius: 4,
    backgroundColor: Colores.superficie,
    padding: 16,
  },
  image: {
    width: "100%",
    height: 120,
    marginBottom: 12,
  },
  title: {
    ...EstilosTexto.subtitulo,
    color: Colores.marronOscuro,
    textAlign: "center",
    textTransform: "uppercase",
    marginBottom: 8,
  },
  body: {
    ...EstilosTexto.cuerpo,
    color: Colores.marronTexto,
    textAlign: "center",
  },
  buttons: {
    width: "100%",
    gap: 10,
    marginTop: 12,
  },
});
