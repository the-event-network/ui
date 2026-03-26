import { NavigationContainer } from "@react-navigation/native";
import { useSelector } from "react-redux";
import { RootState } from "@/state/store";
import ScreenStack from "./ScreenStack";

export default function AppNavigator() {
  const { refresh } = useSelector((state: RootState) => state.common);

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
