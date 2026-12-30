export default interface UserForm {
  email: string;
  password: string;
  username: string;
  address: string;
  birthdate: string;
  first_name: string;
  last_name: string;
  phone: string;
  profile_img: string;
  country?: string | null;
  language?: string | null;
}
