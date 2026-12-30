import { useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { ParamListBase, useNavigation } from "@react-navigation/native";
import { useDispatch, useSelector } from "react-redux";
import {
  getUserEvents,
  getCreatedEvents,
  getRecommendedEvents,
} from "@/services/event";
import {
  setCreatedEvents,
  setRecommendedEvents,
  setUser,
  setUserEvents,
} from "../state/user";
import { Navbar } from "../components/Navbar";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import handleError, { getLoginErrorMessage } from "@/utils/handleError";
import AppScrollView from "@/components/AppScrollView";
import { login } from "@/services/auth";
import { applyUserLanguage } from "@/i18n";
import { useTranslation } from "react-i18next";
import AppGradient from "@/components/AppGradient";
import { Formik } from "formik";
import TextField from "@/components/TextField";
import createLoginSchema from "@/utils/schema/LoginSchema";
import LoginForm from "@/interfaces/forms/Login";
import GenericButton from "@/components/GenericButton";
import { clearSessionExpired, setRefresh } from "@/state/common";
import { RootState } from "@/state/store";
import loginInitialValues from "@/common/loginInitialValues";
import { loadPersonalSections } from "@/utils/sections";
import { T } from "@/theme";

export default function LoginScreen() {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const navigation = useNavigation<NativeStackNavigationProp<ParamListBase>>();
  const sessionExpired = useSelector(
    (state: RootState) => state.common.sessionExpired,
  );
  const [loginError, setLoginError] = useState<string | null>(null);

  const handleSignup = () => {
    navigation.navigate("register");
  };

  const handleLogin = async (values: LoginForm) => {
    setLoginError(null);
    dispatch(clearSessionExpired());

    try {
      const { user, token } = await login(values);
      if (!token) {
        setLoginError(t("auth.signInFailed"));
        return;
      }
      dispatch(setUser(user));
      try {
        await applyUserLanguage(user.language);
      } catch (err) {
        handleError(err);
      }
      dispatch(setRefresh());
      navigation.navigate("home");

      const sections = await loadPersonalSections({
        recommended: getRecommendedEvents,
        myEvents: getUserEvents,
        created: getCreatedEvents,
      });
      if (!sections.recommended.error) {
        dispatch(setRecommendedEvents(sections.recommended.data));
      }
      if (!sections.myEvents.error) {
        dispatch(setUserEvents(sections.myEvents.data));
      }
      if (!sections.created.error) {
        dispatch(setCreatedEvents(sections.created.data));
      }
    } catch (err) {
      setLoginError(getLoginErrorMessage(err));
    }
  };

  return (
    <AppGradient style={styles.root}>
      <Navbar />
      <Formik
        initialValues={loginInitialValues}
        onSubmit={handleLogin}
        validationSchema={createLoginSchema()}
      >
        {({ handleSubmit }) => (
          <AppScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
          >
            {sessionExpired && (
              <View style={styles.banner}>
                <Text style={styles.bannerText}>
                  {t("auth.sessionExpired")}
                </Text>
              </View>
            )}

            <View style={styles.header}>
              <Text style={styles.eyebrow}>{t("auth.welcomeBack")}</Text>
              <Text style={styles.title}>{t("auth.signIn")}</Text>
              <View style={styles.accentLine} />
            </View>

            {loginError && <Text style={styles.errorText}>{loginError}</Text>}

            <View style={styles.form}>
              <TextField placeholder={t("auth.username")} field="username" />
              <TextField
                placeholder={t("auth.password")}
                field="password"
                secureTextEntry={true}
                onSubmitEditing={handleSubmit}
              />
            </View>

            <View style={styles.actions}>
              <GenericButton
                text={t("auth.signIn")}
                onPress={() => handleSubmit()}
                buttonStyle={styles.primaryButton}
              />
              <Text style={styles.switchText} onPress={handleSignup}>
                {t("auth.noAccount")}{" "}
                <Text style={styles.switchLink}>{t("auth.createOne")}</Text>
              </Text>
            </View>
          </AppScrollView>
        )}
      </Formik>
    </AppGradient>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    width: "100%",
  },
  scrollView: {
    flex: 1,
    width: "100%",
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  banner: {
    marginTop: 24,
    backgroundColor: "rgba(232, 160, 32, 0.12)",
    borderWidth: 1,
    borderColor: T.borderAccent,
    borderRadius: T.radius.md,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  bannerText: {
    color: T.textAccent,
    fontSize: 14,
    lineHeight: 20,
  },
  header: {
    marginTop: 32,
    marginBottom: 32,
  },
  eyebrow: {
    color: T.accent,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 2,
    textTransform: "uppercase",
    marginBottom: 8,
  },
  title: {
    color: T.text,
    fontSize: 36,
    fontWeight: "800",
    letterSpacing: -1,
    marginBottom: 12,
  },
  accentLine: {
    width: 40,
    height: 3,
    backgroundColor: T.accent,
    borderRadius: 2,
  },
  errorText: {
    color: "#FF5C5C",
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 12,
  },
  form: {
    width: "100%",
    marginBottom: 8,
  },
  actions: {
    width: "100%",
    alignItems: "center",
    gap: 16,
    marginTop: 8,
  },
  primaryButton: {
    width: "100%",
    paddingVertical: 16,
  },
  switchText: {
    color: T.textMuted,
    fontSize: 14,
  },
  switchLink: {
    color: T.accent,
    fontWeight: "600",
  },
});
