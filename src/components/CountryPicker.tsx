import { useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";
import DropDownPicker from "react-native-dropdown-picker";
import { useTranslation } from "react-i18next";
import { normalizeLanguage } from "@/i18n";
import { getCountries } from "@/utils/countries";
import { useDropdownLocale } from "@/hooks/useDropdownLocale";
import { T } from "@/theme";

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
        theme="DARK"
        listMode="MODAL"
        style={styles.picker}
        dropDownContainerStyle={styles.dropdown}
        modalContentContainerStyle={styles.modalContent}
        listItemContainerStyle={styles.listItem}
        selectedItemContainerStyle={styles.selectedItem}
        itemSeparatorStyle={styles.separator}
        searchContainerStyle={styles.searchContainer}
        textStyle={styles.text}
        placeholderStyle={styles.placeholder}
        searchPlaceholderTextColor={T.textMuted}
        listItemLabelStyle={styles.text}
        selectedItemLabelStyle={styles.selectedText}
        searchTextInputProps={{
          placeholderTextColor: T.textMuted,
          style: styles.searchInput,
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
    backgroundColor: T.bgCard,
    borderColor: T.border,
    borderRadius: 8,
    minHeight: 48,
  },
  dropdown: {
    backgroundColor: T.bgCard,
    borderColor: T.border,
    borderRadius: 8,
  },
  modalContent: {
    flex: 1,
    backgroundColor: T.bg,
  },
  listItem: {
    backgroundColor: T.bg,
  },
  selectedItem: {
    backgroundColor: T.bgElevated,
  },
  separator: {
    backgroundColor: T.border,
  },
  searchContainer: {
    backgroundColor: T.bg,
    borderBottomColor: T.border,
  },
  text: {
    color: T.text,
    fontSize: 15,
  },
  placeholder: {
    color: T.textMuted,
    fontSize: 15,
  },
  selectedText: {
    color: T.accent,
    fontWeight: "600",
  },
  searchInput: {
    color: T.text,
    borderWidth: 1,
    borderColor: T.border,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: T.bgCard,
  },
});
