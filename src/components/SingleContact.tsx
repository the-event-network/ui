import { Dimensions, StyleSheet, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { getCountryName } from "@/utils/countries";

interface ISingleContactProps {
  username: string;
  country?: string | null;
}

const windowWidth = Dimensions.get("window").width;

export default ({ username, country }: ISingleContactProps) => {
  const { i18n } = useTranslation();
  const countryName = country ? getCountryName(country, i18n.language) : "";

  return (
    <View style={styles.container}>
      <Text style={styles.username}>{username}</Text>
      {!!countryName && <Text style={styles.country}>{countryName}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: windowWidth,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: 20,
  },
  username: {
    color: "#fff",
    position: "absolute",
    left: "5%",
    fontWeight: "bold",
    fontSize: 18,
  },
  country: {
    color: "#fff",
    position: "absolute",
    left: "70%",
    right: "5%",
    fontWeight: "bold",
    fontSize: 15,
  },
});
