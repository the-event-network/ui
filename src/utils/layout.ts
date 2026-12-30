import { Platform } from "react-native";
import type { EdgeInsets } from "react-native-safe-area-context";

const NAVBAR_WEB_TOP_PADDING = 20;
const NAVBAR_MIN_TOP_PADDING = 48;
const BOTTOM_NAVBAR_BASE_PADDING = 10;

export function navbarTopPadding(
  insets: EdgeInsets,
  os: string = Platform.OS,
): number {
  if (os === "web") return NAVBAR_WEB_TOP_PADDING;
  return Math.max(insets.top, NAVBAR_MIN_TOP_PADDING);
}

export function bottomNavbarPadding(insets: EdgeInsets): number {
  return BOTTOM_NAVBAR_BASE_PADDING + insets.bottom;
}

export function keyboardAvoidingBehavior(
  os: string = Platform.OS,
): "padding" | undefined {
  return os === "web" ? undefined : "padding";
}
