import { useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { useTranslation } from "react-i18next";
import GenericButton from "@/components/GenericButton";
import { enroll, discardUser } from "@/services/event";
import { useDispatch, useSelector } from "react-redux";
import EventResponse from "@/interfaces/responses/Event";
import { addUserEvent, removeUserEvent } from "@/state/user";
import handleError from "@/utils/handleError";
import { formatDate } from "@/utils/formatDate";
import { getCreatorId } from "@/utils/event/creator";
import { RootState } from "@/state/store";

export default () => {
  const { t, i18n } = useTranslation();
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();

  const event = useSelector((state: RootState) => state.selectedEvent);
  const user = useSelector((state: RootState) => state.user);

  const handleEnroll = async () => {
    setLoading(true);
    try {
      await enroll(event._id);
      dispatch(addUserEvent(event));
    } catch (err) {
      handleError(err);
    }
    setLoading(false);
  };

  const handleStopParticipating = async () => {
    setLoading(true);
    try {
      await discardUser(event._id);
      dispatch(removeUserEvent(event._id));
    } catch (err) {
      handleError(err);
    }
    setLoading(false);
  };

  const isCreator = user._id && getCreatorId(event.createdBy) === user._id;

  return (
    <View>
      {user._id && event._id && !isCreator && (
        <View style={styles.buttonContainer}>
          {!user.events?.some(
            (userEvent: EventResponse) => userEvent._id === event._id,
          ) ? (
            <View>
              {!loading ? (
                <GenericButton
                  text={t("event.join")}
                  onPress={handleEnroll}
                  buttonStyle={styles.button}
                />
              ) : (
                <GenericButton
                  text={t("common.loading")}
                  buttonStyle={styles.button}
                />
              )}
            </View>
          ) : (
            <View>
              {!loading ? (
                <GenericButton
                  text={t("event.stopParticipating")}
                  buttonStyle={styles.button}
                  onPress={handleStopParticipating}
                />
              ) : (
                <GenericButton
                  text={t("common.loading")}
                  buttonStyle={styles.button}
                />
              )}
            </View>
          )}
        </View>
      )}
      <View>
        <Text style={styles.logoText}>{t("event.date")}</Text>
        <Text style={styles.text}>
          {formatDate(event.start_date, i18n.language)}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  text: {
    fontWeight: "300",
    fontSize: 18,
    color: "#fff",
  },
  buttonContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  button: {
    borderRadius: 5,
  },
  logoText: {
    color: "#aaa",
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 1,
    textTransform: "uppercase",
    marginBottom: 4,
    marginTop: 20,
  },
});
