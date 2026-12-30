import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useTranslation } from "react-i18next";
import AddEventScreen1 from "@/screens/AddEventScreen1";
import AddEventScreen2 from "@/screens/AddEventScreen2";
import ContactInfoScreen from "@/screens/ContactInfoScreen";
import HomeScreen from "@/screens/HomeScreen";
import PreferencesScreen from "@/screens/PreferencesScreen";
import ProfileScreen from "@/screens/ProfileScreen";
import SearchScreen from "@/screens/SearchScreen";
import AddContactScreen from "@/screens/AddContactScreen";
import LoginScreen from "@/screens/LoginScreen";
import ContactsScreen from "@/screens/ContactsScreen";
import RegisterScreen from "@/screens/RegisterScreen";
import EditEventScreen from "@/screens/EditEventScreen";
import EventDetailScreen from "@/screens/EventDetailScreen";
import { useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import BottomNavbar from "./BottomNavbar";
import SideNavbar from "./SideNavbar";

const DESKTOP_BREAKPOINT = 768;

const screens = [
  { name: "home", component: HomeScreen, titleKey: "nav.home" },
  {
    name: "preferences",
    component: PreferencesScreen,
    titleKey: "nav.preferences",
  },
  { name: "edit-event", component: EditEventScreen, titleKey: "nav.editEvent" },
  { name: "profile", component: ProfileScreen, titleKey: "nav.profile" },
  {
    name: "add-event",
    component: AddEventScreen1,
    titleKey: "nav.createEvent",
  },
  {
    name: "add-event-2",
    component: AddEventScreen2,
    titleKey: "nav.createEvent",
  },
  { name: "search", component: SearchScreen, titleKey: "nav.search" },
  { name: "event-detail", component: EventDetailScreen, titleKey: "nav.event" },
  {
    name: "contact-info",
    component: ContactInfoScreen,
    titleKey: "nav.contact",
  },
  {
    name: "add-contact",
    component: AddContactScreen,
    titleKey: "nav.addContact",
  },
  { name: "login", component: LoginScreen, titleKey: "nav.login" },
  { name: "register", component: RegisterScreen, titleKey: "nav.register" },
  { name: "contacts", component: ContactsScreen, titleKey: "nav.contacts" },
];

const ScreenStack = () => {
  const { t } = useTranslation();
  const { Navigator, Screen } = createNativeStackNavigator();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const isDesktop = width >= DESKTOP_BREAKPOINT;

  return (
    <View
      style={{
        backgroundColor: "black",
        height: "100%",
        flexDirection: isDesktop ? "row" : "column",
        paddingLeft: insets.left,
        paddingRight: insets.right,
        paddingTop: isDesktop ? insets.top : 0,
        paddingBottom: isDesktop ? insets.bottom : 0,
      }}
    >
      {isDesktop && <SideNavbar />}
      <View style={{ flex: 1 }}>
        <Navigator
          screenOptions={{
            headerShown: false,
          }}
          initialRouteName="home"
        >
          {screens.map((screen) => (
            <Screen
              key={screen.name}
              name={screen.name}
              component={screen.component}
              options={{
                title: `${t(screen.titleKey)} - ${t("common.appName")}`,
              }}
            />
          ))}
        </Navigator>
      </View>
      {!isDesktop && <BottomNavbar />}
    </View>
  );
};

export default ScreenStack;
