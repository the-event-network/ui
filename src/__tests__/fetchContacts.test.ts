jest.mock("expo-contacts/legacy", () => ({
  requestPermissionsAsync: jest.fn(),
  getContactsAsync: jest.fn(),
  Fields: { PhoneNumbers: "phoneNumbers", Emails: "emails" },
}));
jest.mock("@/services/user", () => ({
  matchContacts: jest.fn(),
}));

import * as Contacts from "expo-contacts/legacy";
import { matchContacts } from "@/services/user";
import { fetchContacts } from "@/utils/fetchContacts";

const mockedContacts = jest.mocked(Contacts);
const mockedMatchContacts = jest.mocked(matchContacts);

describe("fetchContacts", () => {
  beforeEach(() => jest.clearAllMocks());

  it("returns not granted without reading contacts or calling the API", async () => {
    mockedContacts.requestPermissionsAsync.mockResolvedValue({
      status: "denied",
    } as Awaited<ReturnType<typeof Contacts.requestPermissionsAsync>>);

    const result = await fetchContacts();
    expect(result).toEqual({ granted: false, contacts: [] });
    expect(mockedContacts.getContactsAsync).not.toHaveBeenCalled();
    expect(mockedMatchContacts).not.toHaveBeenCalled();
  });

  it("sends device emails and phones to matchContacts", async () => {
    mockedContacts.requestPermissionsAsync.mockResolvedValue({
      status: "granted",
    } as Awaited<ReturnType<typeof Contacts.requestPermissionsAsync>>);
    mockedContacts.getContactsAsync.mockResolvedValue({
      data: [
        {
          emails: [{ email: "ada@example.com" }],
          phoneNumbers: [{ number: "+52 222 123 4567" }],
        },
        {
          emails: [{ email: "ada@example.com" }],
          phoneNumbers: [{ number: "+52 222 765 4321" }],
        },
      ],
    } as Awaited<ReturnType<typeof Contacts.getContactsAsync>>);
    const matched = [
      {
        _id: "u1",
        username: "ada",
        first_name: "Ada",
        last_name: "Lovelace",
        profile_img: "",
        country: "MX",
      },
    ];
    mockedMatchContacts.mockResolvedValue({ data: matched, total: 1 });

    const result = await fetchContacts();
    expect(mockedMatchContacts).toHaveBeenCalledWith({
      emails: ["ada@example.com"],
      phones: ["+52 222 123 4567", "+52 222 765 4321"],
    });
    expect(result).toEqual({ granted: true, contacts: matched });
  });
});
