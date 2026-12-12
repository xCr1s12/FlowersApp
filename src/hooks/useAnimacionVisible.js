import { useContext, useEffect, useState } from "react";
import { AppState } from "react-native";
import { NavigationContext } from "@react-navigation/core";

export default function useAnimacionVisible() {
  const navigation = useContext(NavigationContext);
  const [pantallaEnfocada, setPantallaEnfocada] = useState(
    () => navigation?.isFocused() ?? true,
  );
  const [appActiva, setAppActiva] = useState(
    () => AppState.currentState !== "background" && AppState.currentState !== "inactive",
  );

  useEffect(() => {
    if (!navigation) {
      return undefined;
    }

    const actualizarFoco = () => setPantallaEnfocada(navigation.isFocused());
    const unsubscribeFocus = navigation.addListener("focus", actualizarFoco);
    const unsubscribeBlur = navigation.addListener("blur", actualizarFoco);
    actualizarFoco();

    return () => {
      unsubscribeFocus();
      unsubscribeBlur();
    };
  }, [navigation]);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (estado) => {
      setAppActiva(estado === "active");
    });

    return () => subscription.remove();
  }, []);

  return (!navigation || pantallaEnfocada) && appActiva;
}
