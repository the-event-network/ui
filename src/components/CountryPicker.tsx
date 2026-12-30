import { useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";
import DropDownPicker from "react-native-dropdown-picker";
import { useTranslation } from "react-i18next";
import { normalizeLanguage } from "@/i18n";
import { getCountries } from "@/utils/countries";

interface ICountryPickerProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  includeNone?: boolean;
  testID?: string;
}

export default function CountryPicker({
  value,
  onChange,
  placeholder,
  includeNone = false,
  testID,
}: ICountryPickerProps) {
  const { t, i18n } = useTranslation();
  const language = normalizeLanguage(i18n.language);
  const [open, setOpen] = useState(false);

  const items = useMemo(() => {
    const countries = getCountries(language).map((country) => ({
      label: country.name,
      value: country.code,
    }));
    if (includeNone) {
      return [{ label: t("common.none"), value: "" }, ...countries];
    }
    return countries;
  }, [language, includeNone, t]);

  return (
    <View style={styles.container}>
      <DropDownPicker
        open={open}
        value={value || null}
        items={items}
        setOpen={setOpen}
        setValue={(callback) => {
          const next =
            typeof callback === "function" ? callback(value || null) : callback;
          onChange(next ?? "");
        }}
        onChangeValue={(next) => onChange(next ?? "")}
        searchable
        searchPlaceholder={t("search.placeholder")}
        placeholder={placeholder ?? t("events.countryPlaceholder")}
        testID={testID}
        listMode="MODAL"
        style={styles.picker}
        dropDownContainerStyle={styles.dropdown}
        textStyle={styles.text}
        placeholderStyle={styles.placeholder}
        listItemLabelStyle={styles.text}
        selectedItemLabelStyle={styles.selectedText}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    marginBottom: 16,
  },
  picker: {
    backgroundColor: "#1E1E1E",
    borderColor: "#3A3A3A",
    borderRadius: 8,
    minHeight: 48,
  },
  dropdown: {
    backgroundColor: "#1E1E1E",
    borderColor: "#3A3A3A",
    borderRadius: 8,
  },
  text: {
    color: "#F0F0F0",
    fontSize: 15,
  },
  placeholder: {
    color: "#999",
    fontSize: 15,
  },
  selectedText: {
    color: "#F0F0F0",
    fontWeight: "600",
  },
});
