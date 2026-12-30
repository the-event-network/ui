jest.mock("@react-navigation/native", () => ({
  useNavigation: () => ({ navigate: jest.fn() }),
}));
jest.mock("@/utils/fetchContacts", () => ({
  fetchContacts: jest.fn(),
}));

import { render } from "@testing-library/react-native";
import { Provider } from "react-redux";
import i18n from "@/i18n";
import store from "@/state/store";
import { clearUser } from "@/state/user";
import AddContactScreen from "@/screens/AddContactScreen";
import { fetchContacts } from "@/utils/fetchContacts";

const mockedFetchContacts = jest.mocked(fetchContacts);

describe("AddContactScreen guest state", () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    store.dispatch(clearUser());
    await i18n.changeLanguage("en");
  });

  it("shows the same sign-in prompt as Contacts instead of calling contacts or hitting a 401", async () => {
    const { findByText, queryByText } = await render(
      <Provider store={store}>
        <AddContactScreen />
      </Provider>,
    );

    expect(await findByText("Sign in to see your friends")).toBeTruthy();
    expect(queryByText(i18n.t("contact.findFromContacts"))).toBeNull();
    expect(mockedFetchContacts).not.toHaveBeenCalled();
  });
});
