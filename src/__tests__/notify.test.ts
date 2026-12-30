jest.mock("react-native", () => ({
  Platform: { OS: "ios" },
  Alert: { alert: jest.fn() },
}));
jest.mock("react-toastify", () => ({
  toast: { error: jest.fn(), success: jest.fn() },
}));

import { Alert, Platform } from "react-native";
import { toast } from "react-toastify";
import i18n from "@/i18n";
import { notifyError, notifySuccess } from "@/utils/notify";

const mockedToast = jest.mocked(toast);
const mockedAlert = jest.mocked(Alert);

describe("platform-aware notify", () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    (Platform as unknown as { OS: string }).OS = "ios";
    await i18n.changeLanguage("en");
  });

  it("uses Alert.alert on native for errors and successes", async () => {
    notifyError("Network failed");
    expect(mockedAlert.alert).toHaveBeenCalledWith("Error", "Network failed");
    expect(mockedToast.error).not.toHaveBeenCalled();

    notifySuccess("Saved");
    expect(mockedAlert.alert).toHaveBeenCalledWith("Success", "Saved");
    expect(mockedToast.success).not.toHaveBeenCalled();
  });

  it("uses localized native alert titles", async () => {
    await i18n.changeLanguage("es");
    notifySuccess("Guardado");
    expect(mockedAlert.alert).toHaveBeenCalledWith("Listo", "Guardado");
  });

  it("uses toasts on web", () => {
    (Platform as unknown as { OS: string }).OS = "web";
    notifyError("Web error");
    notifySuccess("Web success");
    expect(mockedToast.error).toHaveBeenCalledWith("Web error");
    expect(mockedToast.success).toHaveBeenCalledWith("Web success");
    expect(mockedAlert.alert).not.toHaveBeenCalled();
  });
});
