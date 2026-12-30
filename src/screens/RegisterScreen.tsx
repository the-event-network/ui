import { View, Text, StyleSheet } from "react-native";
import { ParamListBase, useNavigation } from "@react-navigation/native";
import { Navbar } from "../components/Navbar";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import handleError from "@/utils/handleError";
import AppScrollView from "@/components/AppScrollView";
import GenericButton from "@/components/GenericButton";
import { createUser } from "@/services/auth";
import UserForm from "@/interfaces/forms/User";
import AppGradient from "@/components/AppGradient";
import { Formik } from "formik";
import registerInitialValues from "@/common/registerInitialValues";
import createRegisterSchema from "@/utils/schema/RegisterSchema";
import TextField from "@/components/TextField";
import DateField from "@/components/DateField";
import ImageField from "@/components/ImageField";
import { uploadImage } from "@/services/file";
import { notifySuccess } from "@/utils/notify";
import { useTranslation } from "react-i18next";
import { T } from "@/theme";

export default function RegisterScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<ParamListBase>>();

  const handleSubmit = async (values: UserForm) => {
    try {
      const payload: UserForm = { ...values };
      if (payload.profile_img) {
        payload.profile_img = await uploadImage(payload.profile_img);
      }
      await createUser(payload);
      notifySuccess(t("auth.userAdded"));
      navigation.navigate("login");
    } catch (err) {
      handleError(err);
    }
  };

  return (
    <AppGradient style={styles.root}>
      <Navbar />
      <Formik
        initialValues={registerInitialValues}
        onSubmit={handleSubmit}
        validationSchema={createRegisterSchema()}
      >
        {({ handleSubmit: submit }) => (
          <AppScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
          >
            <View style={styles.header}>
              <Text style={styles.eyebrow}>{t("auth.joinNetwork")}</Text>
              <Text style={styles.title}>{t("auth.createAccount")}</Text>
              <View style={styles.accentLine} />
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionLabel}>{t("auth.account")}</Text>
              <TextField field="username" placeholder={t("auth.username")} />
              <TextField field="email" placeholder={t("auth.email")} />
              <TextField
                field="password"
                placeholder={t("auth.password")}
                secureTextEntry
              />
            </View>

            <View style={styles.divider} />

            <View style={styles.section}>
              <Text style={styles.sectionLabel}>{t("auth.personalInfo")}</Text>
              <TextField field="first_name" placeholder={t("auth.firstName")} />
              <TextField field="last_name" placeholder={t("auth.lastName")} />
              <DateField
                field="birthdate"
                placeholder={t("auth.birthdate")}
                dateOnly
              />
              <TextField field="address" placeholder={t("auth.address")} />
              <TextField field="phone" placeholder={t("auth.phone")} />
            </View>

            <View style={styles.divider} />

            <View style={styles.section}>
              <Text style={styles.sectionLabel}>{t("auth.profilePhoto")}</Text>
              <ImageField
                placeholder={t("auth.profilePhotoPlaceholder")}
                field="profile_img"
              />
            </View>

            <View style={styles.actions}>
              <GenericButton
                text={t("auth.createAccount")}
                onPress={submit}
                buttonStyle={styles.primaryButton}
              />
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
  section: {
    width: "100%",
    marginBottom: 8,
  },
  sectionLabel: {
    color: T.textMuted,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.5,
    textTransform: "uppercase",
    marginBottom: 16,
    marginLeft: "10%",
  },
  divider: {
    height: 1,
    backgroundColor: T.border,
    marginVertical: 20,
    marginHorizontal: "10%",
  },
  actions: {
    width: "100%",
    alignItems: "center",
    marginTop: 24,
  },
  primaryButton: {
    width: "80%",
    paddingVertical: 16,
  },
});
