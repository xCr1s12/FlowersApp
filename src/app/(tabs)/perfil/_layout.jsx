import { Stack } from "expo-router";

export default function PerfilLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="friendsList" />
      <Stack.Screen name="editar" />
      <Stack.Screen name="ajustes" />
      <Stack.Screen name="idioma" />
      <Stack.Screen name="cambiar-contrasena" />
      <Stack.Screen name="terminosYprivacidad" />
      <Stack.Screen name="ayuda" />
    </Stack>
  );
}