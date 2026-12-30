import { Platform } from "react-native";
import * as Contacts from "expo-contacts/legacy";
import { matchContacts } from "@/services/user";
import { PublicProfile } from "@/interfaces/responses/User";

export interface ContactMatchesResult {
  granted: boolean;
  contacts: PublicProfile[];
}

const MAX_PER_LIST = 500;

function collectValues(
  data: Contacts.Contact[],
  selector: (contact: Contacts.Contact) => (string | undefined)[],
): string[] {
  const values = new Set<string>();
  for (const contact of data) {
    for (const value of selector(contact)) {
      if (value && value.trim()) values.add(value.trim());
      if (values.size >= MAX_PER_LIST) return [...values];
    }
  }
  return [...values];
}

export async function fetchContacts(): Promise<ContactMatchesResult> {
  if (Platform.OS === "web") return { granted: false, contacts: [] };
  const { status } = await Contacts.requestPermissionsAsync();
  if (status !== "granted") return { granted: false, contacts: [] };

  const { data } = await Contacts.getContactsAsync({
    fields: [Contacts.Fields.PhoneNumbers, Contacts.Fields.Emails],
  });

  const emails = collectValues(data, (contact) =>
    (contact.emails ?? []).map((email) => email.email),
  );
  const phones = collectValues(data, (contact) =>
    (contact.phoneNumbers ?? []).map((phone) => phone.number),
  );

  if (emails.length === 0 && phones.length === 0) {
    return { granted: true, contacts: [] };
  }

  const { data: matches } = await matchContacts({ emails, phones });
  return { granted: true, contacts: matches };
}
