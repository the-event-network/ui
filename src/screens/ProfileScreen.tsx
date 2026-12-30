import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useTranslation } from "react-i18next";
import LoginScreen from "./LoginScreen";
import { clearUser, updateUser } from "../state/user";
import { clearSessionExpired } from "../state/common";
import { ChangeData } from "../components/ChangeData";
import { Navbar } from "../components/Navbar";
import { ParamListBase, useNavigation } from "@react-navigation/native";
import { launchImageLibraryAsync } from "expo-image-picker";
import { RootState } from "@/state/store";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import handleError, { getErrorMessage } from "@/utils/handleError";
import AppScrollView from "@/components/AppScrollView";
import AppGradient from "@/components/AppGradient";
import { Formik } from "formik";
import createRegisterSchema from "@/utils/schema/RegisterSchema";
import InteractiveProfilePicture from "@/components/InteractiveProfilePicture";
import UserForm from "@/interfaces/forms/User";
import fromResponseToForm from "@/utils/user/fromResponseToForm";
import { editUser } from "@/services/user";
import { uploadImage } from "@/services/file";
import tokenStorage from "@/utils/tokenStorage";
import { deleteAccountAndClear } from "@/utils/deleteAccountSession";
import { notifySuccess } from "@/utils/notify";
import { saveProfileCountry } from "@/utils/profileActions";
import { T } from "@/theme";
import CountryPicker from "@/components/CountryPicker";
import LanguageSelector from "@/components/LanguageSelector";
import ConfirmDialog from "@/components/ConfirmDialog";

