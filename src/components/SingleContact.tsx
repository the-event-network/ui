import { StyleSheet, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { getCountryName } from "@/utils/countries";
import { T } from "@/theme";

interface ISingleContactProps {
  username: string;
  country?: string | null;
}

export default ({ username, country }: ISingleContactProps) => {
  const { i18n } = useTranslation();
  const countryName = country ? getCountryName(country, i18n.language) : "";

  return (
    <View style={styles.container}>
      <Text style={styles.username} numberOfLines={1} ellipsizeMode="tail">
        {username}
      </Text>
      {!!countryName && (
        <Text style={styles.country} numberOfLines={1} ellipsizeMode="tail">
          {countryName}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: "100%",
    minHeight: 40,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
  username: {
    color: T.text,
    flex: 1,
    fontWeight: "700",
    fontSize: 17,
  },
  country: {
    color: T.textMuted,
    flexShrink: 1,
    maxWidth: "45%",
    textAlign: "right",
    fontWeight: "600",
    fontSize: 13,
  },
});
