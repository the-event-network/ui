import { useEffect } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { useDispatch, useSelector } from "react-redux";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { RootState } from "@/state/store";
import { setUser, setUserEvents, setCreatedEvents } from "@/state/user";
import { getUser } from "@/services/user";
import { getUserEvents, getCreatedEvents } from "@/services/event";
import ScreenStack from "./ScreenStack";

export default function AppNavigator() {
  const dispatch = useDispatch();
  const { refresh } = useSelector((state: RootState) => state.common);

  useEffect(() => {
    async function bootstrap() {
      const token = await AsyncStorage.getItem("token");
      if (!token) return;
      try {
        const user = await getUser();
        dispatch(setUser(user));
        const { data: userEvents } = await getUserEvents();
        dispatch(setUserEvents(userEvents));
        const { data: createdEvents } = await getCreatedEvents();
        dispatch(setCreatedEvents(createdEvents));
      } catch {
        await AsyncStorage.removeItem("token");
      }
    }
    bootstrap();
  }, []);

  const linking = {
    prefixes: [],
    config: {
      screens: {
        home: "home",
        preferences: "preferences",
        "edit-event": "edit-event",
        profile: "profile",
        "add-event": "add-event",
        "add-event-2": "add-event-2",
        search: "search",
        "event-detail": "event-detail",
        "contact-info": "contact-info",
        "add-contact": "add-contact",
        login: "login",
        register: "register",
        contacts: "contacts",
      },
    },
  };

  return (
    <NavigationContainer linking={linking}>
      <ScreenStack key={`${refresh}`} />
    </NavigationContainer>
  );
}
