const mockNavigate = jest.fn();

jest.mock("@react-navigation/native", () => ({
  useNavigation: () => ({ navigate: mockNavigate }),
}));
jest.mock("@/services/user", () => ({
  editUser: jest.fn(),
  deleteAccount: jest.fn(),
}));
jest.mock("@/utils/notify", () => ({
  notifySuccess: jest.fn(),
  notifyError: jest.fn(),
}));
jest.mock("@/components/CountryPicker", () => {
  const React = require("react");
  const { View } = require("react-native");
  return () => React.createElement(View, { testID: "country-picker" });
});

import { fireEvent, render, waitFor } from "@testing-library/react-native";
import { Provider } from "react-redux";
import i18n from "@/i18n";
import store from "@/state/store";
import { clearUser, setUser } from "@/state/user";
import { deleteAccount } from "@/services/user";
import ProfileScreen from "@/screens/ProfileScreen";

const mockedDeleteAccount = jest.mocked(deleteAccount);

describe("Profile delete account flow", () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    store.dispatch(clearUser());
    await i18n.changeLanguage("en");
  });

  it("clears the session and shows the Login screen after a successful delete", async () => {
    store.dispatch(
      setUser({
        _id: "u1",
        username: "ada",
        first_name: "Ada",
        last_name: "Lovelace",
        email: "ada@example.com",
        address: "",
        birthdate: "",
        phone: "",
        profile_img: "",
        preferences: [],
        language: "en",
        country: "MX",
      }),
    );
    mockedDeleteAccount.mockResolvedValue();

    const { getByTestId, findByText, findAllByText } = await render(
      <Provider store={store}>
        <ProfileScreen />
      </Provider>,
    );

    await fireEvent.press(getByTestId("delete-account-row"));
    expect(
      await findByText(
        "This permanently deletes your account and all your data. This action cannot be undone.",
      ),
    ).toBeTruthy();
    await fireEvent.press(getByTestId("confirm-dialog-confirm"));

    await waitFor(() => {
      expect(mockedDeleteAccount).toHaveBeenCalledTimes(1);
      expect(store.getState().user._id).toBe("");
      expect(mockNavigate).toHaveBeenCalledWith("login");
    });
    expect((await findAllByText("Sign In")).length).toBeGreaterThanOrEqual(1);
  });
});
