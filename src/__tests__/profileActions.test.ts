jest.mock("@/services/user", () => ({
  editUser: jest.fn(),
}));

import { editUser } from "@/services/user";
import { setRefetch } from "@/state/common";
import { updateUser } from "@/state/user";
import { saveProfileCountry } from "@/utils/profileActions";

const mockedEditUser = jest.mocked(editUser);

describe("saveProfileCountry", () => {
  beforeEach(() => jest.clearAllMocks());

  it("saves the country, updates user state and triggers a feed refetch", async () => {
    mockedEditUser.mockResolvedValue();
    const dispatch = jest.fn();

    await saveProfileCountry("ES", "MX", dispatch);

    expect(dispatch).toHaveBeenNthCalledWith(1, updateUser({ country: "ES" }));
    expect(mockedEditUser).toHaveBeenCalledWith({ country: "ES" });
    expect(dispatch).toHaveBeenCalledWith(setRefetch());
  });

  it("supports clearing the country and refreshes the feed", async () => {
    mockedEditUser.mockResolvedValue();
    const dispatch = jest.fn();

    await saveProfileCountry("", "MX", dispatch);

    expect(dispatch).toHaveBeenNthCalledWith(1, updateUser({ country: null }));
    expect(mockedEditUser).toHaveBeenCalledWith({ country: "" });
    expect(dispatch).toHaveBeenCalledWith(setRefetch());
  });

  it("rolls back the optimistic country and does not refetch on failure", async () => {
    mockedEditUser.mockRejectedValue(new Error("network"));
    const dispatch = jest.fn();

    await expect(saveProfileCountry("ES", "MX", dispatch)).rejects.toThrow(
      "network",
    );

    expect(dispatch).toHaveBeenLastCalledWith(updateUser({ country: "MX" }));
    expect(dispatch).not.toHaveBeenCalledWith(setRefetch());
  });
});
