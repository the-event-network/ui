import client from "./client";
import AsyncStorage from "@react-native-async-storage/async-storage";
import LoginForm from "@/interfaces/forms/Login";

export default async (loginData: LoginForm) => {
  const { data } = await client.post("/users/login", loginData);
  await AsyncStorage.setItem("token", data.token);
  return data;
};
