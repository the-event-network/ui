jest.mock("react-native", () => ({ Platform: { OS: "ios" } }));
jest.mock("@react-native-async-storage/async-storage", () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(),
    setItem: jest.fn(),
    removeItem: jest.fn(),
  },
}));
jest.mock("expo-secure-store", () => ({
  getItemAsync: jest.fn(),
  setItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import tokenStorage from "@/utils/tokenStorage";

const platform = Platform as unknown as { OS: string };
const secureStore = jest.mocked(SecureStore);
const asyncStorage = jest.mocked(AsyncStorage);

describe("tokenStorage", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    platform.OS = "ios";
  });

  it("uses SecureStore on native for get/set/remove", async () => {
    secureStore.getItemAsync.mockResolvedValue("native-token");
    await expect(tokenStorage.get()).resolves.toBe("native-token");
    await tokenStorage.set("new-token");
    await tokenStorage.remove();

    expect(secureStore.getItemAsync).toHaveBeenCalledWith("token");
    expect(secureStore.setItemAsync).toHaveBeenCalledWith("token", "new-token");
    expect(secureStore.deleteItemAsync).toHaveBeenCalledWith("token");
    expect(asyncStorage.getItem).not.toHaveBeenCalled();
    expect(asyncStorage.setItem).not.toHaveBeenCalled();
    expect(asyncStorage.removeItem).not.toHaveBeenCalled();
  });

  it("uses AsyncStorage on web for get/set/remove", async () => {
    platform.OS = "web";
    asyncStorage.getItem.mockResolvedValue("web-token");
    await expect(tokenStorage.get()).resolves.toBe("web-token");
    await tokenStorage.set("web-new");
    await tokenStorage.remove();

    expect(asyncStorage.getItem).toHaveBeenCalledWith("token");
    expect(asyncStorage.setItem).toHaveBeenCalledWith("token", "web-new");
    expect(asyncStorage.removeItem).toHaveBeenCalledWith("token");
    expect(secureStore.getItemAsync).not.toHaveBeenCalled();
    expect(secureStore.setItemAsync).not.toHaveBeenCalled();
    expect(secureStore.deleteItemAsync).not.toHaveBeenCalled();
  });
});
