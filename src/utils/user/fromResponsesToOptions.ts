import { PublicProfile } from "@/interfaces/responses/User";
import fromResponseToOption from "./fromResponseToOption";

export default (users: PublicProfile[]) => {
  return users.map((user: PublicProfile) => fromResponseToOption(user));
};
