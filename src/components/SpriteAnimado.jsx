import { useImperativeHandle } from "react";
import { Platform, Pressable, StyleSheet } from "react-native";
import Animated from "react-native-reanimated";
import { useSpriteAnimacion } from "../hooks/useSpriteAnimacion";

const PIXELADO = Platform.OS === "web" ? { imageRendering: "pixelated" } : null;

/**
 * Dibuja una animación a partir de una hoja de sprites.
 *
 * Posicionamiento:
 *  - Sin x/y: se comporta como un View normal (usa `style` para ubicarlo).
 *  - Con x/y: se coloca de forma absoluta dentro de su contenedor.
 *      ancla="arriba-izquierda" (por defecto): x,y es la esquina superior izquierda.
 *      ancla="abajo-centro": x,y es el punto donde "pisa" la flor (la base).
 *
 * Acepta los mismos props de `useSpriteAnimacion` (columnas, filas, fps, loop,
 * inicio, fin, escala, desfase, reproduciendo, onFin...).
 *
 * `onPress` (opcional) hace tocable solo el área de ese sprite.
 * `ref` expone: reproducir(), pausar(), reiniciar().
 */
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
  const sprite = useSpriteAnimacion(config);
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
  // La "ventana" muestra un solo frame; el resto de la hoja queda recortado.
  ventana: { overflow: "hidden" },
  hoja: { position: "absolute", top: 0, left: 0 },
});
