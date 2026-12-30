import { render } from "@testing-library/react-native";
import { Provider } from "react-redux";
import i18n from "@/i18n";
import store from "@/state/store";
import { updateUser } from "@/state/user";
import LanguageSelector from "@/components/LanguageSelector";

describe("LanguageSelector active state", () => {
  beforeEach(async () => {
    await i18n.changeLanguage("en");
  });

  it("highlights the active resolved language, not a stale profile language", async () => {
    store.dispatch(updateUser({ language: "en" }));
    await i18n.changeLanguage("es");
    const { getByTestId } = await render(
      <Provider store={store}>
        <LanguageSelector includeNone />
      </Provider>,
    );
    expect(getByTestId("language-es").props.accessibilityState.selected).toBe(
      true,
    );
    expect(getByTestId("language-en").props.accessibilityState.selected).toBe(
      false,
    );
    expect(getByTestId("language-none").props.accessibilityState.selected).toBe(
      false,
    );
  });
});
