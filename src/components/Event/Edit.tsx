import { View } from "react-native";
import GenericButton from "@/components/GenericButton";
import { ParamListBase, useNavigation } from "@react-navigation/native";
import { deleteEvent } from "@/services/event";
import { useDispatch, useSelector } from "react-redux";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useTranslation } from "react-i18next";
import EventResponse from "@/interfaces/responses/Event";
import handleError from "@/utils/handleError";
import { removeEventFromUser } from "@/state/user";
import { removeEvent } from "@/state/events";
import { RootState } from "@/state/store";
import { getCreatorId } from "@/utils/event/creator";

interface IEventEditProps {
  event: EventResponse;
}

export default ({ event }: IEventEditProps) => {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<ParamListBase>>();
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.user);

  const isOwner = !!user._id && user._id === getCreatorId(event.createdBy);

  const handleDelete = async () => {
    if (!event._id) return;
    try {
      await deleteEvent(event._id);
      dispatch(removeEventFromUser(event._id));
      dispatch(removeEvent(event._id));
      navigation.navigate("home");
    } catch (err) {
      handleError(err);
    }
  };

  if (!isOwner) return null;

  return (
    <View style={{ gap: 10, marginVertical: 10 }}>
      <GenericButton
        text={t("event.editEvent")}
        onPress={() => navigation.navigate("edit-event")}
      />
      <GenericButton text={t("event.deleteEvent")} onPress={handleDelete} />
    </View>
  );
};
