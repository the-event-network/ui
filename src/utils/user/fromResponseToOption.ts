import IOption from "@/interfaces/Option";
import { PublicProfile } from "@/interfaces/responses/User";

export default (user: PublicProfile) => {
  return {
    key: user._id,
    label: user.username,
    value: user.username,
  } as IOption;
};
