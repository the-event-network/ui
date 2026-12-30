import { View, Text, StyleSheet } from "react-native";
import { useTranslation } from "react-i18next";
import Rating from "./Rating";
import EventResponse from "@/interfaces/responses/Event";
import { OwnProfile } from "@/interfaces/responses/User";
import { formatDate } from "@/utils/formatDate";
import { getCreatorId } from "@/utils/event/creator";

interface IEventEndedProps {
  event: EventResponse;
  user: OwnProfile & { events?: EventResponse[] };
}

export default ({ event, user }: IEventEndedProps) => {
  const { t, i18n } = useTranslation();
  const formattedDate = formatDate(event?.end_date, i18n.language);

  return (
    <View>
      <Text style={styles.subtitle}>
        {t("event.endedOn", { date: formattedDate })}
      </Text>

      {user.events?.some((item) => item._id === event._id) &&
        getCreatorId(event.createdBy) !== user._id &&
        event.ended && <Rating event={event} />}
    </View>
  );
};

const styles = StyleSheet.create({
  subtitle: {
    fontSize: 20,
    fontWeight: "500",
    color: "#fff",
    marginTop: 15,
  },
});
