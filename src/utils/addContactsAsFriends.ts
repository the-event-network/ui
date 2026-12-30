import { getUserFriends, addFriend } from "@/services/user";
import { PublicProfile } from "@/interfaces/responses/User";
import { fetchContacts } from "@/utils/fetchContacts";

const findMissingContacts = (
  contacts: PublicProfile[],
  friends: PublicProfile[],
): PublicProfile[] =>
  contacts.filter(
    (contact) => !friends.some((friend) => friend._id === contact._id),
  );

export const addContactsAsFriends = async (): Promise<void> => {
  const { contacts } = await fetchContacts();
  const { data: friends } = await getUserFriends();
  const missingContacts = findMissingContacts(contacts, friends);
  for (const contact of missingContacts) {
    if (contact._id) await addFriend(contact._id);
  }
};
