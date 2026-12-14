import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useFocusEffect, useRouter } from "expo-router";

import Aviso from "../../components/Aviso";
import BackButton from "../../components/navigation/BackButton";
import StatusBarBackground from "../../components/StatusBarBackground";
import FondoDestellos from "../../components/FondoDestellos";
import DivisorDecorativo from "../../assets/iconos-svg/decorativos/divisor-decorativo.svg";
import { Colores, EstilosTexto } from "../../constants/tema";
import { idiomas, useContextIdioma } from "../../context/IdiomaContext";
import useAuthApi from "../../hooks/useAuthApi";
import { useTranslation } from "react-i18next";

function Bandera({ codigo }) {
  return (
    <View style={styles.bandera}>
      {codigo === "es" ? (
        <View style={styles.banderaEspana}>
          <View style={styles.franjaRoja} />
          <View style={styles.franjaAmarilla} />
          <View style={styles.franjaRoja} />
        </View>
      ) : null}
      {codigo === "en" ? (
        <View style={styles.banderaInglaterra}>
          <View style={styles.cruzBlancaVertical} />
          <View style={styles.cruzBlancaHorizontal} />
          <View style={styles.cruzRojaVertical} />
          <View style={styles.cruzRojaHorizontal} />
        </View>
      ) : null}
      {codigo === "it" ? (
        <View style={styles.banderaItalia}>
          <View style={styles.franjaVerde} />
          <View style={styles.franjaBlanca} />
          <View style={styles.franjaRoja} />
        </View>
      ) : null}
    </View>
  );
}

function OpcionIdioma({ idioma, seleccionado, idiomaActual, onPress, disabled, t }) {
  const marcado = seleccionado === idioma.codigo;

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: marcado, disabled }}
      disabled={disabled}
      onPress={onPress}
      className="active:opacity-[0.85]"
      style={[styles.opcion, marcado && styles.opcionSeleccionada]}
    >
      <Bandera codigo={idioma.codigo} />
      <View style={styles.detallesIdioma}>
        <Text style={styles.nombreIdioma}>
          {t(`idioma.options.${idioma.codigo}.title`)}
        </Text>
        <Text style={styles.descripcionIdioma}>
          {idiomaActual
            ? t("idioma.current_language", {
                code: idioma.codigo.toUpperCase(),
              })
            : t(`idioma.options.${idioma.codigo}.description`)}
        </Text>
      </View>
      <View style={[styles.checkbox, marcado && styles.checkboxMarcado]}>
        {marcado ? <Text style={styles.check}>✓</Text> : null}
      </View>
    </Pressable>
  );
}

