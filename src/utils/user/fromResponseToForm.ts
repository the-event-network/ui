import UserForm from "@/interfaces/forms/User";
import { OwnProfile } from "@/interfaces/responses/User";

export default (user: OwnProfile): UserForm => {
  const {
    email,
    username,
    first_name,
    last_name,
    address,
    birthdate,
    phone,
    profile_img,
    country,
    language,
  } = user;
  return {
    email,
    password: "",
    username,
    first_name,
    last_name,
    address,
    birthdate,
    phone,
    profile_img,
    country: country ?? "",
    language: language ?? "",
  };
};
