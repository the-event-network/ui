import { Alert, Platform } from "react-native";
import { toast } from "react-toastify";
import i18n from "@/i18n";

function showNative(titleKey: string, message: string): void {
  Alert.alert(String(i18n.t(titleKey)), message);
}

export function notifyError(message: string): void {
  if (Platform.OS === "web") {
    toast.error(message);
    return;
  }
  showNative("common.errorTitle", message);
}

export function notifySuccess(message: string): void {
  if (Platform.OS === "web") {
    toast.success(message);
    return;
  }
  showNative("common.successTitle", message);
}
