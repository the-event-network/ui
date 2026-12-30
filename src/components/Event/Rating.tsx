import { useEffect, useState } from "react";
import StarRating from "react-native-star-rating-widget";
import { rateEvent, getRating } from "@/services/event";
import { View, Text, StyleSheet } from "react-native";
import { useTranslation } from "react-i18next";
import EventResponse from "@/interfaces/responses/Event";
import handleError from "@/utils/handleError";
import { notifySuccess } from "@/utils/notify";
import AsyncState from "@/components/AsyncState";
import { useResource } from "@/hooks/useResource";

interface IRatingProps {
  event: EventResponse;
}

export default ({ event }: IRatingProps) => {
  const { t } = useTranslation();
  const [rating, setRating] = useState<number>(0);

  const { data, loading, error, reload } = useResource(async () => {
    const { rating: current } = await getRating(event._id);
    return current ?? 0;
  }, [event._id]);

  useEffect(() => {
    if (data !== undefined) setRating(data);
  }, [data]);

  const handleRating = async (newRating: number) => {
    if (!event._id) return;
    try {
      await rateEvent(newRating, event._id);
      setRating(newRating);
      notifySuccess(t("event.rated"));
    } catch (err) {
      handleError(err);
    }
  };

  return (
    <AsyncState loading={loading} error={error} onRetry={reload}>
      <View style={styles.input}>
        <Text style={styles.text}>{t("event.yourRating")}</Text>
        <StarRating rating={rating} onChange={handleRating} />
      </View>
    </AsyncState>
  );
};

const styles = StyleSheet.create({
  input: {
    marginTop: 20,
    flexDirection: "row",
  },
  text: {
    fontWeight: "300",
    fontSize: 18,
    color: "#fff",
    marginTop: 2,
  },
});
