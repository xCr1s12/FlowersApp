import React from "react";
import { Image, Platform, StyleSheet, View } from "react-native";

import SpriteAnimado from "./SpriteAnimado";
import { getGrowthFrameIndex } from "../constants/crecimiento";

const JARRON = require("../assets/maceta/Jarron.png");
const PIXELATED_STYLE =
  Platform.OS === "web" ? { imageRendering: "pixelated" } : undefined;

export default function PlantasHogar({ recuerdos, ancho, t }) {
  if (ancho <= 0) return null;

  return recuerdos.map((recuerdo, index) => {
    const cantidad = recuerdos.length;
    const etapaCrecimiento = recuerdo.growthStage ?? 1;
    const indiceFase = getGrowthFrameIndex(etapaCrecimiento);
    const muestraFaseCrecimiento =
      etapaCrecimiento < 8 && Boolean(recuerdo.growthSpriteSheet);
    const spriteSheet = muestraFaseCrecimiento
      ? recuerdo.growthSpriteSheet
      : recuerdo.spriteSheet ?? recuerdo.growthSpriteSheet;
    const muestraMovimiento =
      Boolean(recuerdo.spriteSheet) && !muestraFaseCrecimiento;
    const anchoPlanta = Math.min(ancho * 0.11, (ancho * 0.64) / cantidad);
    const separacion = anchoPlanta * 1.45;
    const desplazamiento = (index - (cantidad - 1) / 2) * separacion;
    const etiquetaAccesible = t("plant.accessibilityLabel", {
      title: recuerdo.title ?? t("plant.fallbackTitle"),
    });

    return (
      <View
        key={String(recuerdo.id ?? `recuerdo-hogar-${index}`)}
        accessibilityLabel={etiquetaAccesible}
        style={[
          styles.plant,
          {
            width: anchoPlanta,
            left: "50%",
            top: "52%",
            marginLeft: -anchoPlanta / 2 + desplazamiento,
          },
        ]}
      >
        {spriteSheet ? (
          <SpriteAnimado
            source={spriteSheet}
            columnas={4}
            filas={2}
            totalFrames={8}
            inicio={muestraMovimiento ? 0 : indiceFase}
            fin={muestraMovimiento ? 7 : indiceFase}
            fps={8}
            loop={muestraMovimiento}
            pausaEntre={muestraMovimiento ? [5000, 12000] : undefined}
            retraso={muestraMovimiento ? [1800, 6500] : undefined}
            frameAntes={muestraMovimiento ? 7 : indiceFase}
            frameDespues={muestraMovimiento ? 7 : indiceFase}
            reproduciendo={muestraMovimiento}
            escala={anchoPlanta / 160}
            accessibilityLabel={etiquetaAccesible}
            style={[
              styles.flower,
              {
                position: "absolute",
                top: anchoPlanta * -0.019,
                left: -11,
                zIndex: 2,
              },
              etapaCrecimiento === 1 && muestraFaseCrecimiento
                ? { transform: [{ translateY: anchoPlanta * 0.12 }] }
                : undefined,
            ]}
          />
        ) : recuerdo.image ? (
          <Image
            source={recuerdo.image}
            resizeMode="contain"
            fadeDuration={0}
            accessibilityLabel={etiquetaAccesible}
            style={[
              styles.flowerImage,
              { width: anchoPlanta, height: anchoPlanta },
              {
                position: "absolute",
                top: anchoPlanta * 0.2,
                left: 0,
                zIndex: 2,
              },
              PIXELATED_STYLE,
            ]}
          />
        ) : null}
        <Image
          source={JARRON}
          resizeMode="stretch"
          fadeDuration={0}
          accessibilityLabel={t("plant.vaseAccessibilityLabel")}
          style={[
            styles.pot,
            {
              width: anchoPlanta * 2.4,
              height: anchoPlanta * 2.4,
              marginTop: anchoPlanta,
            },
            PIXELATED_STYLE,
          ]}
        />
      </View>
    );
  });
}

const styles = StyleSheet.create({
  plant: {
    position: "absolute",
    alignItems: "center",
    zIndex: 1,
  },
  flower: {
    marginBottom: -8,
  },
  flowerImage: {
    marginBottom: -8,
  },
  pot: {
    zIndex: 1,
  },
});
