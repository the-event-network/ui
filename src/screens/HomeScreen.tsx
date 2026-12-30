import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { Navbar } from "@/components/Navbar";
import { SwiperComponent } from "@/components/SwiperComponent";
import { MainEvent } from "@/components/MainEvent";
import CountryFeedHeader from "@/components/CountryFeedHeader";
import SectionHeader from "@/components/SectionHeader";
import PersonalSection from "@/components/PersonalSection";
import {
  getEvent,
  getCreatedEvents,
  getEvents,
  getRecommendedEvents,
  getUserEvents,
} from "@/services/event";
import { useSelector, useDispatch } from "react-redux";
import { ParamListBase, useNavigation } from "@react-navigation/native";
import { setSelectedEvent, setAuthor } from "@/state/selectedEvent";
import {
  setRecommendedEvents,
  setUserEvents,
  setCreatedEvents,
} from "@/state/user";
import { setEvents } from "@/state/events";
import { RootState } from "@/state/store";
import EventResponse from "@/interfaces/responses/Event";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import handleError from "@/utils/handleError";
import { useResource } from "@/hooks/useResource";
import AsyncState from "@/components/AsyncState";
import AppScrollView from "@/components/AppScrollView";
import { getCountryName } from "@/utils/countries";
import { getCreator } from "@/utils/event/creator";
import { loadPersonalSections, PersonalSections } from "@/utils/sections";
import { T } from "@/theme";

const EMPTY_SECTIONS: PersonalSections = {
  recommended: { data: [], error: null },
  myEvents: { data: [], error: null },
  created: { data: [], error: null },
};

export default function HomeScreen() {
  const { t, i18n } = useTranslation();
  const user = useSelector((state: RootState) => state.user);
  const events = useSelector((state: RootState) => state.events);
  const { refetch } = useSelector((state: RootState) => state.common);
  const userId = user._id;
  const country = user.country ?? "";

  const dispatch = useDispatch();
  const navigation = useNavigation<NativeStackNavigationProp<ParamListBase>>();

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

  const fetchFeed = async () => {
    const feed = await getEvents();
    dispatch(setEvents(feed.data));
    return feed;
  };

  const {
    data: feed,
    loading: feedLoading,
    error: feedError,
    reload: reloadFeed,
  } = useResource(fetchFeed, [refetch, userId, country]);

  const fetchSections = async (): Promise<PersonalSections> => {
    if (!userId) {
      dispatch(setRecommendedEvents([]));
      dispatch(setUserEvents([]));
      dispatch(setCreatedEvents([]));
      return EMPTY_SECTIONS;
    }
    const result = await loadPersonalSections({
      recommended: getRecommendedEvents,
      myEvents: getUserEvents,
      created: getCreatedEvents,
    });
    if (!result.recommended.error) {
      dispatch(setRecommendedEvents(result.recommended.data));
    }
    if (!result.myEvents.error) {
      dispatch(setUserEvents(result.myEvents.data));
    }
    if (!result.created.error) {
      dispatch(setCreatedEvents(result.created.data));
    }
    return result;
  };

  const {
    data: sections,
    loading: sectionsLoading,
    reload: reloadSections,
  } = useResource(fetchSections, [refetch, userId]);

  const meta = feed?.meta;
  const feedEvents = feed?.data ?? events;
  const hasCountry = Boolean(meta && meta.source !== "none" && meta.country);
  const emptyMessage = hasCountry
    ? t("home.emptyCountry", {
        country: getCountryName(meta?.country, i18n.language),
      })
    : t("home.emptyEvents");

  const sectionError = (key: keyof PersonalSections) =>
    sections?.[key]?.error ?? undefined;

  return (
    <View style={styles.screen}>
      <Navbar />
      <AppScrollView contentContainerStyle={styles.scrollContent}>
        <CountryFeedHeader meta={meta} />

        <AsyncState
          loading={feedLoading}
          error={feedError}
          onRetry={reloadFeed}
        >
          {feedEvents[0] ? (
            <MainEvent
              event={feedEvents[0]}
              title={t("home.featured")}
              onPress={handlePress}
            />
          ) : (
            <Text style={styles.emptyText}>{emptyMessage}</Text>
          )}

          {feedEvents[0] && (
            <View style={styles.sections}>
              <SectionHeader label={t("home.allEvents")} />
              <SwiperComponent events={feedEvents} onPress={handlePress} />
            </View>
          )}
        </AsyncState>

        {userId && (
          <View style={styles.sections}>
            {sectionsLoading ? (
              <ActivityIndicator
                testID="home-sections-loading"
                size="small"
                color={T.accent}
              />
            ) : (
              <>
                <PersonalSection
                  label={t("home.recommended")}
                  events={user.recommendedEvents ?? []}
                  error={sectionError("recommended")}
                  emptyText={t("home.emptyRecommended")}
                  onPress={handlePress}
                />
                <PersonalSection
                  label={t("home.myEvents")}
                  events={user.events ?? []}
                  error={sectionError("myEvents")}
                  emptyText={t("home.emptyMyEvents")}
                  onPress={handlePress}
                />
                <PersonalSection
                  label={t("home.created")}
                  events={user.createdEvents ?? []}
                  error={sectionError("created")}
                  emptyText={t("home.emptyCreated")}
                  onPress={handlePress}
                />
                {sections &&
                (sectionError("recommended") ||
                  sectionError("myEvents") ||
                  sectionError("created")) ? (
                  <Text
                    accessibilityRole="button"
                    style={styles.retryText}
                    onPress={reloadSections}
                  >
                    {t("common.retry")}
                  </Text>
                ) : null}
              </>
            )}
          </View>
        )}
      </AppScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    width: "100%",
    backgroundColor: T.bg,
  },
  scrollContent: {
    alignItems: "center",
  },
  sections: {
    width: "100%",
    paddingHorizontal: 20,
    paddingBottom: 32,
  },
  emptyText: {
    color: T.textMuted,
    fontSize: 14,
    marginBottom: 8,
    marginLeft: 2,
    paddingHorizontal: 10,
    marginTop: 12,
  },
  retryText: {
    color: T.accent,
    fontSize: 14,
    fontWeight: "700",
    marginTop: 16,
    alignSelf: "flex-start",
  },
});
