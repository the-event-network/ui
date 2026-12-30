import { StyleSheet, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { Navbar } from "@/components/Navbar";
import { SwiperComponent } from "@/components/SwiperComponent";
import { MainEvent } from "@/components/MainEvent";
import CountryFeedHeader from "@/components/CountryFeedHeader";
import {
  getEvent,
  getCreatedEvents,
  getEvents,
  getRecommendedEvents,
  getUserEvents,
} from "@/services/event";
import { getUser } from "@/services/user";
import { useSelector, useDispatch } from "react-redux";
import { ParamListBase, useNavigation } from "@react-navigation/native";
import { setSelectedEvent, setAuthor } from "@/state/selectedEvent";
import {
  setUser,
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
import { T } from "@/theme";

export default function HomeScreen() {
  const { t, i18n } = useTranslation();
  const user = useSelector((state: RootState) => state.user);
  const events = useSelector((state: RootState) => state.events);
  const { refetch } = useSelector((state: RootState) => state.common);
  const userId = user._id;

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

  const fetchData = async () => {
    const feed = await getEvents();
    dispatch(setEvents(feed.data));

    if (userId) {
      const userData = await getUser();
      dispatch(setUser(userData));
      const [recommended, mine, created] = await Promise.all([
        getRecommendedEvents(),
        getUserEvents(),
        getCreatedEvents(),
      ]);
      dispatch(setRecommendedEvents(recommended.data));
      dispatch(setUserEvents(mine.data));
      dispatch(setCreatedEvents(created.data));
    } else {
      dispatch(setRecommendedEvents([]));
      dispatch(setUserEvents([]));
      dispatch(setCreatedEvents([]));
    }

    return feed;
  };

  const {
    data: feed,
    loading,
    error,
    reload,
  } = useResource(fetchData, [refetch, userId]);

  const meta = feed?.meta;
  const feedEvents = feed?.data ?? events;
  const hasCountry = Boolean(meta && meta.source !== "none" && meta.country);
  const emptyMessage = hasCountry
    ? t("home.emptyCountry", {
        country: getCountryName(meta?.country, i18n.language),
      })
    : t("home.emptyEvents");

  return (
    <View style={styles.screen}>
      <Navbar />
      <AppScrollView contentContainerStyle={styles.scrollContent}>
        <AsyncState loading={loading} error={error} onRetry={reload}>
          <CountryFeedHeader meta={meta} />

          {feedEvents[0] ? (
            <MainEvent
              event={feedEvents[0]}
              title={t("home.featured")}
              onPress={handlePress}
            />
          ) : (
            <Text style={styles.emptyText}>{emptyMessage}</Text>
          )}

          <View style={styles.sections}>
            {feedEvents[0] && (
              <>
                <SectionHeader label={t("home.allEvents")} />
                <SwiperComponent events={feedEvents} onPress={handlePress} />
              </>
            )}

            {userId && (
              <>
                <SectionHeader label={t("home.recommended")} />
                {user.recommendedEvents?.[0] ? (
                  <SwiperComponent
                    events={user.recommendedEvents}
                    onPress={handlePress}
                  />
                ) : (
                  <Text style={styles.emptyText}>
                    {t("home.emptyRecommended")}
                  </Text>
                )}

                <SectionHeader label={t("home.myEvents")} />
                {user.events?.[0] ? (
                  <SwiperComponent events={user.events} onPress={handlePress} />
                ) : (
                  <Text style={styles.emptyText}>
                    {t("home.emptyMyEvents")}
                  </Text>
                )}

                <SectionHeader label={t("home.created")} />
                {user.createdEvents?.[0] ? (
                  <SwiperComponent
                    events={user.createdEvents}
                    onPress={handlePress}
                  />
                ) : (
                  <Text style={styles.emptyText}>{t("home.emptyCreated")}</Text>
                )}
              </>
            )}
          </View>
        </AsyncState>
      </AppScrollView>
    </View>
  );
}

function SectionHeader({ label }: { label: string }) {
  return (
    <View style={sectionStyles.row}>
      <View style={sectionStyles.dot} />
      <Text style={sectionStyles.text}>{label}</Text>
    </View>
  );
}

const sectionStyles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 32,
    marginBottom: 14,
    gap: 8,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: T.accent,
  },
  text: {
    fontSize: 13,
    fontWeight: "700",
    color: T.text,
    letterSpacing: 1.5,
    textTransform: "uppercase",
  },
});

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
});
