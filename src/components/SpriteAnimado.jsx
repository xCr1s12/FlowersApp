import { useImperativeHandle } from "react";
import { Platform, Pressable, StyleSheet } from "react-native";
import Animated from "react-native-reanimated";
import { useSpriteAnimacion } from "../hooks/useSpriteAnimacion";
import useAnimacionVisible from "../hooks/useAnimacionVisible";

const PIXELADO = Platform.OS === "web" ? { imageRendering: "pixelated" } : null;

export default function SpriteAnimado({
  ref,
  x,
  y,
  ancla = "arriba-izquierda",
  style,
  accessibilityLabel,
  onPress,
  ...config
}) {
  const animacionVisible = useAnimacionVisible();
  const sprite = useSpriteAnimacion({
    ...config,
    reproduciendo: config.reproduciendo !== false && animacionVisible,
  });
  const { anchoFrame, altoFrame, anchoHojaPx, altoHojaPx } = sprite;

  useImperativeHandle(
    ref,
    () => ({
      reproducir: sprite.reproducir,
      pausar: sprite.pausar,
      reiniciar: sprite.reiniciar,
    }),
    [sprite.reproducir, sprite.pausar, sprite.reiniciar],
  );

  let posicion = null;
  if (x !== undefined || y !== undefined) {
    const izquierda = ancla === "abajo-centro" ? (x ?? 0) - anchoFrame / 2 : (x ?? 0);
    const arriba = ancla === "abajo-centro" ? (y ?? 0) - altoFrame : (y ?? 0);
    posicion = { position: "absolute", left: izquierda, top: arriba };
  }

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessible={!!accessibilityLabel}
      accessibilityLabel={accessibilityLabel}
      style={[styles.ventana, { width: anchoFrame, height: altoFrame }, posicion, style]}
    >
      <Animated.Image
        source={config.source}
        resizeMode="stretch"
        fadeDuration={0}
        style={[
          styles.hoja,
          { width: anchoHojaPx, height: altoHojaPx },
          PIXELADO,
          sprite.estiloHoja,
        ]}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  ventana: { overflow: "hidden" },
  hoja: { position: "absolute", top: 0, left: 0 },
});
