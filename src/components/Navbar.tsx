import { ParamListBase, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { T } from "@/theme";
import { navbarTopPadding } from "@/utils/layout";

export const Navbar = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<ParamListBase>>();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const isDesktop = width >= 768;

  if (isDesktop) return null;

  return (
    <TouchableOpacity
      testID="navbar"
      style={[styles.container, { paddingTop: navbarTopPadding(insets) }]}
      onPress={() => navigation.navigate("home")}
    >
      <View style={styles.accentBar} />
      <Text style={styles.title}>{t("common.appNameUpper")}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingBottom: 14,
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    borderBottomColor: T.border,
    borderBottomWidth: 1,
    width: "100%",
    backgroundColor: T.bg,
    gap: 10,
  },
  accentBar: {
    width: 3,
    height: 18,
    backgroundColor: T.accent,
    borderRadius: 2,
  },
  title: {
    fontWeight: "800",
    fontSize: 14,
    color: T.text,
    letterSpacing: 2.5,
  },
});
