import React, { useMemo } from "react";
import { ImageBackground, StyleSheet } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";

import EstadoHogar from "../../components/EstadoHogar";
import LucerosVentana from "../../components/LucerosVentana";
import PlantasHogar from "../../components/PlantasHogar";
import useAppData from "../../context/AppDataContext";

const FONDO_MANANA = require("../../assets/fondo/Fondo.png");
const FONDO_TARDE = require("../../assets/fondo/hogar-tarde.jpeg");
const FONDO_NOCHE = require("../../assets/fondo/hogar-noche.jpeg");

function getHomeBackground() {
  const hora = new Date().getHours();

  if (hora >= 20 || hora < 6) return FONDO_NOCHE;
  if (hora >= 12) return FONDO_TARDE;
  return FONDO_MANANA;
}

export default function HomeScreen() {
  const { t } = useTranslation("hogar");
  const router = useRouter();
  const { recuerdos, flores, inicializado, error, recargar } = useAppData();
  const [backgroundImage, setBackgroundImage] =
    React.useState(getHomeBackground);
  const floresById = useMemo(
    () => new Map(flores.map((flower) => [String(flower._id ?? flower.id), flower])),
    [flores],
  );
  const recuerdosHogar = useMemo(
    () =>
      recuerdos
        .filter((keepsake) => keepsake.location === "home")
        .map((keepsake) => {
          const flowerId =
            typeof keepsake.flowerId === "object"
              ? keepsake.flowerId?._id ?? keepsake.flowerId?.id
              : keepsake.flowerId;
          const flower = floresById.get(String(flowerId));

          return {
            id: keepsake._id ?? keepsake.id,
            title: keepsake.titleSnapshot,
            location: keepsake.location,
            favorite: keepsake.favorite === true,
            growthStage: keepsake.growthStage,
            growthSpriteSheet: flower?.growthSpriteUrl
              ? { uri: flower.growthSpriteUrl, width: 1024, height: 512 }
              : undefined,
            spriteSheet: flower?.spriteUrl
              ? { uri: flower.spriteUrl, width: 1024, height: 512 }
              : undefined,
            image: flower?.imageUrl ? { uri: flower.imageUrl } : undefined,
            imageResizeMode: flower?.imageResizeMode ?? "contain",
            accent: flower?.accentColor,
          };
        }),
    [floresById, recuerdos],
  );
  const hogarCargado = inicializado;
  const errorHogar = error ?? "";
  const [tamanoEscena, setTamanoEscena] = React.useState({
    width: 0,
    height: 0,
  });
  const anchoEscena = tamanoEscena.width;
  const mesaVacia =
    hogarCargado && !errorHogar && recuerdosHogar.length === 0;

  React.useEffect(() => {
    const actualizarFondo = () => {
      setBackgroundImage(getHomeBackground());
    };
    const intervalId = setInterval(actualizarFondo, 60_000);

    return () => clearInterval(intervalId);
  }, []);

  return (
    <SafeAreaView className="flex-1 bg-[#4A2F21]" edges={["top"]}>
      <StatusBar style="dark" />
      <ImageBackground
        source={backgroundImage}
        resizeMode="cover"
        onLayout={({ nativeEvent: { layout } }) => {
          setTamanoEscena((actual) =>
            actual.width === layout.width && actual.height === layout.height
              ? actual
              : { width: layout.width, height: layout.height },
          );
        }}
        style={styles.background}
      >
        {backgroundImage === FONDO_NOCHE ? (
          <LucerosVentana
            width={tamanoEscena.width}
            height={tamanoEscena.height}
          />
        ) : null}
        <PlantasHogar recuerdos={recuerdosHogar} ancho={anchoEscena} t={t} />
        <EstadoHogar
          error={errorHogar}
          vacio={mesaVacia}
          recargar={recargar}
          abrirEscaner={() => router.push("/inventario/escaner")}
          abrirInventario={() => router.push("/inventario")}
          t={t}
        />
      </ImageBackground>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    width: "100%",
    height: "100%",
  },
});
