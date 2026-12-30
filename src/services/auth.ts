import LoginForm from "@/interfaces/forms/Login";
import UserForm from "@/interfaces/forms/User";
import { OwnProfile } from "@/interfaces/responses/User";
import tokenStorage from "@/utils/tokenStorage";
import client from "./client";

export interface LoginResponse {
  token: string;
  user: OwnProfile;
}

export async function login(loginData: LoginForm): Promise<LoginResponse> {
  const { data } = await client.post<LoginResponse>("/auth/login", loginData);
  await tokenStorage.set(data.token);
  return data;
}

export async function createUser(user: Partial<UserForm>): Promise<string> {
  const { data } = await client.post<string>("/auth/signup", user);
  return data;
}
