import { useFormikContext } from "formik";
import { useTranslation } from "react-i18next";
import { StyleSheet, Text, View } from "react-native";
import EventForm from "@/interfaces/forms/Event";
import ErrorMsg from "./ErrorMsg";
import CountryPicker from "./CountryPicker";
import { T } from "@/theme";

interface ICountryFieldProps {
  field?: string;
  label?: string;
}

export default function CountryField({
  field = "country",
  label,
}: ICountryFieldProps) {
  const { t } = useTranslation();
  const { values, setFieldValue } = useFormikContext<EventForm>();
  const value = (values[field as keyof EventForm] as string | undefined) ?? "";

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label ?? t("events.country")}</Text>
      <View style={styles.pickerWrapper}>
        <CountryPicker
          value={value}
          onChange={(next) => setFieldValue(field, next)}
          placeholder={t("events.countryPlaceholder")}
        />
      </View>
      <ErrorMsg field={field} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    alignItems: "center",
    marginBottom: 16,
  },
  label: {
    color: T.textMuted,
    fontSize: 11,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 1.2,
    textAlign: "left",
    width: "80%",
    marginBottom: 6,
  },
  pickerWrapper: {
    width: "80%",
  },
});
