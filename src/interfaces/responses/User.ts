import CategoryResponse from "./Category";

export interface PublicProfile {
  _id: string;
  username: string;
  first_name: string;
  last_name: string;
  profile_img: string;
  rating?: number;
  country?: string | null;
}

export interface OwnProfile extends PublicProfile {
  email: string;
  address: string;
  birthdate: string;
  phone: string;
  language?: string | null;
  preferences: CategoryResponse[];
  new_user?: boolean;
}

export default OwnProfile;
