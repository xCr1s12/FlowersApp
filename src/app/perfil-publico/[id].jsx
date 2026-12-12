import React, { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";

import Avatar1 from "../../assets/iconos-svg/sprites/avatar-1.svg";
import Avatar2 from "../../assets/iconos-svg/sprites/avatar-2.svg";
import Avatar3 from "../../assets/iconos-svg/sprites/avatar-3.svg";
import Avatar4 from "../../assets/iconos-svg/sprites/avatar-4.svg";
import Avatar5 from "../../assets/iconos-svg/sprites/avatar-5.svg";
import Avatar6 from "../../assets/iconos-svg/sprites/avatar-6.svg";
import DivisorDecorativo from "../../assets/iconos-svg/decorativos/divisor-decorativo.svg";
import BackButton from "../../components/navigation/BackButton";
import Button from "../../components/Button";
import { Colores, EstilosTexto } from "../../constants/tema";
import useLikeUsuario from "../../hooks/useLikeUsuario";

const avatars = [Avatar1, Avatar2, Avatar3, Avatar4, Avatar5, Avatar6];

function getStringParam(param) {
  return typeof param === "string" ? param : "";
}

export default function PerfilPublicoScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [solicitudEnviada, setSolicitudEnviada] = useState(false);
  const userId = getStringParam(params.id);
  const nombre = getStringParam(params.nombre);
  const descripcion = getStringParam(params.descripcion);
  const posicion = Number(getStringParam(params.posicion));
  const avatarId = Number(getStringParam(params.avatarId));
  const Avatar = avatars[avatarId - 1] ?? Avatar1;
  const perfilValido = Boolean(userId && nombre);
  const {
    count: meGustaCount,
    liked,
    loading: likesLoading,
    saving: likeSaving,
    error: likesError,
    ready: likesReady,
    refresh: refreshLikes,
    toggleLike,
  } = useLikeUsuario(perfilValido ? userId : "");

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <StatusBar style="light" backgroundColor={Colores.marronOscuro} />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <BackButton
          accessibilityLabel="Volver a la comunidad"
          label="Volver a comunidad"
          onPress={() => (router.canGoBack() ? router.back() : router.replace("/(tabs)/comunidad"))}
        />
        <View style={styles.pageHeader}>
          <Text style={styles.heading}>PERFIL</Text>
          <DivisorDecorativo width={196} height={12} />
        </View>

        {perfilValido ? (
          <>
            <View style={styles.profileCard}>
              <View style={styles.avatarFrame}>
                <Avatar width={64} height={64} />
              </View>
              <Text style={styles.name}>{nombre.toUpperCase()}</Text>
              <Text style={styles.description}>
                {descripcion || "Esta persona todavía no agregó una descripción."}
              </Text>

              <View style={styles.statsRow}>
                <View style={styles.statCard}>
                  <Text style={styles.statValue}>
                    {meGustaCount === null
                      ? "—"
                      : meGustaCount.toLocaleString("es-CL")}
                  </Text>
                  <Text style={styles.statLabel}>ME GUSTAS</Text>
                </View>
                {Number.isFinite(posicion) && posicion > 0 ? (
                  <View style={styles.statCard}>
                    <Text style={styles.statValue}>#{posicion}</Text>
                    <Text style={styles.statLabel}>RANKING</Text>
                  </View>
                ) : null}
              </View>
            </View>

            <View style={styles.actions}>
              <Button
                label={
                  likesLoading || likeSaving
                    ? "CARGANDO..."
                    : !likesReady && likesError
                      ? "REINTENTAR"
                      : liked
                        ? "TE GUSTA"
                        : "ME GUSTA"
                }
                onPress={likesReady ? toggleLike : refreshLikes}
                disabled={
                  likesLoading ||
                  likeSaving ||
                  (!likesReady && !likesError)
                }
                variant={liked ? "neutral" : "primary"}
              />
              {likesError ? (
                <Text accessibilityLiveRegion="polite" style={styles.likeError}>
                  {likesError}
                </Text>
              ) : null}
              <Button
                label={
                  solicitudEnviada
                    ? "SOLICITUD ENVIADA"
                    : "ENVIAR SOLICITUD DE AMISTAD"
                }
                onPress={() => setSolicitudEnviada(true)}
                disabled={solicitudEnviada}
                variant={solicitudEnviada ? "neutral" : "secondary"}
              />
            </View>
          </>
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No encontramos este perfil.</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colores.marronOscuro,
  },
  content: {
    flexGrow: 1,
    backgroundColor: Colores.fondo,
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 24,
  },
  pageHeader: {
    alignItems: "center",
    marginTop: 20,
  },
  heading: {
    ...EstilosTexto.tituloPantalla,
    color: Colores.marronOscuro,
    letterSpacing: 0.6,
    marginBottom: 8,
  },
  profileCard: {
    alignItems: "center",
    alignSelf: "stretch",
    backgroundColor: Colores.crema,
    borderColor: Colores.marronOscuro,
    borderRadius: 4,
    borderWidth: 2,
    marginTop: 14,
    padding: 16,
  },
  avatarFrame: {
    alignItems: "center",
    backgroundColor: Colores.superficie,
    borderColor: Colores.marronOscuro,
    borderRadius: 3,
    borderWidth: 2,
    height: 80,
    justifyContent: "center",
    width: 80,
  },
  name: {
    ...EstilosTexto.subtitulo,
    color: Colores.marronOscuro,
    marginTop: 8,
  },
  description: {
    ...EstilosTexto.cuerpo,
    color: Colores.marronTexto,
    marginTop: 8,
    textAlign: "center",
  },
  statsRow: {
    alignSelf: "stretch",
    flexDirection: "row",
    gap: 8,
    marginTop: 16,
  },
  statCard: {
    alignItems: "center",
    backgroundColor: Colores.superficie,
    borderColor: Colores.marronOscuro,
    borderRadius: 4,
    borderWidth: 2,
    flex: 1,
    justifyContent: "center",
    minHeight: 58,
  },
  statValue: {
    ...EstilosTexto.subtitulo,
    color: Colores.marronOscuro,
  },
  statLabel: {
    ...EstilosTexto.meta,
    color: Colores.marronTexto,
    marginTop: 2,
  },
  actions: {
    alignSelf: "stretch",
    gap: 10,
    marginTop: 16,
  },
  likeError: {
    ...EstilosTexto.meta,
    color: Colores.aviso,
    textAlign: "center",
  },
  emptyState: {
    alignItems: "center",
    alignSelf: "stretch",
    backgroundColor: Colores.superficie,
    borderColor: Colores.marronOscuro,
    borderRadius: 4,
    borderWidth: 2,
    marginTop: 14,
    padding: 16,
  },
  emptyText: {
    ...EstilosTexto.cuerpo,
    color: Colores.marronOscuro,
    textAlign: "center",
  },
});
