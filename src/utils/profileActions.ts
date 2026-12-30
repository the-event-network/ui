import type { Dispatch, UnknownAction } from "redux";
import { editUser } from "@/services/user";
import { setRefetch } from "@/state/common";
import { updateUser } from "@/state/user";

export async function saveProfileCountry(
  country: string,
  previous: string | null,
  dispatch: Dispatch<UnknownAction>,
): Promise<void> {
  dispatch(updateUser({ country: country || null }));
  try {
    await editUser({ country });
    dispatch(setRefetch());
  } catch (err) {
    dispatch(updateUser({ country: previous || null }));
    throw err;
  }
}
