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
import store, { RootState } from "@/state/store";
import {
  setUser,
  setUserEvents,
  setCreatedEvents,
  setRecommendedEvents,
} from "@/state/user";
import { getUser } from "@/services/user";
import {
  getUserEvents,
  getCreatedEvents,
  getRecommendedEvents,
} from "@/services/event";
import { isTokenExpired } from "@/utils/token";
import { expireSession } from "@/utils/session";
import tokenStorage from "@/utils/tokenStorage";
import { applyUserLanguage } from "@/i18n";
import handleError from "@/utils/handleError";
import ScreenStack from "./ScreenStack";

const navigationRef = createNavigationContainerRef<ParamListBase>();

/**
 * React Navigation's web wrapper uses a route's `path` verbatim when present,
 * bypassing our custom `getPathFromState`. Prefix those paths so deep links
 * under `/app` keep the subpath. Already-prefixed paths are left untouched.
 */
function prefixAppPath(path: string): string {
  if (/^\/app(\/|$)/.test(path)) return path;

  const suffixIndex = path.search(/[?#]/);
  const pathname = suffixIndex === -1 ? path : path.slice(0, suffixIndex);
  const suffix = suffixIndex === -1 ? "" : path.slice(suffixIndex);

  if (pathname === "/" || pathname === "") return `/app/${suffix}`;

  return `/app${pathname.startsWith("/") ? "" : "/"}${pathname}${suffix}`;
}

function prefixRoutePaths(state: unknown): void {
  if (!state || typeof state !== "object") return;

  const routes = (state as { routes?: unknown }).routes;
  if (!Array.isArray(routes)) return;

  for (const route of routes) {
    if (!route || typeof route !== "object") continue;

    const record = route as { path?: unknown; state?: unknown };
    if (typeof record.path === "string") {
      record.path = prefixAppPath(record.path);
    }
    if (record.state) {
      prefixRoutePaths(record.state);
    }
  }
}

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
      const token = await tokenStorage.get();
      if (!token) return;

      if (isTokenExpired(token)) {
        await expireSession();
        if (active) goToLogin();
        return;
      }

      try {
        const user = await getUser();
        if (!active) return;
        await applyUserLanguage(user.language);
        dispatch(setUser(user));

        const { data: userEvents } = await getUserEvents();
        if (!active) return;
        dispatch(setUserEvents(userEvents));

        const { data: createdEvents } = await getCreatedEvents();
        if (!active) return;
        dispatch(setCreatedEvents(createdEvents));

        if (user.preferences?.[0]) {
          const { data: recommended } = await getRecommendedEvents();
          if (!active) return;
          dispatch(setRecommendedEvents(recommended));
        }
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
            const state = defaultGetStateFromPath(stripped, config);
            prefixRoutePaths(state);
            return state;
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
