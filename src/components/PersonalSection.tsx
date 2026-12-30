import { StyleSheet, Text, View } from "react-native";
import EventResponse from "@/interfaces/responses/Event";
import { getErrorMessage } from "@/utils/handleError";
import { T } from "@/theme";
import SectionHeader from "./SectionHeader";
import { SwiperComponent } from "./SwiperComponent";

interface IPersonalSectionProps {
  label: string;
  events: EventResponse[];
  error?: unknown;
  emptyText: string;
  onPress: (event: EventResponse) => void;
}

export default function PersonalSection({
  label,
  events,
  error,
  emptyText,
  onPress,
}: IPersonalSectionProps) {
  return (
    <View>
      <SectionHeader label={label} />
      {error ? (
        <Text style={styles.errorText}>{getErrorMessage(error)}</Text>
      ) : events[0] ? (
        <SwiperComponent events={events} onPress={onPress} />
      ) : (
        <Text style={styles.emptyText}>{emptyText}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  emptyText: {
    color: T.textMuted,
    fontSize: 14,
    marginBottom: 8,
    marginLeft: 2,
    paddingHorizontal: 10,
    marginTop: 12,
  },
  errorText: {
    color: "#FF5C5C",
    fontSize: 14,
    marginBottom: 8,
    marginLeft: 2,
    paddingHorizontal: 10,
    marginTop: 12,
  },
});
