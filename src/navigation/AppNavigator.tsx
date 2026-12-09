import { useEffect, useRef } from "react";
import { Platform } from "react-native";
import {
  NavigationContainer,
  ParamListBase,
  createNavigationContainerRef,
  getPathFromState as defaultGetPathFromState,
  getStateFromPath as defaultGetStateFromPath,
  type LinkingOptions,
} from "@react-navigation/native";
import { useDispatch, useSelector } from "react-redux";
import AsyncStorage from "@react-native-async-storage/async-storage";
import store, { RootState } from "@/state/store";
import { setUser, setUserEvents, setCreatedEvents } from "@/state/user";
import { getUser } from "@/services/user";
import { getUserEvents, getCreatedEvents } from "@/services/event";
import { isTokenExpired } from "@/utils/token";
import { expireSession } from "@/utils/session";
import handleError from "@/utils/handleError";
import ScreenStack from "./ScreenStack";

const navigationRef = createNavigationContainerRef<ParamListBase>();

export default function AppNavigator() {
  const dispatch = useDispatch();
  const { refresh, sessionExpired } = useSelector(
    (state: RootState) => state.common,
  );
  const pendingLogin = useRef(false);

  const goToLogin = () => {
    if (navigationRef.isReady()) {
      navigationRef.navigate("login");
    } else {
      pendingLogin.current = true;
    }
  };

  useEffect(() => {
    if (sessionExpired) goToLogin();
  }, [sessionExpired]);

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      const token = await AsyncStorage.getItem("token");
      if (!token) return;

      if (isTokenExpired(token)) {
        await expireSession();
        if (active) goToLogin();
        return;
      }

      try {
        const user = await getUser();
        if (!active) return;
        dispatch(setUser(user));

        const { data: userEvents } = await getUserEvents();
        if (!active) return;
        dispatch(setUserEvents(userEvents));

        const { data: createdEvents } = await getCreatedEvents();
        if (!active) return;
        dispatch(setCreatedEvents(createdEvents));
      } catch (err) {
        if (!active) return;

        // The response interceptor flags the session when it cannot be
        // recovered. Otherwise surface the error but keep the token.
        if (store.getState().common.sessionExpired) {
          goToLogin();
        } else {
          handleError(err);
        }
      }
    }

    bootstrap();

    return () => {
      active = false;
    };
  }, []);

  // When the app is reverse-proxied under /app, links must keep that prefix.
  // Standalone root, native and any other subpath keep the original linking.
  const isAppSubpath =
    Platform.OS === "web" &&
    typeof window !== "undefined" &&
    /^\/app(\/|$)/.test(window.location.pathname);

  const linking: LinkingOptions<ParamListBase> = {
    prefixes: isAppSubpath ? ["/app/", "/app"] : [],
    config: {
      screens: {
        home: isAppSubpath ? "" : "home",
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
    ...(isAppSubpath
      ? {
          // Web ignores `prefixes`; these custom helpers are the only way to
          // keep the /app prefix in the address bar on navigation.
          getStateFromPath: (path, config) => {
            const stripped = path.replace(/^\/app(?=\/|$)/, "") || "/";
            return defaultGetStateFromPath(stripped, config);
          },
          getPathFromState: (state, config) => {
            const path = defaultGetPathFromState(state, config);
            return path === "/" ? "/app/" : "/app" + path;
          },
        }
      : {}),
  };

  return (
    <NavigationContainer
      ref={navigationRef}
      linking={linking}
      onReady={() => {
        if (pendingLogin.current) {
          pendingLogin.current = false;
          navigationRef.navigate("login");
        }
      }}
    >
      <ScreenStack key={`${refresh}`} />
    </NavigationContainer>
  );
}
