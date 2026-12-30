import { StyleSheet, Text, View } from "react-native";
import { T } from "@/theme";

export default function SectionHeader({ label }: { label: string }) {
  return (
    <View style={styles.row}>
      <View style={styles.dot} />
      <Text style={styles.text}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 32,
    marginBottom: 14,
    gap: 8,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: T.accent,
  },
  text: {
    fontSize: 13,
    fontWeight: "700",
    color: T.text,
    letterSpacing: 1.5,
    textTransform: "uppercase",
  },
});
