const mockNavigate = jest.fn();

jest.mock("@react-navigation/native", () => ({
  useNavigation: () => ({ navigate: mockNavigate }),
}));

jest.mock("@/services/auth", () => ({
  login: jest.fn(),
}));

jest.mock("@/services/event", () => ({
  getUserEvents: jest.fn(),
  getCreatedEvents: jest.fn(),
  getRecommendedEvents: jest.fn(),
}));

import { fireEvent, render, waitFor } from "@testing-library/react-native";
import { Provider } from "react-redux";
import i18n from "@/i18n";
import store from "@/state/store";
import { clearUser } from "@/state/user";
import LoginScreen from "@/screens/LoginScreen";
import { login } from "@/services/auth";
import {
  getUserEvents,
  getCreatedEvents,
  getRecommendedEvents,
} from "@/services/event";

const mockedLogin = jest.mocked(login);
const mockedMine = jest.mocked(getUserEvents);
const mockedCreated = jest.mocked(getCreatedEvents);
const mockedRecommended = jest.mocked(getRecommendedEvents);

describe("LoginScreen", () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    store.dispatch(clearUser());
    await i18n.changeLanguage("en");
  });

  it("navigates home even when every personalized section fails", async () => {
    const user = {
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
    };
    mockedLogin.mockResolvedValue({ token: "jwt", user });
    mockedMine.mockRejectedValue(new Error("my-events down"));
    mockedCreated.mockRejectedValue(new Error("created down"));
    mockedRecommended.mockRejectedValue(new Error("recommended down"));

    const { getAllByText, queryByText, root } = await render(
      <Provider store={store}>
        <LoginScreen />
      </Provider>,
    );

    const inputs = root?.queryAll((node) => node.type === "TextInput") ?? [];
    await fireEvent.changeText(inputs[0], "ada");
    await fireEvent.changeText(inputs[1], "Secret1!");
    await fireEvent.press(getAllByText("Sign In")[1]);

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith("home");
    });
    expect(store.getState().user._id).toBe("u1");
    expect(queryByText(i18n.t("auth.signInFailed"))).toBeNull();
    expect(queryByText(i18n.t("errors.server"))).toBeNull();
  });

  it("shows an inline localized error when credentials are rejected", async () => {
    mockedLogin.mockRejectedValue({
      isAxiosError: true,
      response: {
        status: 401,
        data: { message: "Invalid username or password" },
      },
    });

    const { getAllByText, findByText, root } = await render(
      <Provider store={store}>
        <LoginScreen />
      </Provider>,
    );

    const inputs = root?.queryAll((node) => node.type === "TextInput") ?? [];
    await fireEvent.changeText(inputs[0], "ada");
    await fireEvent.changeText(inputs[1], "wrong");
    await fireEvent.press(getAllByText("Sign In")[1]);

    expect(await findByText(i18n.t("errors.invalidCredentials"))).toBeTruthy();
    expect(mockNavigate).not.toHaveBeenCalledWith("home");
  });
});
