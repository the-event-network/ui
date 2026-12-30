jest.mock("@/services/user", () => ({
  deleteAccount: jest.fn(),
}));
jest.mock("@/utils/tokenStorage", () => ({
  __esModule: true,
  default: { get: jest.fn(), set: jest.fn(), remove: jest.fn() },
}));

import { deleteAccount } from "@/services/user";
import tokenStorage from "@/utils/tokenStorage";
import { deleteAccountAndClear } from "@/utils/deleteAccountSession";
import { clearUser } from "@/state/user";
import { clearSessionExpired, setRefresh } from "@/state/common";

const mockedDelete = jest.mocked(deleteAccount);
const mockedTokenStorage = jest.mocked(tokenStorage);

describe("deleteAccountAndClear", () => {
  beforeEach(() => jest.clearAllMocks());

  it("deletes the account, clears the token and resets session state without remounting Home", async () => {
    mockedDelete.mockResolvedValue();
    mockedTokenStorage.remove.mockResolvedValue();
    const dispatch = jest.fn();

    await deleteAccountAndClear(dispatch);

    expect(mockedDelete).toHaveBeenCalledTimes(1);
    expect(mockedTokenStorage.remove).toHaveBeenCalledTimes(1);
    expect(dispatch).toHaveBeenCalledWith(clearUser());
    expect(dispatch).toHaveBeenCalledWith(clearSessionExpired());
    expect(dispatch).not.toHaveBeenCalledWith(setRefresh());
  });

  it("keeps the session intact when the API call fails", async () => {
    mockedDelete.mockRejectedValue(new Error("network"));
    const dispatch = jest.fn();

    await expect(deleteAccountAndClear(dispatch)).rejects.toThrow("network");
    expect(mockedTokenStorage.remove).not.toHaveBeenCalled();
    expect(dispatch).not.toHaveBeenCalled();
  });
});
