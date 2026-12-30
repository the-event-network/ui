import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { T } from "@/theme";

interface IConfirmDialogProps {
  visible: boolean;
  title: string;
  message: string;
  cancelLabel: string;
  confirmLabel: string;
  loadingLabel?: string;
  errorMessage?: string;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export default function ConfirmDialog({
  visible,
  title,
  message,
  cancelLabel,
  confirmLabel,
  loadingLabel,
  errorMessage,
  loading = false,
  onCancel,
  onConfirm,
}: IConfirmDialogProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View style={styles.overlay}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={() => {
            if (!loading) onCancel();
          }}
        />
        <View
          style={styles.dialog}
          accessibilityViewIsModal
          accessibilityRole="alert"
        >
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>
          {errorMessage ? (
            <Text style={styles.errorText}>{errorMessage}</Text>
          ) : null}
          <View testID="confirm-dialog-actions" style={styles.actions}>
            <TouchableOpacity
              testID="confirm-dialog-cancel"
              accessibilityRole="button"
              accessibilityState={{ disabled: loading }}
              style={[
                styles.button,
                styles.cancelButton,
                loading && styles.buttonDisabled,
              ]}
              onPress={onCancel}
              disabled={loading}
            >
              <Text style={styles.cancelText}>{cancelLabel}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              testID="confirm-dialog-confirm"
              accessibilityRole="button"
              accessibilityState={{ disabled: loading, busy: loading }}
              style={[
                styles.button,
                styles.dangerButton,
                loading && styles.loadingButton,
                loading && styles.buttonDisabled,
              ]}
              onPress={onConfirm}
              disabled={loading}
            >
              {loading && (
                <ActivityIndicator
                  testID="confirm-dialog-loading"
                  size="small"
                  color="#fff"
                />
              )}
              <Text style={styles.dangerText}>
                {loading ? (loadingLabel ?? confirmLabel) : confirmLabel}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.65)",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  dialog: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: T.bgCard,
    borderRadius: T.radius.lg,
    borderWidth: 1,
    borderColor: T.border,
    padding: 20,
    gap: 12,
  },
  title: {
    color: T.text,
    fontSize: 20,
    fontWeight: "800",
  },
  message: {
    color: T.textMuted,
    fontSize: 14,
    lineHeight: 20,
  },
  errorText: {
    color: "#FF5C5C",
    fontSize: 13,
    lineHeight: 18,
  },
  actions: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "flex-end",
    columnGap: 10,
    rowGap: 8,
    marginTop: 8,
  },
  button: {
    flexShrink: 1,
    minWidth: 0,
    maxWidth: "100%",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: T.radius.md,
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
  },
  loadingButton: {
    flexBasis: "100%",
    justifyContent: "center",
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  cancelButton: {
    backgroundColor: T.bgElevated,
    borderWidth: 1,
    borderColor: T.border,
  },
  cancelText: {
    color: T.text,
    fontSize: 14,
    fontWeight: "600",
  },
  dangerButton: {
    backgroundColor: "#D93636",
  },
  dangerText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "700",
  },
});
