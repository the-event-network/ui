import { Text, View, TextInputInstance, StyleSheet } from "react-native";
import { useEffect, useMemo, useRef, useState } from "react";
import GenericInput from "../components/GenericInput";
import { Navbar } from "../components/Navbar";
import { ParamListBase, useNavigation } from "@react-navigation/native";
import { useDispatch, useSelector } from "react-redux";
import { setSelectedEvent, setAuthor } from "../state/selectedEvent";
import { getEvent, getEvents, searchEvents } from "@/services/event";
import RadioButton from "../components/RadioButton";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useTranslation } from "react-i18next";
import EventResponse from "@/interfaces/responses/Event";
import handleError, { getErrorMessage } from "@/utils/handleError";
import { Formik } from "formik";
import EventQuery, { EventQueryType } from "@/interfaces/queries/Event";
import { EventMeta } from "@/interfaces/Paginated";
import AppGradient from "@/components/AppGradient";
import AppScrollView from "@/components/AppScrollView";
import { RootState } from "@/state/store";
import SearchImage from "@/components/SearchImage";
import AsyncState from "@/components/AsyncState";
import CountryFeedHeader from "@/components/CountryFeedHeader";
import { useResource } from "@/hooks/useResource";
import { getCountryName } from "@/utils/countries";
import { getCreator } from "@/utils/event/creator";
import { T } from "@/theme";

export default function SearchScreen() {
  const { t, i18n } = useTranslation();
  const options = useMemo(
    () => [
      { label: t("search.modeText"), value: "text" },
      { label: t("search.modeCategory"), value: "category" },
      { label: t("search.modeUser"), value: "user" },
    ],
    [t],
  );

  const [results, setResults] = useState<EventResponse[]>([]);
  const [meta, setMeta] = useState<EventMeta | undefined>();
  const [total, setTotal] = useState(0);
  const [hasSearched, setHasSearched] = useState(false);
  const [searchError, setSearchError] = useState<unknown>(null);
  const navigation = useNavigation<NativeStackNavigationProp<ParamListBase>>();
  const dispatch = useDispatch();
  const { refetch } = useSelector((state: RootState) => state.common);
  const inputRef = useRef<TextInputInstance>(null);

  const handlePress = async (event: EventResponse) => {
    try {
      const updatedEvent = await getEvent(event._id);
      dispatch(setSelectedEvent(updatedEvent));
      const creator = getCreator(updatedEvent.createdBy);
      if (creator) dispatch(setAuthor(creator));
      navigation.navigate("event-detail");
    } catch (err) {
      handleError(err);
    }
  };

  const handleSearch = async (values: EventQuery) => {
    setSearchError(null);
    try {
      const term = values.searchTerm?.trim() ?? "";
      const response = term
        ? await searchEvents({ ...values, searchTerm: term })
        : await getEvents();
      setResults(response.data);
      setMeta(response.meta);
      setTotal(response.total);
      setHasSearched(Boolean(term));
      inputRef.current?.focus();
    } catch (err) {
      setSearchError(err);
      setResults([]);
      setTotal(0);
      setHasSearched(true);
    }
  };

  const fetchData = async () => getEvents();

  const { data, loading, error, reload } = useResource(fetchData, [refetch]);

  useEffect(() => {
    if (data) {
      setResults(data.data);
      setMeta(data.meta);
      setTotal(data.total);
      setHasSearched(false);
      setSearchError(null);
    }
  }, [data]);

  const hasCountry = Boolean(meta && meta.source !== "none" && meta.country);
  const emptyMessage = hasCountry
    ? t("search.emptyCountry", {
        country: getCountryName(meta?.country, i18n.language),
      })
    : t("search.emptyEvents");

  const renderEmptyOrCount = () => {
    if (searchError) {
      return (
        <Text style={styles.errorText}>{getErrorMessage(searchError)}</Text>
      );
    }
    if (total > 0) {
      return (
        <Text style={styles.resultsLabel}>
          {total === 1
            ? t("search.resultsCountOne")
            : t("search.resultsCount", { count: total })}
        </Text>
      );
    }
    return (
      <Text style={styles.emptyText}>
        {hasSearched ? t("search.noResults") : emptyMessage}
      </Text>
    );
  };

  return (
    <View style={styles.root}>
      <AppGradient style={styles.gradient}>
        <Navbar />
        <Formik
          initialValues={{
            searchTerm: "",
            search: "text" as EventQueryType,
          }}
          onSubmit={handleSearch}
        >
          {({ handleSubmit, setFieldValue, values }) => (
            <View style={styles.searchSection}>
              <Text style={styles.heading}>{t("search.heading")}</Text>
              <GenericInput
                value={values.searchTerm}
                onSubmitEditing={handleSubmit}
                onChangeText={(searchTerm: string) =>
                  setFieldValue("searchTerm", searchTerm)
                }
                placeholder={t("search.placeholder")}
                customStyle={styles.searchInput}
              />
              <RadioButton
                options={options}
                defaultValue={options[0]}
                onSelect={(option) => setFieldValue("search", option.value)}
              />
            </View>
          )}
        </Formik>

        <View style={styles.resultsSection}>
          <AsyncState loading={loading} error={error} onRetry={reload}>
            <CountryFeedHeader meta={meta} />
            {renderEmptyOrCount()}
            <AppScrollView
              style={styles.scrollView}
              contentContainerStyle={{ alignItems: "flex-start" }}
            >
              {results.map((item) => (
                <SearchImage
                  key={item._id}
                  event={item}
                  onPress={handlePress}
                />
              ))}
            </AppScrollView>
          </AsyncState>
        </View>
      </AppGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    width: "100%",
  },
  gradient: {
    flex: 1,
    width: "100%",
  },
  searchSection: {
    paddingTop: 24,
    paddingHorizontal: 20,
    paddingBottom: 8,
  },
  heading: {
    color: T.text,
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.5,
    marginBottom: 16,
  },
  searchInput: {
    width: "100%",
    backgroundColor: T.bgCard,
    borderColor: T.border,
    marginBottom: 12,
  },
  resultsSection: {
    flex: 1,
    paddingHorizontal: 0,
    width: "100%",
  },
  resultsLabel: {
    color: T.textMuted,
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 1,
    textTransform: "uppercase",
    marginBottom: 12,
    paddingHorizontal: 20,
    marginTop: 12,
  },
  emptyText: {
    color: T.textMuted,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
    paddingHorizontal: 20,
    marginTop: 12,
  },
  errorText: {
    color: "#FF5C5C",
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
    paddingHorizontal: 20,
    marginTop: 12,
  },
  scrollView: {
    width: "100%",
    paddingHorizontal: 20,
  },
});
