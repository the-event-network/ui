const mockNavigate = jest.fn();

jest.mock("@react-navigation/native", () => ({
  useNavigation: () => ({ navigate: mockNavigate }),
}));

import { render } from "@testing-library/react-native";
import { StyleSheet } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import type { EdgeInsets } from "react-native-safe-area-context";
import { Provider } from "react-redux";
import i18n from "@/i18n";
import store from "@/state/store";
import { Navbar } from "@/components/Navbar";
import BottomNavbar from "@/navigation/BottomNavbar";
import {
  bottomNavbarPadding,
  keyboardAvoidingBehavior,
  navbarTopPadding,
} from "@/utils/layout";

const insets = (values: Partial<EdgeInsets> = {}): EdgeInsets => ({
  top: 0,
  right: 0,
  bottom: 0,
  left: 0,
  ...values,
});

const metrics = (value: EdgeInsets) => ({
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: value,
});

describe("safe area layout", () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await i18n.changeLanguage("en");
  });

  it("resolves navbar top padding from native insets with a 48dp minimum and 20dp on web", () => {
    expect(navbarTopPadding(insets(), "ios")).toBe(48);
    expect(navbarTopPadding(insets(), "android")).toBe(48);
    expect(navbarTopPadding(insets({ top: 64 }), "android")).toBe(64);
    expect(navbarTopPadding(insets({ top: 44 }), "web")).toBe(20);
  });

  it("adds the bottom inset to the bottom navbar base padding", () => {
    expect(bottomNavbarPadding(insets())).toBe(10);
    expect(bottomNavbarPadding(insets({ bottom: 34 }))).toBe(44);
  });

  it("uses padding keyboard avoidance on native and none on web", () => {
    expect(keyboardAvoidingBehavior("android")).toBe("padding");
    expect(keyboardAvoidingBehavior("ios")).toBe("padding");
    expect(keyboardAvoidingBehavior("web")).toBeUndefined();
  });

  it("pads the top navbar with the device top inset above the minimum", async () => {
    const { getByTestId } = await render(
      <Provider store={store}>
        <SafeAreaProvider initialMetrics={metrics(insets({ top: 64 }))}>
          <Navbar />
        </SafeAreaProvider>
      </Provider>,
    );

    expect(
      StyleSheet.flatten(getByTestId("navbar").props.style).paddingTop,
    ).toBe(64);
  });

  it("keeps the 48dp navbar minimum when the top inset is smaller", async () => {
    const { getByTestId } = await render(
      <Provider store={store}>
        <SafeAreaProvider initialMetrics={metrics(insets({ top: 24 }))}>
          <Navbar />
        </SafeAreaProvider>
      </Provider>,
    );

    expect(
      StyleSheet.flatten(getByTestId("navbar").props.style).paddingTop,
    ).toBe(48);
  });

  it("pads the bottom navbar with the device bottom inset", async () => {
    const { getByTestId } = await render(
      <Provider store={store}>
        <SafeAreaProvider initialMetrics={metrics(insets({ bottom: 34 }))}>
          <BottomNavbar />
        </SafeAreaProvider>
      </Provider>,
    );

    const style = StyleSheet.flatten(getByTestId("bottom-navbar").props.style);
    expect(style.paddingBottom).toBe(44);
    expect(style.padding).toBe(10);
  });
});
