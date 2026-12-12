import React from "react";
import { Alert, Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { StatusBar } from "expo-status-bar";
import { useFocusEffect, useRouter } from "expo-router";
import Avatar1 from "../../assets/iconos-svg/sprites/avatar-1.svg";
import Avatar2 from "../../assets/iconos-svg/sprites/avatar-2.svg";
import Avatar3 from "../../assets/iconos-svg/sprites/avatar-3.svg";
import Avatar4 from "../../assets/iconos-svg/sprites/avatar-4.svg";
import Avatar5 from "../../assets/iconos-svg/sprites/avatar-5.svg";
import Avatar6 from "../../assets/iconos-svg/sprites/avatar-6.svg";
import DivisorDecorativo from "../../assets/iconos-svg/decorativos/divisor-decorativo.svg";
import AjustesIcon from "../../assets/iconos-svg/formularios/ajustes.svg";
import { Colores, EstilosTexto, fuentePixelBold } from "../../constants/tema";
import { clearAuthSession } from "../../data/sessionStorage";
import useAppData from "../../context/AppDataContext";
import Button from "../../components/Button";
import LogoDialogo from "../../components/LogoDialogo";
import FondoDestellos from "../../components/FondoDestellos";
import useSessionUser from "../../hooks/useSessionUser";
import useRankingPosition from "../../hooks/useRankingPosition";
import useFriendships from "../../hooks/useFriendships";


export default function PerfilScreen() {
  const router = useRouter();
  const {
    recuerdos,
    inicializado,
    error,
    likesRecibidos,
    errorLikes,
  } = useAppData();
  const { user: usuario, reload: reloadUser } = useSessionUser();
  const { position: rankingPosition } = useRankingPosition(
    usuario?.id ?? usuario?._id,
  );
  const { count: friendsCount } = useFriendships(undefined, {
    loadFriends: false,
    loadPendingRequests: false,
  });
  const ultimaCargaRef = React.useRef(0);
  const [logoutDialogVisible, setLogoutDialogVisible] = React.useState(false);
  useFocusEffect(
    React.useCallback(() => {
      let active = true;
      const task = requestIdleCallback(() => {
        const ahora = Date.now();
        if (
          ultimaCargaRef.current !== 0 &&
          ahora - ultimaCargaRef.current < 30_000
        ) {
          return;
        }

        void reloadUser()
          .then(() => {
            ultimaCargaRef.current = Date.now();
          })
          .catch((sessionError) => {
            if (active) {
              Alert.alert(
                "No se pudo cargar el perfil",
                sessionError instanceof Error
                  ? sessionError.message
                  : "Inténtalo nuevamente.",
              );
            }
          });
      });

      return () => {
        active = false;
        cancelIdleCallback(task);
      };
    }, [reloadUser]),
  );
  const memoryCountLabel = inicializado && !error ? String(recuerdos.length) : "";
  const gardenCountLabel = inicializado && !error
    ? String(recuerdos.filter((keepsake) => keepsake.location === "garden").length)
    : "";
  const likesCountLabel = !inicializado
    ? ""
    : likesRecibidos === null
      ? "—"
      : String(likesRecibidos);
  const rankingValue =
    rankingPosition?.position ??
    usuario?.ranking ?? usuario?.rank ?? usuario?.posicion ?? usuario?.position;
  const rankingCountLabel = Number.isFinite(Number(rankingValue)) && Number(rankingValue) > 0
    ? `#${Number(rankingValue)}`
    : "#-";
  const amigosValue =
    friendsCount ??
    usuario?.friendsCount ??
    usuario?.friendCount ??
    usuario?.amigos ??
    (Array.isArray(usuario?.friends) ? usuario.friends.length : 0);
  const amigosCountLabel = Number.isFinite(Number(amigosValue))
    ? String(Number(amigosValue))
    : "—";
  const username = usuario?.username ?? "";
  const avatars = [Avatar1, Avatar2, Avatar3, Avatar4, Avatar5, Avatar6];
  const Avatar = avatars[(usuario?.avatarId ?? 1) - 1] ?? Avatar1;
  const totalXp = Number.isFinite(usuario?.progress?.xpTotal)
    ? usuario.progress.xpTotal
    : 0;
  const xpPerLevel = 200;
  const level = Math.floor(totalXp / xpPerLevel) + 1;
  const currentLevelXp = totalXp % xpPerLevel;

  const confirmLogout = async () => {
    setLogoutDialogVisible(false);

    try {
      await clearAuthSession();
    } catch (error) {
      Alert.alert(
        "No se pudo borrar la sesión guardada",
        error instanceof Error
          ? error.message
          : "Es posible que la sesión se restaure la próxima vez.",
      );
    }

    router.replace("/login");
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <StatusBar style="light" backgroundColor={Colores.marronOscuro} />
      <View style={styles.content}>
        <FondoDestellos />
        <Text style={styles.heading}>PERFIL</Text>
        <DivisorDecorativo width={196} height={12} />

        <View style={styles.profileCard}>
          <View style={styles.avatarFrame}>
            <Avatar width={64} height={64} />
            <View style={styles.levelBadge}>
              <Text style={styles.levelBadgeText}>N{level}</Text>
            </View>
          </View>

          <Text style={styles.name}>{username.toUpperCase()}</Text>
          <Text style={styles.description}>
            {usuario?.profileDescription ?? ""}
          </Text>

          <View style={styles.levelRow}>
            <Text style={styles.levelText}>NIVEL {level} · JARDINERA</Text>
            <Text style={styles.levelText}>
              {currentLevelXp} / {xpPerLevel} XP
            </Text>
          </View>
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${(currentLevelXp / xpPerLevel) * 100}%` },
              ]}
            />
          </View>

          <Pressable
            accessibilityRole="button"
            className="active:opacity-[0.85]"
            style={styles.editButton}
            onPress={() => router.push("/perfil/editar")}
          >
            <Text style={styles.editButtonText}>EDITAR PERFIL</Text>
          </Pressable>
        </View>

        <View style={styles.statsContainer}>
          <View style={[styles.statCard, styles.statCardLarge]}>
            <Text style={styles.statValue}>{memoryCountLabel}</Text>
            <Text style={styles.statLabel}>RECUERDOS</Text>
          </View>
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{gardenCountLabel}</Text>
              <Text style={styles.statLabel}>EN JARDÍN</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{likesCountLabel}</Text>
              <Text style={styles.statLabel}>ME GUSTAS</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{rankingCountLabel}</Text>
              <Text style={styles.statLabel}>RANKING</Text>
            </View>
            <Pressable
              accessibilityLabel={`${amigosCountLabel} amigos`}
              accessibilityRole="button"
              className="active:opacity-[0.85]"
              onPress={() => router.push("/perfil/friendsList")}
              style={styles.statCard}
            >
              <Text style={styles.statValue}>{amigosCountLabel}</Text>
              <Text style={styles.statLabel}>AMIGOS</Text>
            </Pressable>
          </View>
        </View>
        {errorLikes ? (
          <Text accessibilityLiveRegion="polite" style={styles.likesError}>
            No se pudieron cargar los me gusta: {errorLikes}
          </Text>
        ) : null}

        <Pressable 
        accessibilityRole="button" 
        className="active:opacity-[0.85]"
        style={styles.settingsRow}
        onPress={() => router.push("/perfil/ajustes")}
        >
          <View style={styles.settingsIconFrame}>
            <AjustesIcon width={24} height={24} />
          </View>
          <Text style={styles.settingsLabel}>AJUSTES</Text>
          <Text style={styles.chevronPlaceholder} accessibilityLabel="Abrir">
            ›
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          className="h-14 active:opacity-[0.85]"
          style={styles.logout}
          onPress={() => setLogoutDialogVisible(true)}
        >
          <Text style={styles.logoutText}>Cerrar Sesión</Text>
        </Pressable>
      </View>
      <Modal
        animationType="fade"
        navigationBarTranslucent
        onRequestClose={() => setLogoutDialogVisible(false)}
        statusBarTranslucent
        transparent
        visible={logoutDialogVisible}
      >
        <View style={styles.dialogBackdrop}>
          <View
            accessibilityViewIsModal
            style={styles.logoutDialog}
          >
            <LogoDialogo />
            <Text style={styles.dialogTitle}>¿CERRAR SESIÓN?</Text>
            <Text style={styles.dialogBody}>
              Tu jardín seguirá aquí cuando vuelvas. Podrás volver cuando
              quieras.
            </Text>
            <View style={styles.dialogButtons}>
              <Button
                label="SÍ, CERRAR SESIÓN"
                onPress={confirmLogout}
                size="compact"
                variant="danger"
              />
              <Button
                label="QUEDARME"
                onPress={() => setLogoutDialogVisible(false)}
                size="compact"
                variant="neutral"
              />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colores.marronOscuro,
  },
  content: {
    height: "100%",
    backgroundColor: Colores.fondo,
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 24,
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
    padding: 12,
  },
  avatarFrame: {
    alignItems: "center",
    backgroundColor: Colores.superficie,
    borderColor: Colores.marronOscuro,
    borderRadius: 3,
    borderWidth: 2,
    height: 80,
    justifyContent: "center",
    position: "relative",
    width: 80,
  },
  levelBadge: {
    alignItems: "center",
    backgroundColor: Colores.dorado,
    borderColor: Colores.marronOscuro,
    borderRadius: 2,
    borderWidth: 1,
    bottom: 0,
    minWidth: 24,
    paddingHorizontal: 3,
    position: "absolute",
    right: 0,
  },
  levelBadgeText: {
    ...EstilosTexto.meta,
    color: Colores.marronOscuro,
  },
  name: {
    ...EstilosTexto.subtitulo,
    textTransform: "none",
    color: Colores.marronOscuro,
    marginTop: 8,
  },
  description: {
    ...EstilosTexto.cuerpo,
    color: Colores.marronTexto,
    marginTop: 8,
    textAlign: "center",
  },
  levelRow: {
    alignSelf: "stretch",
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },
  levelText: {
    ...EstilosTexto.meta,
    color: Colores.marronTexto,
  },
  progressTrack: {
    alignSelf: "stretch",
    backgroundColor: Colores.fondo,
    borderColor: Colores.marronOscuro,
    borderWidth: 1,
    height: 9,
    marginTop: 4,
    padding: 1,
  },
  progressFill: {
    backgroundColor: Colores.verde,
    height: "100%",
    width: "60%",
  },
  editButton: {
    alignItems: "center",
    borderColor: Colores.marronOscuro,
    borderRadius: 3,
    borderWidth: 2,
    marginTop: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  editButtonText: {
    ...EstilosTexto.boton,
    color: Colores.marronOscuro,
  },
  statsContainer: {
    alignSelf: "stretch",
    gap: 6,
    marginTop: 12,
  },
  statsRow: {
    alignSelf: "stretch",
    flexDirection: "row",
    gap: 6,
  },
  statCard: {
    alignItems: "center",
    backgroundColor: Colores.crema,
    borderColor: Colores.marronOscuro,
    borderRadius: 4,
    borderWidth: 2,
    flex: 1,
    justifyContent: "center",
    minHeight: 54,
  },
  statCardLarge: {
    minHeight: 68,
  },
  statValue: {
    ...EstilosTexto.subtitulo,
    textTransform: "none",
    color: Colores.marronOscuro,
  },
  statLabel: {
    ...EstilosTexto.meta,
    color: Colores.marronTexto,
    marginTop: 2,
  },
  likesError: {
    ...EstilosTexto.meta,
    alignSelf: "stretch",
    color: Colores.aviso,
    marginTop: 6,
  },
  settingsRow: {
    alignItems: "center",
    alignSelf: "stretch",
    backgroundColor: Colores.crema,
    borderColor: Colores.marronOscuro,
    borderRadius: 4,
    borderWidth: 2,
    flexDirection: "row",
    marginTop: 12,
    minHeight: 56,
    paddingHorizontal: 12,
  },
  settingsIconFrame: {
    alignItems: "center",
    backgroundColor: Colores.fondo,
    borderColor: Colores.marronOscuro,
    borderRadius: 3,
    borderWidth: 2,
    height: 34,
    justifyContent: "center",
    width: 34,
  },
  settingsLabel: {
    ...EstilosTexto.boton,
    color: Colores.marronTexto,
    marginLeft: 10,
  },
  chevronPlaceholder: {
    color: Colores.marronTexto,
    fontFamily: fuentePixelBold,
    fontSize: 22,
    marginLeft: "auto",
  },
  logout: {
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "stretch",
    borderColor: Colores.aviso,
    borderRadius: 4,
    borderWidth: 2,
    marginTop: 12,
    paddingVertical: 10,
  },
  logoutText: {
    ...EstilosTexto.boton,
    textTransform: "none",
    color: Colores.aviso,
  },
  dialogBackdrop: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(35, 25, 19, 0.68)",
    paddingHorizontal: 16,
  },
  logoutDialog: {
    width: "80%",
    maxWidth: 340,
    alignItems: "center",
    borderColor: Colores.marronOscuro,
    borderRadius: 4,
    borderWidth: 2,
    backgroundColor: Colores.superficie,
    padding: 14,
  },
  dialogTitle: {
    ...EstilosTexto.subtitulo,
    color: Colores.marronOscuro,
    textAlign: "center",
    marginBottom: 8,
  },
  dialogBody: {
    ...EstilosTexto.cuerpo,
    color: Colores.marronTexto,
    textAlign: "center",
  },
  dialogButtons: {
    width: "100%",
    gap: 8,
    marginTop: 12,
  },
});
