import { View, Text, StyleSheet } from "react-native";
import { Navbar } from "../components/Navbar";
import { ParamListBase, useNavigation } from "@react-navigation/native";
import { useSelector } from "react-redux";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useTranslation } from "react-i18next";
import { Formik } from "formik";
import eventInitialValues from "@/common/eventInitialValues";
import { RootState } from "@/state/store";
import TextField from "@/components/TextField";
import DateField from "@/components/DateField";
import ImageField from "@/components/ImageField";
import CountryField from "@/components/CountryField";
import GenericButton from "@/components/GenericButton";
import EventForm from "@/interfaces/forms/Event";
import createAddEventSchema1 from "@/utils/schema/AddEventSchema1";
import AppGradient from "@/components/AppGradient";
import AppScrollView from "@/components/AppScrollView";
import { T } from "@/theme";

export default function AddEventScreen1() {
  const { t } = useTranslation();
  const userCountry = useSelector((state: RootState) => state.user.country);
  const navigation = useNavigation<NativeStackNavigationProp<ParamListBase>>();
  const goToNextStep = (values: EventForm) => {
    navigation.navigate("add-event-2", values);
  };

  return (
    <View style={styles.root}>
      <AppGradient style={styles.gradient}>
        <Navbar />
        <Formik
          initialValues={{
            ...eventInitialValues,
            country: userCountry ?? "",
          }}
          onSubmit={goToNextStep}
          validationSchema={createAddEventSchema1()}
        >
          {({ handleSubmit }) => (
            <AppScrollView
              style={styles.scrollView}
              contentContainerStyle={styles.scrollContent}
            >
              <View style={styles.header}>
                <Text style={styles.step}>{t("events.step1")}</Text>
                <Text style={styles.title}>{t("events.createEvent")}</Text>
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
              </View>

              <View style={styles.actions}>
                <GenericButton
                  onPress={handleSubmit}
                  text={t("events.continue")}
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
  step: {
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
  actions: {
    width: "100%",
    alignItems: "center",
    marginTop: 8,
  },
  primaryButton: {
    width: "80%",
    paddingVertical: 16,
  },
});
