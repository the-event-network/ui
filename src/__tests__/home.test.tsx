jest.mock("@react-navigation/native", () => ({
  useNavigation: () => ({ navigate: jest.fn() }),
}));
jest.mock("@/services/event", () => ({
  getEvents: jest.fn(),
  getRecommendedEvents: jest.fn(),
  getUserEvents: jest.fn(),
  getCreatedEvents: jest.fn(),
  getEvent: jest.fn(),
}));
jest.mock("@/components/SwiperComponent", () => {
  const React = require("react");
  const { Text } = require("react-native");
  return {
    SwiperComponent: ({ events }: { events: { _id: string }[] }) =>
      React.createElement(
        Text,
        { testID: "swiper" },
        `${events.length} events`,
      ),
  };
});

import { render, waitFor } from "@testing-library/react-native";
import { Provider } from "react-redux";
import i18n from "@/i18n";
import store from "@/state/store";
import { clearUser, setUser } from "@/state/user";
import { setRefetch } from "@/state/common";
import HomeScreen from "@/screens/HomeScreen";
import {
  getEvents,
  getRecommendedEvents,
  getUserEvents,
  getCreatedEvents,
} from "@/services/event";
import EventResponse from "@/interfaces/responses/Event";

const mockedGetEvents = jest.mocked(getEvents);
const mockedRecommended = jest.mocked(getRecommendedEvents);
const mockedMine = jest.mocked(getUserEvents);
const mockedCreated = jest.mocked(getCreatedEvents);

const event: EventResponse = {
  _id: "e1",
  title: "Country Event",
  description: "Desc",
  location: "Puebla",
  start_date: "2027-07-18T12:00:00.000Z",
  end_date: "2027-07-18T14:00:00.000Z",
  img: "",
  category: { _id: "c1", name: "Default" },
  comments: [],
  createdBy: "u1",
  private: false,
  country: "MX",
};

describe("HomeScreen feed independence", () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    store.dispatch(clearUser());
    await i18n.changeLanguage("en");
  });

  it("keeps the country feed visible when every personalized section fails", async () => {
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
    mockedGetEvents.mockResolvedValue({
      data: [event],
      total: 1,
      meta: {
        country: "MX",
        city: "Puebla",
        latitude: 19.04,
        longitude: -98.2,
        source: "profile",
      },
    });
    mockedRecommended.mockRejectedValue(new Error("recommended down"));
    mockedMine.mockRejectedValue(new Error("my events down"));
    mockedCreated.mockRejectedValue(new Error("created down"));

    const { findByText, findAllByText } = await render(
      <Provider store={store}>
        <HomeScreen />
      </Provider>,
    );

    expect(await findByText("Events in Mexico")).toBeTruthy();
    expect(await findByText("Country Event")).toBeTruthy();
    await waitFor(async () => {
      const errors = await findAllByText(i18n.t("errors.unknown"));
      expect(errors.length).toBe(3);
    });
  });

  it("shows the all-events header and empty state when source is none", async () => {
    mockedGetEvents.mockResolvedValue({
      data: [],
      total: 0,
      meta: {
        country: null,
        city: null,
        latitude: null,
        longitude: null,
        source: "none",
      },
    });

    const { findByText, getAllByText } = await render(
      <Provider store={store}>
        <HomeScreen />
      </Provider>,
    );

    expect(await findByText("All Events")).toBeTruthy();
    expect(await findByText("No events yet")).toBeTruthy();
    expect(getAllByText("Showing all public events").length).toBeGreaterThan(0);
  });

  it("refetches the country feed when setRefetch toggles", async () => {
    mockedGetEvents.mockResolvedValue({
      data: [],
      total: 0,
      meta: {
        country: null,
        city: null,
        latitude: null,
        longitude: null,
        source: "none",
      },
    });

    const { findByText } = await render(
      <Provider store={store}>
        <HomeScreen />
      </Provider>,
    );
    await findByText("All Events");
    await waitFor(() => expect(mockedGetEvents).toHaveBeenCalledTimes(1));

    store.dispatch(setRefetch());
    await waitFor(() => expect(mockedGetEvents).toHaveBeenCalledTimes(2));
  });
});
