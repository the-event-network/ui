jest.mock("@/services/user", () => ({
  editUser: jest.fn(),
}));
jest.mock("@/utils/handleError", () => ({
  __esModule: true,
  default: jest.fn(),
}));

import AsyncStorage from "@react-native-async-storage/async-storage";
import i18n, { LANGUAGE_STORAGE_KEY } from "@/i18n";
import { editUser } from "@/services/user";
import handleError from "@/utils/handleError";
import { updateUser } from "@/state/user";
import { applyLanguagePreference } from "@/utils/languagePreference";

const mockedEditUser = jest.mocked(editUser);
const mockedHandleError = jest.mocked(handleError);

describe("applyLanguagePreference", () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
    await i18n.changeLanguage("en");
  });

  it("persists the language, syncs user state and sends PUT", async () => {
    mockedEditUser.mockResolvedValue();
    const dispatch = jest.fn();

    await applyLanguagePreference("es", dispatch, "u1");

    expect(await AsyncStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe("es");
    expect(i18n.language).toBe("es");
    expect(dispatch).toHaveBeenCalledWith(updateUser({ language: "es" }));
    expect(mockedEditUser).toHaveBeenCalledWith({ language: "es" });
  });

  it("keeps the active language and user state when PUT fails", async () => {
    mockedEditUser.mockRejectedValue(new Error("network"));
    const dispatch = jest.fn();

    await applyLanguagePreference("es", dispatch, "u1");

    expect(i18n.language).toBe("es");
    expect(await AsyncStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe("es");
    expect(dispatch).toHaveBeenCalledWith(updateUser({ language: "es" }));
    expect(mockedHandleError).toHaveBeenCalledTimes(1);
  });

  it("clears the stored language and sends an empty language when clearing", async () => {
    await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, "es");
    await i18n.changeLanguage("es");
    mockedEditUser.mockResolvedValue();
    const dispatch = jest.fn();

    await applyLanguagePreference("", dispatch, "u1");

    expect(await AsyncStorage.getItem(LANGUAGE_STORAGE_KEY)).toBeNull();
    expect(dispatch).toHaveBeenCalledWith(updateUser({ language: null }));
    expect(mockedEditUser).toHaveBeenCalledWith({ language: "" });
  });
});
