import React from "react";
import { ImageBackground, StyleSheet, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import Animated, { SlideInUp } from "react-native-reanimated";

import Aviso from "../../components/Aviso";
import { getCurrentMockPlants } from "../../data/mockData";

let avisoJardinAnimado = false;
const entradaAvisoJardin = SlideInUp.duration(650);

export default function JardinScreen() {
  const router = useRouter();
  const jardinVacio = getCurrentMockPlants().length === 0;
  const [animarAviso] = React.useState(
    () => jardinVacio && !avisoJardinAnimado,
  );

  React.useEffect(() => {
    if (animarAviso) avisoJardinAnimado = true;
  }, [animarAviso]);

  return (
    <SafeAreaView className="flex-1 bg-[#4A2F21]" edges={["top"]}>
      <StatusBar style="dark" />
      <ImageBackground
        source={require("../../assets/fondo/Jardin.jpeg")}
        resizeMode="cover"
        style={styles.background}
      >
        {jardinVacio ? (
          <Animated.View
            entering={animarAviso ? entradaAvisoJardin : undefined}
            style={styles.noticeContainer}
          >
            <View style={styles.noticeCard}>
              <Aviso
                titulo="Tu jardín está vacío"
                cuerpo="Planta flores desde tu inventario para verlas crecer aquí."
                botones={[
                  {
                    label: "Ir al inventario",
                    onPress: () => router.push("/inventario"),
                  },
                ]}
              />
            </View>
          </Animated.View>
        ) : null}
      </ImageBackground>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },
  noticeContainer: {
    position: "absolute",
    top: 16,
    left: 24,
    right: 24,
    alignItems: "center",
  },
  noticeCard: {
    width: "100%",
    maxWidth: 340,
  },
});
