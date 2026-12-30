import { useTranslation } from "react-i18next";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Language } from "@/i18n";
import { useLanguage } from "@/hooks/useLanguage";
import { T } from "@/theme";

const OPTIONS: { value: Language; key: string }[] = [
  { value: "en", key: "language.english" },
  { value: "es", key: "language.spanish" },
];

interface ILanguageSelectorProps {
  includeNone?: boolean;
  selectedValue?: Language | "";
}

export default function LanguageSelector({
  includeNone = false,
  selectedValue,
}: ILanguageSelectorProps) {
  const { t } = useTranslation();
  const { language, setLanguage } = useLanguage();
  const activeValue = selectedValue !== undefined ? selectedValue : language;

  return (
    <View style={styles.row}>
      {OPTIONS.map((option) => {
        const active = activeValue === option.value;
        return (
          <TouchableOpacity
            key={option.value}
            testID={`language-${option.value}`}
            style={[styles.option, active && styles.optionActive]}
            onPress={() => setLanguage(option.value)}
          >
            <Text style={[styles.label, active && styles.labelActive]}>
              {t(option.key)}
            </Text>
          </TouchableOpacity>
        );
      })}
      {includeNone && (
        <TouchableOpacity
          testID="language-none"
          style={[styles.option, activeValue === "" && styles.optionActive]}
          onPress={() => setLanguage("")}
        >
          <Text
            style={[styles.label, activeValue === "" && styles.labelActive]}
          >
            {t("common.none")}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: 6,
    flexWrap: "wrap",
    justifyContent: "flex-end",
  },
  option: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: T.radius.md,
    borderWidth: 1,
    borderColor: T.border,
    backgroundColor: T.bgCard,
  },
  optionActive: {
    borderColor: T.accent,
    backgroundColor: T.accentDim,
  },
  label: {
    color: T.textMuted,
    fontSize: 12,
    fontWeight: "600",
  },
  labelActive: {
    color: T.accent,
  },
});
