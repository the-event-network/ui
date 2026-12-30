import { View, Text, StyleSheet } from "react-native";
import { Entypo } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import EventResponse from "@/interfaces/responses/Event";
import { getCreator } from "@/utils/event/creator";

interface IEventOrganizerProps {
  event: EventResponse;
  rating?: number;
}

const EventOrganizer = ({ event, rating }: IEventOrganizerProps) => {
  const { t, i18n } = useTranslation();
  const language = i18n.language === "es" ? "es" : "en";
  const creator = getCreator(event.createdBy);
  const username = creator?.username ?? "";
  const formatter = new Intl.NumberFormat(language, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const formattedRating =
    typeof rating === "number" ? formatter.format(rating) : null;
  const formattedMax = formatter.format(5);

  return (
    <View>
      <View style={styles.container}>
        <Text style={styles.logoText}>{t("event.organizer")}</Text>
      </View>
      <View style={styles.container}>
        <Text style={styles.p}>{username}</Text>
        <Text style={styles.p}>
          {formattedRating !== null && (
            <View style={styles.ratingContainer}>
              {formattedRating}/{formattedMax}
              <Entypo name="star" size={20} color={"#fdd835"} />
            </View>
          )}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
  },
  p: {
    fontSize: 18,
    color: "#fff",
    paddingRight: 40,
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  logoText: {
    color: "#F0F0F0",
    fontWeight: "700",
    fontSize: 18,
    marginBottom: 10,
    marginTop: 24,
  },
});

export default EventOrganizer;
