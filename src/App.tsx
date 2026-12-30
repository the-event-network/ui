import { useEffect } from "react";
import { LogBox, KeyboardAvoidingView, Platform } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Provider } from "react-redux";
import store from "./state/store";
import AppNavigator from "./navigation/AppNavigator";
import { ToastContainer } from "react-toastify";
import { initLanguagePreference } from "./i18n";
import { keyboardAvoidingBehavior } from "./utils/layout";

LogBox.ignoreLogs(["The useProxy option is deprecated"]);

export default function App() {
  useEffect(() => {
    initLanguagePreference().catch((error) => {
      console.error("[i18n] failed to load language preference", error);
    });
  }, []);

  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <StatusBar style="light" />
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={keyboardAvoidingBehavior(Platform.OS)}
        >
          {Platform.OS === "web" && <ToastContainer />}
          <AppNavigator />
        </KeyboardAvoidingView>
      </SafeAreaProvider>
    </Provider>
  );
}
