import React, { useRef, useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, {
  Easing,
  scrollTo,
  useAnimatedRef,
  useAnimatedReaction,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";

import StatusBarBackground from "../../components/StatusBarBackground";
import BackButton from "../../components/navigation/BackButton";
import FondoDestellos from "../../components/FondoDestellos";
import DivisorDecorativo from "../../assets/iconos-svg/decorativos/divisor-decorativo.svg";
import {
  Colores,
  EstilosTexto,
  fuentePixelBold,
} from "../../constants/tema";
import { useTranslation } from "react-i18next";

const preguntas = ["scan_flower", "plant_flower", "home", "change_avatar", "change_language"];

export default function AyudaScreen() {
  const { t } = useTranslation("perfil");
  const router = useRouter();
  const [preguntaAbierta, setPreguntaAbierta] = useState(0);
  const scrollRef = useAnimatedRef();
  const scrollOffset = useSharedValue(0);
  const pendingScrollIndex = useRef(null);
  const sectionOffset = useRef(0);
  const faqCardOffset = useRef(0);
  const faqItemOffsets = useRef({});
  const scrollViewportHeight = useRef(0);

  useAnimatedReaction(
    () => scrollOffset.value,
    (offset, previousOffset) => {
      if (previousOffset !== null) {
        scrollTo(scrollRef, 0, offset, false);
      }
    },
  );

  return (
    <View style={styles.screen}>
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        <FondoDestellos />
        <View style={styles.page}>
          <Animated.ScrollView
            ref={scrollRef}
            onLayout={(event) => {
              scrollViewportHeight.current = event.nativeEvent.layout.height;
            }}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
          >
            <BackButton
              accessibilityLabel={t("ayuda.back_accessibility")}
              label={t("ayuda.back")}
              onPress={() => router.push("/perfil/ajustes")}
            />

            <Text style={styles.heading}>{t("ayuda.title")}</Text>
            <DivisorDecorativo width={238} height={14} />

            <View
              style={styles.section}
              onLayout={(event) => {
                sectionOffset.current = event.nativeEvent.layout.y;
              }}
            >
              <Text style={styles.sectionLabel}>{t("ayuda.frequent_questions")}</Text>
              <View
                style={styles.faqCard}
                onLayout={(event) => {
                  faqCardOffset.current = event.nativeEvent.layout.y;
                }}
              >
                {preguntas.map((questionKey, index) => {
                  const isOpen = preguntaAbierta === index;
                  const question = t(`ayuda.questions.${questionKey}.question`);

                  return (
                    <View
                      key={questionKey}
                      style={[
                        styles.faqItem,
                        index < preguntas.length - 1 && styles.faqDivider,
                      ]}
                      onLayout={(event) => {
                        faqItemOffsets.current[index] =
                          event.nativeEvent.layout.y;
                      }}
                    >
                      <Pressable
                        accessibilityRole="button"
                        accessibilityState={{ expanded: isOpen }}
                        onPress={() => {
                          pendingScrollIndex.current = isOpen ? null : index;
                          setPreguntaAbierta(isOpen ? null : index);
                        }}
                        className="active:opacity-[0.85]"
                        style={styles.questionRow}
                      >
                        <Text style={styles.question} numberOfLines={2}>
                          {question}
                        </Text>
                        <View
                          style={[
                            styles.expandIcon,
                            isOpen && styles.expandIconOpen,
                          ]}
                        >
                          <Text
                            style={[
                              styles.expandIconText,
                              isOpen && styles.expandIconTextOpen,
                            ]}
                          >
                            {isOpen ? "−" : "+"}
                          </Text>
                        </View>
                      </Pressable>
                      {isOpen ? (
                        <Text
                          onLayout={(event) => {
                            if (pendingScrollIndex.current !== index) return;

                            pendingScrollIndex.current = null;
                            const answerBottom =
                              sectionOffset.current +
                              faqCardOffset.current +
                              faqItemOffsets.current[index] +
                              event.nativeEvent.layout.y +
                              event.nativeEvent.layout.height;
                            scrollOffset.value = withTiming(
                              Math.max(
                                0,
                                answerBottom -
                                  scrollViewportHeight.current +
                                  16,
                              ),
                              {
                                duration: 500,
                                easing: Easing.out(Easing.cubic),
                              },
                            );
                          }}
                          style={styles.answer}
                        >
                          {t(`ayuda.questions.${questionKey}.answer`)}
                        </Text>
                      ) : null}
                    </View>
                  );
                })}
              </View>
            </View>

            <View style={styles.supportCard}>
              <Text style={styles.supportTitle}>{t("ayuda.support_title")}</Text>
              <Text style={styles.supportMessage}>
                {t("ayuda.support_message")}
              </Text>
              <View style={styles.supportButton}>
                <Text style={styles.supportButtonText}>
                  {t("ayuda.contact_support")}
                </Text>
              </View>
            </View>
          </Animated.ScrollView>
        </View>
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
  safeArea: {
    flex: 1,
    backgroundColor: "transparent",
  },
  page: {
    flex: 1,
    backgroundColor: Colores.fondo,
  },
  content: {
    alignItems: "center",
    paddingHorizontal: 22,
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
    ...EstilosTexto.cardTitulo,
    color: Colores.marronTexto,
    marginBottom: 6,
  },
  faqCard: {
    alignSelf: "stretch",
    backgroundColor: Colores.crema,
    borderColor: Colores.marronOscuro,
    borderRadius: 4,
    borderWidth: 2,
    overflow: "hidden",
  },
  faqItem: {
    backgroundColor: Colores.crema,
  },
  faqDivider: {
    borderBottomColor: Colores.navInactivo,
    borderBottomWidth: 1,
  },
  questionRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    minHeight: 36,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  question: {
    ...EstilosTexto.cardTitulo,
    color: Colores.marronOscuro,
    flex: 1,
    paddingRight: 8,
  },
  expandIcon: {
    alignItems: "center",
    backgroundColor: Colores.superficie,
    borderColor: Colores.marronOscuro,
    borderRadius: 1,
    borderWidth: 2,
    height: 16,
    justifyContent: "center",
    width: 16,
  },
  expandIconOpen: {
    backgroundColor: Colores.verdeOscuro,
  },
  expandIconText: {
    color: Colores.marronOscuro,
    fontFamily: fuentePixelBold,
    fontSize: 12,
    lineHeight: 13,
  },
  expandIconTextOpen: {
    color: "#FFFFFF",
  },
  answer: {
    ...EstilosTexto.cuerpo,
    backgroundColor: Colores.superficie,
    color: Colores.marronTexto,
    paddingHorizontal: 12,
    paddingBottom: 22,
    paddingTop:20,
  },
  supportCard: {
    alignSelf: "stretch",
    backgroundColor: Colores.crema,
    borderColor: Colores.marronOscuro,
    borderRadius: 4,
    borderWidth: 2,
    marginTop: 12,
    padding: 12,
  },
  supportTitle: {
    ...EstilosTexto.cardTitulo,
    color: Colores.marronOscuro,
  },
  supportMessage: {
    ...EstilosTexto.cuerpo,
    color: Colores.marronTexto,
    marginTop: 8,
  },
  supportButton: {
    alignItems: "center",
    borderColor: Colores.marronOscuro,
    borderRadius: 3,
    borderWidth: 2,
    justifyContent: "center",
    marginTop: 8,
    minHeight: 36,
    paddingHorizontal: 8,
  },
  supportButtonText: {
    ...EstilosTexto.boton,
    color: Colores.marronOscuro,
  },
});