export default function ProfileScreen() {
  const { t } = useTranslation();
  const user = useSelector((state: RootState) => state.user);
  const dispatch = useDispatch();
  const navigation = useNavigation<NativeStackNavigationProp<ParamListBase>>();
  const { width } = useWindowDimensions();
  const isDesktop = width >= 768;
  const boxWidth = isDesktop ? "80%" : "100%";
  const [showDelete, setShowDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const handleLogout = async () => {
    await tokenStorage.remove();
    dispatch(clearUser());
    dispatch(clearSessionExpired());
  };

  const handlePreferences = () => {
    navigation.navigate("preferences");
  };

  const selectImage = async () => {
    const result = await launchImageLibraryAsync({
      mediaTypes: "images",
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });
    try {
      const token = await tokenStorage.get();
      const path = result.assets?.[0].uri;
      if (!path || !token) return;

      const profile_img = await uploadImage(path);
      await editUser({ profile_img });
      dispatch(updateUser({ profile_img }));
      notifySuccess(t("profile.imageUpdated"));
    } catch (err) {
      handleError(err);
    }
  };

  const handleEdit = async (values: UserForm) => {
    try {
      const patch = {
        first_name: values.first_name,
        last_name: values.last_name,
        email: values.email,
        phone: values.phone,
        birthdate: values.birthdate,
        address: values.address,
        profile_img: values.profile_img,
      };
      await editUser(patch);
      dispatch(updateUser(patch));
    } catch (err) {
      handleError(err);
    }
  };

  const handleCountryChange = async (country: string) => {
    try {
      await saveProfileCountry(country, user.country ?? null, dispatch);
      notifySuccess(t("profile.countrySaved"));
    } catch (err) {
      handleError(err);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteAccountAndClear(dispatch);
      setShowDelete(false);
      notifySuccess(t("profile.deleteSuccess"));
      navigation.navigate("login");
    } catch (err) {
      setDeleteError(getErrorMessage(err));
      handleError(err);
    } finally {
      setDeleting(false);
    }
  };

  const openDeleteDialog = () => {
    setDeleteError(null);
    setShowDelete(true);
  };

  return (
    <AppGradient style={styles.root}>
      {user._id ? (
        <View style={styles.root}>
          <Navbar />
          <Formik
            initialValues={fromResponseToForm(user)}
            onSubmit={handleEdit}
            validationSchema={createRegisterSchema()}
          >
            <AppScrollView
              style={styles.scrollview}
              contentContainerStyle={styles.scrollContent}
            >
              <View style={styles.avatarSection}>
                <InteractiveProfilePicture
                  onPress={selectImage}
                  url={user.profile_img}
                />
                <Text style={styles.username}>@{user.username}</Text>
              </View>

              <Text style={styles.sectionLabel}>
                {t("profile.profileInfo")}
              </Text>
              <View style={[styles.card, { width: boxWidth }]}>
                <ChangeData
                  field="first_name"
                  placeholder={t("profile.firstName")}
                />
                <ChangeData
                  field="last_name"
                  placeholder={t("profile.lastName")}
                />
                <ChangeData
                  field="address"
                  placeholder={t("profile.address")}
                />
                <ChangeData field="email" placeholder={t("profile.email")} />
                <ChangeData field="phone" placeholder={t("profile.phone")} />
                <ChangeData
                  type="date"
                  field="birthdate"
                  placeholder={t("profile.birthdate")}
                />
                <View style={styles.selectorRow}>
                  <Text style={styles.selectorLabel}>
                    {t("profile.country")}
                  </Text>
                  <View style={styles.selectorControl}>
                    <CountryPicker
                      value={user.country ?? ""}
                      onChange={handleCountryChange}
                      includeNone
                      placeholder={t("events.countryPlaceholder")}
                    />
                  </View>
                </View>
              </View>

              <Text style={styles.sectionLabel}>{t("profile.settings")}</Text>
              <View style={[styles.actionGroup, { width: boxWidth }]}>
                <TouchableOpacity
                  onPress={handlePreferences}
                  style={styles.actionRow}
                >
                  <Text style={styles.actionText}>
                    {t("profile.preferences")}
                  </Text>
                  <Text style={styles.actionChevron}>›</Text>
                </TouchableOpacity>
                <View style={styles.actionDivider} />
                <View style={styles.actionRow}>
                  <Text style={styles.actionText}>{t("profile.language")}</Text>
                  <LanguageSelector includeNone />
                </View>
                <View style={styles.actionDivider} />
                <TouchableOpacity
                  onPress={handleLogout}
                  style={styles.actionRow}
                >
                  <Text style={[styles.actionText, styles.logoutText]}>
                    {t("profile.logout")}
                  </Text>
                </TouchableOpacity>
                <View style={styles.actionDivider} />
                <TouchableOpacity
                  testID="delete-account-row"
                  onPress={openDeleteDialog}
                  style={styles.actionRow}
                >
                  <Text style={[styles.actionText, styles.dangerText]}>
                    {t("profile.deleteAccount")}
                  </Text>
                </TouchableOpacity>
              </View>
            </AppScrollView>
          </Formik>

          <ConfirmDialog
            visible={showDelete}
            title={t("profile.deleteTitle")}
            message={t("profile.deleteDescription")}
            cancelLabel={t("common.cancel")}
            confirmLabel={t("profile.deleteConfirm")}
            loadingLabel={t("profile.deleteDeleting")}
            errorMessage={deleteError ?? undefined}
            loading={deleting}
            onCancel={() => {
              if (deleting) return;
              setDeleteError(null);
              setShowDelete(false);
            }}
            onConfirm={handleDeleteAccount}
          />
        </View>
      ) : (
        <LoginScreen />
      )}
    </AppGradient>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    width: "100%",
  },
  scrollview: {
    width: "100%",
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  avatarSection: {
    alignItems: "center",
    paddingTop: 24,
    paddingBottom: 32,
  },
  username: {
    color: T.textMuted,
    fontSize: 14,
    fontWeight: "500",
    marginTop: 10,
    letterSpacing: 0.3,
  },
  sectionLabel: {
    color: T.textMuted,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.5,
    textTransform: "uppercase",
    marginBottom: 10,
    marginTop: 8,
  },
  card: {
    backgroundColor: T.bgCard,
    borderRadius: T.radius.lg,
    borderWidth: 1,
    borderColor: T.border,
    marginBottom: 24,
    overflow: "hidden",
    width: "100%",
  },
  selectorRow: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 6,
  },
  selectorLabel: {
    color: "#FFF",
    fontSize: 13,
  },
  selectorControl: {
    width: "100%",
  },
  actionGroup: {
    backgroundColor: T.bgCard,
    borderRadius: T.radius.lg,
    borderWidth: 1,
    borderColor: T.border,
    overflow: "hidden",
    marginBottom: 24,
    width: "100%",
  },
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 12,
  },
  actionDivider: {
    height: 1,
    backgroundColor: T.border,
    marginHorizontal: 16,
  },
  actionText: {
    color: T.text,
    fontSize: 15,
    fontWeight: "500",
  },
  actionChevron: {
    color: T.textMuted,
    fontSize: 20,
  },
  logoutText: {
    color: "#FF5C5C",
  },
  dangerText: {
    color: "#FF5C5C",
    fontWeight: "700",
  },
});
