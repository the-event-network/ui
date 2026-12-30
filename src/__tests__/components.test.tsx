import { render, fireEvent } from "@testing-library/react-native";
import { StyleSheet } from "react-native";
import i18n from "@/i18n";
import CountryFeedHeader from "@/components/CountryFeedHeader";
import ConfirmDialog from "@/components/ConfirmDialog";

describe("localized components", () => {
  beforeEach(async () => {
    await i18n.changeLanguage("en");
  });

  it("shows the country and source label for a profile-based feed", async () => {
    const { getByText } = await render(
      <CountryFeedHeader
        meta={{
          country: "MX",
          city: "Puebla",
          latitude: 19.04,
          longitude: -98.2,
          source: "profile",
        }}
      />,
    );
    expect(getByText("Events in Mexico")).toBeTruthy();
    expect(getByText("Based on your profile")).toBeTruthy();
  });

  it("shows all events when source is none", async () => {
    const { getByText } = await render(
      <CountryFeedHeader
        meta={{
          country: null,
          city: null,
          latitude: null,
          longitude: null,
          source: "none",
        }}
      />,
    );
    expect(getByText("All Events")).toBeTruthy();
    expect(getByText("Showing all public events")).toBeTruthy();
  });

  it("translates the country feed header to Spanish", async () => {
    await i18n.changeLanguage("es");
    const { getByText } = await render(
      <CountryFeedHeader
        meta={{
          country: "MX",
          city: "Puebla",
          latitude: 19.04,
          longitude: -98.2,
          source: "ip",
        }}
      />,
    );
    expect(getByText("Eventos en México")).toBeTruthy();
    expect(getByText("Según tu ubicación")).toBeTruthy();
  });

  it("renders the confirmation dialog and invokes callbacks", async () => {
    const onConfirm = jest.fn();
    const onCancel = jest.fn();
    const { getByText, getByTestId } = await render(
      <ConfirmDialog
        visible
        title="Delete account?"
        message="This cannot be undone."
        cancelLabel="Cancel"
        confirmLabel="Delete account"
        onCancel={onCancel}
        onConfirm={onConfirm}
      />,
    );
    expect(getByText("This cannot be undone.")).toBeTruthy();
    await fireEvent.press(getByTestId("confirm-dialog-confirm"));
    await fireEvent.press(getByTestId("confirm-dialog-cancel"));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it("allows the action row and buttons to wrap and shrink", async () => {
    const { getByTestId } = await render(
      <ConfirmDialog
        visible
        title="Delete account?"
        message="This cannot be undone."
        cancelLabel="Cancelar"
        confirmLabel="Eliminar cuenta"
        onCancel={jest.fn()}
        onConfirm={jest.fn()}
      />,
    );
    const actionsStyle = StyleSheet.flatten(
      getByTestId("confirm-dialog-actions").props.style,
    );
    expect(actionsStyle.flexWrap).toBe("wrap");
    expect(actionsStyle.rowGap).toBe(8);
    for (const testId of ["confirm-dialog-cancel", "confirm-dialog-confirm"]) {
      const buttonStyle = StyleSheet.flatten(getByTestId(testId).props.style);
      expect(buttonStyle.flexShrink).toBe(1);
      expect(buttonStyle.minWidth).toBe(0);
      expect(buttonStyle.maxWidth).toBe("100%");
    }
  });

  it("shows a visible loading state and inline error in the confirmation dialog", async () => {
    const { getByText, getByTestId } = await render(
      <ConfirmDialog
        visible
        title="Delete account?"
        message="This cannot be undone."
        cancelLabel="Cancelar"
        confirmLabel="Eliminar cuenta"
        loadingLabel="Eliminando..."
        errorMessage="No se pudo eliminar"
        loading
        onCancel={jest.fn()}
        onConfirm={jest.fn()}
      />,
    );
    expect(getByText("Eliminando...")).toBeTruthy();
    expect(getByText("No se pudo eliminar")).toBeTruthy();
    expect(getByTestId("confirm-dialog-loading")).toBeTruthy();
    const confirmStyle = StyleSheet.flatten(
      getByTestId("confirm-dialog-confirm").props.style,
    );
    expect(confirmStyle.flexBasis).toBe("100%");
  });
});
