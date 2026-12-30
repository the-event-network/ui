interface CapturedPickerProps {
  language?: string;
  translation?: {
    PLACEHOLDER?: string;
    SEARCH_PLACEHOLDER?: string;
    SELECTED_ITEMS_COUNT_TEXT?: string;
    NOTHING_TO_SHOW?: string;
  };
  searchPlaceholder?: string;
  theme?: string;
  modalContentContainerStyle?: StyleProp<ViewStyle>;
  listItemContainerStyle?: StyleProp<ViewStyle>;
  selectedItemContainerStyle?: StyleProp<ViewStyle>;
  placeholderStyle?: StyleProp<TextStyle>;
  searchPlaceholderTextColor?: string;
  searchTextInputProps?: {
    placeholderTextColor?: string;
    style?: StyleProp<TextStyle>;
  };
  setValue?: (value: unknown) => void;
  onChangeValue?: (value: unknown) => void;
}

const captured: { current?: CapturedPickerProps } = {};

jest.mock("react-native-dropdown-picker", () => {
  const React = require("react");
  const { View } = require("react-native");
  return {
    __esModule: true,
    default: (props: CapturedPickerProps) => {
      captured.current = props;
      return React.createElement(View, { testID: "dropdown" });
    },
  };
});

import { render } from "@testing-library/react-native";
import { StyleSheet } from "react-native";
import type { StyleProp, TextStyle, ViewStyle } from "react-native";
import i18n from "@/i18n";
import { T } from "@/theme";
import CountryPicker from "@/components/CountryPicker";

function flattenStyle(style: StyleProp<TextStyle> | undefined): TextStyle;
function flattenStyle(style: StyleProp<ViewStyle> | undefined): ViewStyle;
function flattenStyle(
  style: StyleProp<ViewStyle | TextStyle> | undefined,
): ViewStyle | TextStyle {
  const flat = StyleSheet.flatten(style);
  if (!flat) throw new Error("style not rendered");
  return flat;
}

describe("CountryPicker localization and callback", () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    captured.current = undefined;
    await i18n.changeLanguage("en");
  });

  it("passes localized dropdown props and a country-specific search placeholder", async () => {
    await render(<CountryPicker value="" onChange={jest.fn()} />);
    expect(captured.current?.language).toBe("EN");
    expect(captured.current?.searchPlaceholder).toBe("Search country...");
    expect(captured.current?.translation).toEqual(
      expect.objectContaining({
        NOTHING_TO_SHOW: "No results",
        SEARCH_PLACEHOLDER: "Type to search...",
        SELECTED_ITEMS_COUNT_TEXT: "{count} selected",
      }),
    );
  });

  it("uses a dark modal background and dark item/search styles", async () => {
    await render(<CountryPicker value="" onChange={jest.fn()} />);
    expect(captured.current?.theme).toBe("DARK");
    expect(
      flattenStyle(captured.current?.modalContentContainerStyle)
        .backgroundColor,
    ).toBe(T.bg);
    expect(
      flattenStyle(captured.current?.listItemContainerStyle).backgroundColor,
    ).toBe(T.bg);
    expect(
      flattenStyle(captured.current?.selectedItemContainerStyle)
        .backgroundColor,
    ).toBe(T.bgElevated);
    expect(captured.current?.searchPlaceholderTextColor).toBe(T.textMuted);
    expect(captured.current?.searchTextInputProps?.placeholderTextColor).toBe(
      T.textMuted,
    );
    expect(
      flattenStyle(captured.current?.searchTextInputProps?.style)
        .backgroundColor,
    ).toBe(T.bgCard);
    expect(flattenStyle(captured.current?.placeholderStyle).color).toBe(
      T.textMuted,
    );
  });

  it("uses Spanish translations", async () => {
    await i18n.changeLanguage("es");
    await render(<CountryPicker value="MX" onChange={jest.fn()} />);
    expect(captured.current?.language).toBe("ES");
    expect(captured.current?.searchPlaceholder).toBe("Buscar país...");
    expect(captured.current?.translation).toEqual(
      expect.objectContaining({
        NOTHING_TO_SHOW: "Sin resultados",
        SEARCH_PLACEHOLDER: "Escribe para buscar...",
      }),
    );
  });

  it("calls onChange once when a value is selected", async () => {
    const onChange = jest.fn();
    await render(<CountryPicker value="" onChange={onChange} />);
    expect(captured.current?.onChangeValue).toBeUndefined();
    captured.current?.setValue?.((current: unknown) => {
      expect(current).toBe("");
      return "MX";
    });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith("MX");
  });
});
