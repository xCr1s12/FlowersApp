import { StyleSheet, Text, View } from "react-native";

import Check from "../assets/iconos-svg/formularios/check-blanco.svg";
import { Colores, EstilosTexto } from "../constants/tema";
import { getPasswordRequirements } from "../utils/passwordValidation";
import { useTranslation } from "react-i18next";

export default function PasswordStrength({ password }) {
  const { t } = useTranslation("common");

  if (!password) {
    return null;
  }

  const checks = getPasswordRequirements(password);
  const [lengthRequirement, ...otherRequirements] = checks;
  const passedOtherRequirements = otherRequirements.filter(
    (requirement) => requirement.valid,
  ).length;
  const strength =
    lengthRequirement.valid && passedOtherRequirements === otherRequirements.length
      ? { key: "passwordStrength.strong", bars: 4, color: Colores.verde }
      : lengthRequirement.valid && passedOtherRequirements >= 2
        ? { key: "passwordStrength.medium", bars: 2, color: Colores.dorado }
        : { key: "passwordStrength.weak", bars: 1, color: Colores.aviso };

  return (
    <View
      accessibilityLabel={t("accessibility.passwordSecurity", { strength: t(strength.key).toLowerCase() })}
      style={styles.container}
    >
      <View style={styles.labels}>
        <Text style={styles.label}>{t("passwordStrength.security")}</Text>
        <Text style={styles.label}>{t(strength.key)}</Text>
      </View>
      <View style={styles.bars}>
        {Array.from({ length: 4 }, (_, index) => (
          <View
            key={index}
            style={[
              styles.bar,
              { backgroundColor: index < strength.bars ? strength.color : Colores.crema },
            ]}
          />
        ))}
      </View>
      <View style={styles.checks}>
        {checks.map(({ valid }, index) => {
          const requirementKeys = [
            "passwordStrength.length",
            "passwordStrength.uppercase",
            "passwordStrength.number",
            "passwordStrength.symbol",
          ];
          const label = t(requirementKeys[index]);

          return (
            <View
              key={requirementKeys[index]}
              accessibilityRole="checkbox"
              accessibilityLabel={label}
              accessibilityState={{ checked: valid }}
              style={styles.checkRow}
            >
              <View style={[styles.checkbox, valid && styles.checkboxValid]} >
                {valid ? <Check width={14} height={10} /> : null}
              </View>
              <Text style={styles.checkLabel}>{label}</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    marginTop: 8,
  },
  labels: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 5,
  },
  label: {
    ...EstilosTexto.cardTitulo,
    color: Colores.marronTexto,
    lineHeight: 13,
  },
  bars: {
    width: "100%",
    flexDirection: "row",
    gap: 5,
  },
  bar: {
    flex: 1,
    height: 12,
    borderWidth: 2,
    borderColor: Colores.marronOscuro,
  },
  checks: {
    gap: 5,
    marginTop: 10,
  },
  checkRow: {
    minHeight: 25,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  checkbox: {
    width: 25,
    height: 25,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: Colores.marronTexto,
    borderRadius: 2,
  },
  checkboxValid: {
    borderColor: Colores.verdeOscuro,
    backgroundColor: Colores.verdeOscuro,
  },
  checkLabel: {
    ...EstilosTexto.cardTitulo,
    color: Colores.marronTexto,
    lineHeight: 17,
  },
});
