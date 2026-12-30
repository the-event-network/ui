import { ReactNode } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useTranslation } from "react-i18next";
import { getErrorMessage } from "@/utils/handleError";
import { T } from "@/theme";

interface IAsyncStateProps {
  loading: boolean;
  error?: unknown;
  onRetry?: () => void;
  children: ReactNode;
}

export default function AsyncState({
  loading,
  error,
  onRetry,
  children,
}: IAsyncStateProps) {
  const { t } = useTranslation();

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator
          testID="async-loading"
          size="large"
          color={T.accent}
        />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>{getErrorMessage(error)}</Text>
        {onRetry && (
          <TouchableOpacity
            testID="async-retry"
            style={styles.retry}
            onPress={onRetry}
          >
            <Text style={styles.retryText}>{t("common.retry")}</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }

  return <>{children}</>;
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 32,
    paddingHorizontal: 20,
    gap: 16,
    width: "100%",
  },
  message: {
    color: T.textMuted,
    fontSize: 15,
    textAlign: "center",
    lineHeight: 21,
  },
  retry: {
    backgroundColor: T.accent,
    borderRadius: T.radius.md,
    paddingVertical: 12,
    paddingHorizontal: 32,
  },
  retryText: {
    color: T.bg,
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
});
