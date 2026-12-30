import IOptionSelect from "@/interfaces/OptionSelect";
import { PublicProfile } from "@/interfaces/responses/User";

export default (user: PublicProfile) => {
  return {
    id: user._id,
    name: user.username,
  } as IOptionSelect;
};
