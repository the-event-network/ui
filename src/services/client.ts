import axios from "axios";
import { Platform } from "react-native";
import * as Device from "expo-device";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_URL, NODE_ENV } from "@env";

function resolveBaseURL(): string {
  if (NODE_ENV === "development") {
    if (Platform.OS === "android" && !Device.isDevice) {
      return API_URL.replace(/\/\/[^:/]+/, "//10.0.2.2");
    } else if (Platform.OS === "web") {
      return API_URL.replace(/\/\/[^:/]+/, "//localhost");
    }
  }
  return API_URL;
}

const client = axios.create({
  baseURL: resolveBaseURL(),
});

client.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default client;