export default function IdiomaScreen() {
  const { t } = useTranslation("perfil");
  const router = useRouter();
  const { updatePreferences } = useAuthApi();
  const { idioma, setIdioma } = useContextIdioma();
  const idiomaActual = useRef(idioma.codigo);
  const [idiomaSeleccionado, setIdiomaSeleccionado] = useState(idioma.codigo);
  const [guardandoIdioma, setGuardandoIdioma] = useState(false);
  const [aviso, setAviso] = useState(null);

  useEffect(() => {
    idiomaActual.current = idioma.codigo;
  }, [idioma.codigo]);

  const guardarIdioma = async (codigoIdioma) => {
    if (guardandoIdioma) return;
    const idiomaElegido = idiomas.find((opcion) => opcion.codigo === codigoIdioma);
    if (!idiomaElegido) return;
    setGuardandoIdioma(true);
    setAviso(null);

    try {
      await updatePreferences({
        language: idiomaElegido.codigo,
      });
      await setIdioma(idiomaElegido);
      router.back();
    } catch (error) {
      setIdiomaSeleccionado(idioma.codigo);
      setAviso({
        codigo: codigoIdioma,
        mensaje:
          error instanceof Error
            ? error.message
            : t("idioma.default_retry_error"),
      });
    } finally {
      setGuardandoIdioma(false);
    }
  };

  useFocusEffect(
    useCallback(() => () => {
      setAviso(null);
      setIdiomaSeleccionado(idiomaActual.current);
    }, []),
  );

  const cancelarAviso = () => {
    setIdiomaSeleccionado(idioma.codigo);
    setAviso(null);
  };

  const aplicarIdioma = () => {
    void guardarIdioma(idiomaSeleccionado);
  };

  return (
    <View style={styles.screen}>
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        <FondoDestellos />
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <BackButton
            accessibilityLabel={t("idioma.back_accessibility")}
            label={t("idioma.back")}
            onPress={() => router.back()}
          />

          <Text style={styles.heading}>{t("idioma.title")}</Text>
          <DivisorDecorativo width={238} height={14} />

          <View style={styles.section}>
            <Text style={styles.sectionLabel}>{t("idioma.choose_language")}</Text>
            <View style={styles.opciones}>
              {idiomas.map((opcion) => (
                <OpcionIdioma
                  key={opcion.codigo}
                  idioma={opcion}
                  idiomaActual={idioma.codigo === opcion.codigo}
                  seleccionado={idiomaSeleccionado}
                  disabled={guardandoIdioma}
                  t={t}
                  onPress={() => setIdiomaSeleccionado(opcion.codigo)}
                />
              ))}
            </View>
          </View>

          <Text style={styles.nota}>
            {t("idioma.description")}
          </Text>

          <Pressable
            accessibilityRole="button"
            accessibilityState={{
              disabled: guardandoIdioma || Boolean(aviso),
            }}
            disabled={guardandoIdioma || Boolean(aviso)}
            onPress={aplicarIdioma}
            className="active:opacity-[0.85]"
            style={[styles.boton, styles.botonAplicar]}
          >
            <Text style={styles.textoAplicar}>
              {guardandoIdioma ? t("idioma.saving") : t("idioma.apply")}
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            disabled={guardandoIdioma || Boolean(aviso)}
            onPress={() => router.back()}
            className="active:opacity-[0.85]"
            style={[styles.boton, styles.botonCancelar]}
          >
            <Text style={styles.textoCancelar}>{t("idioma.cancel")}</Text>
          </Pressable>
        </ScrollView>
      {aviso ? (
        <View style={styles.noticeContainer}>
          <View style={styles.noticeCard}>
            <Aviso
              titulo={t("idioma.save_error_title")}
              cuerpo={aviso.mensaje ?? t("idioma.default_retry_error")}
              botones={[
                {
                  label: guardandoIdioma
                    ? t("idioma.retrying")
                    : t("idioma.retry"),
                  onPress: () => void guardarIdioma(aviso.codigo),
                  disabled: guardandoIdioma,
                },
                {
                  label: t("idioma.cancel"),
                  onPress: cancelarAviso,
                  variant: "neutral",
                  disabled: guardandoIdioma,
                },
              ]}
            />
          </View>
        </View>
      ) : null}
      </SafeAreaView>
      <StatusBarBackground />
      <StatusBar style="light" />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colores.fondo,
  },
  noticeContainer: {
    position: "absolute",
    top: 64,
    left: 24,
    right: 24,
    zIndex: 11,
    alignItems: "center",
  },
  noticeCard: {
    width: "100%",
    maxWidth: 340,
  },
  safeArea: {
    flex: 1,
    backgroundColor: "transparent",
  },
  content: {
    flexGrow: 1,
    alignItems: "center",
    backgroundColor: Colores.fondo,
    paddingHorizontal: 26,
    paddingTop: 12,
    paddingBottom: 24,
  },
  heading: {
    ...EstilosTexto.tituloPantalla,
    color: Colores.marronOscuro,
    letterSpacing: 0.6,
    marginTop: 8,
    marginBottom: 8,
  },
  section: {
    alignSelf: "stretch",
    marginTop: 14,
  },
  sectionLabel: {
    ...EstilosTexto.subtitulo,
    textTransform: "none",
    color: Colores.marronTexto,
    marginBottom: 6,
  },
  opciones: {
    gap: 8,
  },
  opcion: {
    minHeight: 55,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colores.crema,
    borderColor: Colores.marronOscuro,
    borderRadius: 4,
    borderWidth: 2,
    paddingHorizontal: 11,
  },
  opcionSeleccionada: {
    borderColor: Colores.verdeOscuro,
    backgroundColor: Colores.superficie,
  },
  bandera: {
    width: 35,
    height: 25,
    overflow: "hidden",
    borderColor: Colores.marronOscuro,
    borderWidth: 1.5,
    borderRadius: 2,
  },
  banderaEspana: {
    flex: 1,
  },
  franjaRoja: {
    flex: 1,
    backgroundColor: "#C83D36",
  },
  franjaAmarilla: {
    flex: 2,
    backgroundColor: "#F4C542",
  },
  banderaItalia: {
    flex: 1,
    flexDirection: "row",
  },
  franjaVerde: {
    flex: 1,
    backgroundColor: "#27864A",
  },
  franjaBlanca: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  banderaInglaterra: {
    flex: 1,
    backgroundColor: "#254A87",
  },
  cruzBlancaVertical: {
    position: "absolute",
    width: 9,
    height: "100%",
    alignSelf: "center",
    backgroundColor: "#FFFFFF",
  },
  cruzBlancaHorizontal: {
    position: "absolute",
    width: "100%",
    height: 9,
    alignSelf: "center",
    top: 6,
    backgroundColor: "#FFFFFF",
  },
  cruzRojaVertical: {
    position: "absolute",
    width: 4,
    height: "100%",
    alignSelf: "center",
    backgroundColor: "#C83D36",
  },
  cruzRojaHorizontal: {
    position: "absolute",
    width: "100%",
    height: 4,
    alignSelf: "center",
    top: 8.5,
    backgroundColor: "#C83D36",
  },
  detallesIdioma: {
    flex: 1,
    marginLeft: 12,
  },
  nombreIdioma: {
    ...EstilosTexto.subtitulo,
    color: Colores.marronOscuro,
    fontSize: 13,
  },
  descripcionIdioma: {
    ...EstilosTexto.meta,
    color: Colores.marronTexto,
    marginTop: 1,
  },
  checkbox: {
    width: 21,
    height: 21,
    alignItems: "center",
    justifyContent: "center",
    borderColor: Colores.marronOscuro,
    borderRadius: 2,
    borderWidth: 2,
    backgroundColor: Colores.crema,
  },
  checkboxMarcado: {
    borderColor: Colores.marronOscuro,
    backgroundColor: Colores.verdeOscuro,
  },
  check: {
    color: Colores.superficie,
    fontSize: 15,
    lineHeight: 17,
    fontWeight: "700",
  },
  nota: {
    ...EstilosTexto.cuerpo,
    alignSelf: "stretch",
    color: Colores.marronTexto,
    lineHeight: 18,
    marginTop: 14,
  },
  boton: {
    minHeight: 43,
    alignSelf: "stretch",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 4,
    borderWidth: 2,
    marginTop: 10,
  },
  botonAplicar: {
    borderColor: Colores.marronOscuro,
    backgroundColor: Colores.verdeOscuro,
  },
  botonCancelar: {
    borderColor: Colores.marronOscuro,
    backgroundColor: Colores.crema,
  },
  textoAplicar: {
    ...EstilosTexto.boton,
    color: Colores.superficie,
  },
  textoCancelar: {
    ...EstilosTexto.boton,
    color: Colores.marronOscuro,
  },
});