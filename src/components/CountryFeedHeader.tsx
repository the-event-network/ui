import { useTranslation } from "react-i18next";
import { StyleSheet, Text, View } from "react-native";
import { EventMeta } from "@/interfaces/Paginated";
import { getCountryName } from "@/utils/countries";
import { T } from "@/theme";

interface ICountryFeedHeaderProps {
  meta?: EventMeta;
}

export default function CountryFeedHeader({ meta }: ICountryFeedHeaderProps) {
  const { t, i18n } = useTranslation();
  const language = i18n.language;

  if (!meta) return null;

  const hasCountry = meta.source !== "none" && Boolean(meta.country);
  const title = hasCountry
    ? t("home.countryLabel", {
        country: getCountryName(meta.country, language),
      })
    : t("home.allEvents");
  const sourceKey =
    meta.source === "profile"
      ? "home.sourceProfile"
      : meta.source === "ip"
        ? "home.sourceIp"
        : "home.sourceNone";

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.source}>{t(sourceKey)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 4,
    gap: 2,
  },
  title: {
    color: T.text,
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  source: {
    color: T.textMuted,
    fontSize: 12,
    fontWeight: "500",
  },
});
