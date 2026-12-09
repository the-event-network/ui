import { useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";
import MultipleDropdown from "../MultipleDropdown";
import RadioButton from "../RadioButton";
import GenericButton from "../GenericButton";
import { getUserFriends, inviteUsers } from "@/services/user";
import EventResponse from "@/interfaces/responses/Event";
import IOption from "@/interfaces/Option";
import handleError from "@/utils/handleError";
import fromResponseToForm from "@/utils/event/fromResponseToForm";
import { toast } from "react-toastify";
import fromResponsesToOptionSelect from "@/utils/user/fromResponsesToOptionSelect";
import AsyncState from "@/components/AsyncState";
import { useResource } from "@/hooks/useResource";

interface IEventInviteProps {
  event: EventResponse;
}

const sendMethods: IOption[] = [
  { label: "Email", value: "email" },
  { label: "WhatsApp", value: "phone" },
];

const EventInvite = ({ event }: IEventInviteProps) => {
  const [sendMethod, setSendMethod] = useState<IOption>(sendMethods[0]);
  const [invited, setInvited] = useState<string[]>([]);

  const { data, loading, error, reload } = useResource(async () => {
    const { data } = await getUserFriends();
    return data;
  }, [event._id]);

  const friendsDropdown = useMemo(
    () => fromResponsesToOptionSelect(data ?? []),
    [data],
  );

  const handleChange = (option: IOption) => {
    setSendMethod(option);
  };

  const handleInvite = async () => {
    try {
      const form = fromResponseToForm(event);
      await inviteUsers(invited, form, sendMethod.value);
      toast.success("Invites sent successfully");
    } catch (err) {
      handleError(err);
    }
  };

  return (
    <AsyncState loading={loading} error={error} onRetry={reload}>
      <View style={styles.input}>
        {friendsDropdown[0] && (
          <>
            <MultipleDropdown
              data={friendsDropdown}
              selectedValues={invited}
              onSelect={(selectedItems: string[]) => {
                setInvited(selectedItems);
              }}
              placeholder="Invite friends"
            />
            <RadioButton
              options={sendMethods}
              onSelect={handleChange}
              defaultValue={sendMethod}
            />
          </>
        )}

        {invited[0] && (
          <GenericButton
            text={"Invite"}
            buttonStyle={{ marginHorizontal: 50 }}
            onPress={handleInvite}
          />
        )}
      </View>
    </AsyncState>
  );
};

export default EventInvite;

const styles = StyleSheet.create({
  input: {
    justifyContent: "center",
    flexDirection: "row",
  },
});
