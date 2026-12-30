import { useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";
import DropDownPicker from "react-native-dropdown-picker";
import { useTranslation } from "react-i18next";
import { normalizeLanguage } from "@/i18n";
import { getCountries } from "@/utils/countries";
import { useDropdownLocale } from "@/hooks/useDropdownLocale";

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
  const { language, translation } = useDropdownLocale();
  const activeLanguage = normalizeLanguage(i18n.language);
  const [open, setOpen] = useState(false);

  const items = useMemo(() => {
    const countries = getCountries(activeLanguage).map((country) => ({
      label: country.name,
      value: country.code,
    }));
    if (includeNone) {
      return [{ label: t("events.countryNone"), value: "" }, ...countries];
    }
    return countries;
  }, [activeLanguage, includeNone, t]);

  return (
    <View style={styles.container}>
      <DropDownPicker
        open={open}
        value={value}
        items={items}
        setOpen={setOpen}
        setValue={(callback) => {
          const next =
            typeof callback === "function" ? callback(value) : callback;
          onChange(typeof next === "string" ? next : "");
        }}
        searchable
        searchPlaceholder={t("events.countrySearch")}
        language={language}
        translation={translation}
        placeholder={placeholder ?? t("events.countryPlaceholder")}
        testID={testID}
        listMode="MODAL"
        style={styles.picker}
        dropDownContainerStyle={styles.dropdown}
        textStyle={styles.text}
        placeholderStyle={styles.placeholder}
        listItemLabelStyle={styles.text}
        selectedItemLabelStyle={styles.selectedText}
        searchTextInputProps={{
          style: {
            color: "#F0F0F0",
            borderWidth: 1,
            borderColor: "#3A3A3A",
            borderRadius: 8,
            paddingHorizontal: 10,
            paddingVertical: 6,
            backgroundColor: "#1E1E1E",
          },
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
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
