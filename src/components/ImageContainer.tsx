import { View, Image, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useTranslation } from "react-i18next";
import { fromDateToDateDescription, formatDistance } from "@/utils/formatDate";
import EventResponse from "@/interfaces/responses/Event";

interface IMainEventProps {
  event: EventResponse;
  onPress: (event: EventResponse) => void;
}

export const ImageContainer = ({ event, onPress }: IMainEventProps) => {
  const { i18n } = useTranslation();
  const language = i18n.language;

  return (
    <TouchableOpacity style={styles.container} onPress={() => onPress(event)}>
      <Image source={{ uri: event?.img }} style={styles.image} />
      <View style={styles.overlay}>
        <Text style={styles.text}>{event?.title}</Text>
        <Text style={styles.subtitle}>
          {event?.start_date &&
            fromDateToDateDescription(event.start_date, language)}
        </Text>
        <Text style={styles.subtitle}>{event?.category?.name}</Text>
        {typeof event?.distanceKm === "number" && (
          <Text style={styles.subtitle}>
            {formatDistance(event.distanceKm, language)}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    position: "relative",
  },
  image: {
    width: "100%",
    height: 200,
  },
  overlay: {
    position: "absolute",
    height: "100%",
    width: "100%",
    justifyContent: "flex-end",
    backgroundColor: "#0004",
    padding: 5,
  },
  text: {
    color: "#FFF",
    fontSize: 20,
    fontWeight: "600",
    marginLeft: 7,
  },
  subtitle: {
    marginLeft: 7,
    color: "#FFF",
    fontSize: 16,
    fontWeight: "500",
  },
});
