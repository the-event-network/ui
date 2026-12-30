import { PublicProfile } from "@/interfaces/responses/User";
import fromResponseToOptionSelect from "./fromResponseToOptionSelect";

export default (users: PublicProfile[]) => {
  return users.map((user: PublicProfile) => fromResponseToOptionSelect(user));
};
