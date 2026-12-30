interface CapturedPickerProps {
  language?: string;
  translation?: {
    PLACEHOLDER?: string;
    SEARCH_PLACEHOLDER?: string;
    SELECTED_ITEMS_COUNT_TEXT?: string;
    NOTHING_TO_SHOW?: string;
  };
  searchPlaceholder?: string;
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
import i18n from "@/i18n";
import CountryPicker from "@/components/CountryPicker";

describe("CountryPicker localization and callback", () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    captured.current = undefined;
    await i18n.changeLanguage("en");
  });

  it("passes localized dropdown props and a country-specific search placeholder", async () => {
    render(<CountryPicker value="" onChange={jest.fn()} />);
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

  it("uses Spanish translations", async () => {
    await i18n.changeLanguage("es");
    render(<CountryPicker value="MX" onChange={jest.fn()} />);
    expect(captured.current?.language).toBe("ES");
    expect(captured.current?.searchPlaceholder).toBe("Buscar país...");
    expect(captured.current?.translation).toEqual(
      expect.objectContaining({
        NOTHING_TO_SHOW: "Sin resultados",
        SEARCH_PLACEHOLDER: "Escribe para buscar...",
      }),
    );
  });

  it("calls onChange once when a value is selected", () => {
    const onChange = jest.fn();
    render(<CountryPicker value="" onChange={onChange} />);
    expect(captured.current?.onChangeValue).toBeUndefined();
    captured.current?.setValue?.((current: unknown) => {
      expect(current).toBe("");
      return "MX";
    });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith("MX");
  });
});
