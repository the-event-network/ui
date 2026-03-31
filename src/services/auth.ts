import AsyncStorage from "@react-native-async-storage/async-storage";
import LoginForm from "@/interfaces/forms/Login";
import UserForm from "@/interfaces/forms/User";
import client from "./client";

export async function login(loginData: LoginForm) {
  const { data } = await client.post("/auth/login", loginData);
  await AsyncStorage.setItem("token", data.token);
  return data;
}

export async function createUser(user: Partial<UserForm>) {
  const { data } = await client.post("/auth/signup", user);
  return data;
}

export async function getGoogleUser(token: string) {
  const response = await fetch("https://www.googleapis.com/userinfo/v2/me", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.json();
}
