jest.mock("@/components/SwiperComponent", () => {
  const React = require("react");
  const { Text } = require("react-native");
  return {
    SwiperComponent: ({ events }: { events: { _id: string }[] }) =>
      React.createElement(
        Text,
        { testID: "events-swiper" },
        `${events.length} events`,
      ),
  };
});

import { render } from "@testing-library/react-native";
import i18n from "@/i18n";
import PersonalSection from "@/components/PersonalSection";

describe("PersonalSection", () => {
  beforeEach(async () => {
    await i18n.changeLanguage("en");
  });

  it("renders a localized error instead of hiding the section", async () => {
    const { getByText } = await render(
      <PersonalSection
        label="Recommended"
        events={[]}
        error={() => undefined}
        emptyText="No recommendations yet"
        onPress={jest.fn()}
      />,
    );
    expect(getByText("Recommended")).toBeTruthy();
    expect(getByText(i18n.t("errors.unknown"))).toBeTruthy();
  });

  it("renders the empty state when there are no events", async () => {
    const { getByText } = await render(
      <PersonalSection
        label="My Events"
        events={[]}
        emptyText="No enrolled events"
        onPress={jest.fn()}
      />,
    );
    expect(getByText("No enrolled events")).toBeTruthy();
  });

  it("renders events when present", async () => {
    const { getByTestId } = await render(
      <PersonalSection
        label="Created"
        events={[{ _id: "e1" } as never]}
        emptyText="No created events"
        onPress={jest.fn()}
      />,
    );
    expect(getByTestId("events-swiper")).toBeTruthy();
  });
});
