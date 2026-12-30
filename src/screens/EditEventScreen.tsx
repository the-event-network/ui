import { StyleSheet, Switch, Text, View } from "react-native";
import { Navbar } from "../components/Navbar";
import { ParamListBase, useNavigation } from "@react-navigation/native";
import { getCategories } from "@/services/category";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useTranslation } from "react-i18next";
import { useState } from "react";
import fromResponsesToOptions from "@/utils/category/fromResponsesToOptions";
import handleError, { getErrorMessage } from "@/utils/handleError";
import { notifySuccess } from "@/utils/notify";
import { editEvent } from "@/services/event";
import { Formik } from "formik";
import EventForm from "@/interfaces/forms/Event";
import { uploadImage } from "@/services/file";
import TextField from "@/components/TextField";
import SelectField from "@/components/SelectField";
import CountryField from "@/components/CountryField";
import DateField from "@/components/DateField";
import ImageField from "@/components/ImageField";
import GenericButton from "@/components/GenericButton";
import AppGradient from "@/components/AppGradient";
import AppScrollView from "@/components/AppScrollView";
import AsyncState from "@/components/AsyncState";
import { useResource } from "@/hooks/useResource";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/state/store";
import { setRefetch } from "@/state/common";
import fromResponseToForm from "@/utils/event/fromResponseToForm";
import createEditEventSchema from "@/utils/schema/EditEventSchema";
import LoginScreen from "./LoginScreen";
import { T } from "@/theme";

export default function EditEventScreen() {
  const { t } = useTranslation();
  const event = useSelector((state: RootState) => state.selectedEvent);
  const navigation = useNavigation<NativeStackNavigationProp<ParamListBase>>();
  const dispatch = useDispatch();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const fetchCategories = async () => {
    const { data } = await getCategories();
    return fromResponsesToOptions(data);
  };

  const {
    data: categories = [],
    loading,
    error,
    reload,
  } = useResource(fetchCategories, []);

  const handleSubmit = async (values: EventForm) => {
    setSubmitError(null);
    try {
      const payload: EventForm = { ...values };
      if (payload.img && payload.img !== event.img) {
        payload.img = await uploadImage(payload.img);
      }
      await editEvent(event._id, payload);
      notifySuccess(t("events.updated"));
      dispatch(setRefetch());
      navigation.navigate("home");
    } catch (err) {
      setSubmitError(getErrorMessage(err));
      handleError(err);
    }
  };

  if (!event._id) return <LoginScreen />;

  return (
    <View style={styles.root}>
      <AppGradient style={styles.gradient}>
        <Navbar />
        <Formik
          initialValues={fromResponseToForm(event)}
          validationSchema={createEditEventSchema()}
          onSubmit={handleSubmit}
        >
          {({ handleSubmit: submit, values, setFieldValue }) => (
            <AppScrollView
              style={styles.scrollView}
              contentContainerStyle={styles.scrollContent}
            >
              <View style={styles.header}>
                <Text style={styles.eyebrow}>{t("events.editEvent")}</Text>
                <Text style={styles.title}>{t("events.saveChanges")}</Text>
                <View style={styles.accentLine} />
              </View>

              <View style={styles.form}>
                <TextField placeholder={t("events.title")} field="title" />
                <TextField
                  placeholder={t("events.description")}
                  field="description"
                />
                <TextField
                  placeholder={t("events.location")}
                  field="location"
                />
                <CountryField />
                <DateField
                  placeholder={t("events.startDate")}
                  field="start_date"
                />
                <DateField placeholder={t("events.endDate")} field="end_date" />
                <ImageField placeholder={t("events.coverImage")} field="img" />
                <View style={styles.row}>
                  <View style={styles.halfField}>
                    <TextField
                      placeholder={t("events.minAge")}
                      field="min_age"
                    />
                  </View>
                  <View style={styles.halfField}>
                    <TextField
                      placeholder={t("events.maxAge")}
                      field="max_age"
                    />
                  </View>
                </View>
                <View style={styles.row}>
                  <View style={styles.halfField}>
                    <TextField
                      placeholder={t("events.minToPay")}
                      field="min_to_pay"
                    />
                  </View>
                  <View style={styles.halfField}>
                    <TextField
                      placeholder={t("events.totalToPay")}
                      field="total_to_pay"
                    />
                  </View>
                </View>
                <AsyncState loading={loading} error={error} onRetry={reload}>
                  <SelectField data={categories} field="category" />
                </AsyncState>
                <TextField
                  placeholder={t("events.linkToPay")}
                  field="link_to_pay"
                />

                <View style={styles.toggleRow}>
                  <Text style={styles.toggleLabel}>{t("events.private")}</Text>
                  <Switch
                    value={values.private}
                    onValueChange={(v: boolean) => {
                      setFieldValue("private", v);
                    }}
                    trackColor={{ false: T.border, true: T.accentDim }}
                    thumbColor={values.private ? T.accent : T.textMuted}
                  />
                </View>
              </View>

              <View style={styles.actions}>
                {submitError ? (
                  <Text style={styles.errorText}>{submitError}</Text>
                ) : null}
                <GenericButton
                  onPress={submit}
                  text={t("events.saveChanges")}
                  buttonStyle={styles.primaryButton}
                />
              </View>
            </AppScrollView>
          )}
        </Formik>
      </AppGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    width: "100%",
    height: "100%",
  },
  gradient: {
    flex: 1,
    width: "100%",
  },
  scrollView: {
    width: "100%",
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  header: {
    marginTop: 24,
    marginBottom: 28,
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
    fontSize: 32,
    fontWeight: "800",
    letterSpacing: -0.5,
    marginBottom: 12,
  },
  accentLine: {
    width: 40,
    height: 3,
    backgroundColor: T.accent,
    borderRadius: 2,
  },
  form: {
    width: "100%",
  },
  row: {
    flexDirection: "row",
    width: "100%",
  },
  halfField: {
    flex: 1,
  },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: T.bgCard,
    borderRadius: T.radius.md,
    borderWidth: 1,
    borderColor: T.border,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 16,
    width: "100%",
  },
  toggleLabel: {
    color: T.text,
    fontSize: 14,
    fontWeight: "600",
  },
  actions: {
    width: "100%",
    alignItems: "center",
    marginTop: 8,
  },
  primaryButton: {
    width: "80%",
    paddingVertical: 16,
  },
  errorText: {
    color: "#FF5C5C",
    fontSize: 14,
    textAlign: "center",
    marginBottom: 12,
    paddingHorizontal: 16,
  },
});
