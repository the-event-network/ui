import {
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
        <Pressable style={StyleSheet.absoluteFill} onPress={onCancel} />
        <View style={styles.dialog}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>
          <View style={styles.actions}>
            <TouchableOpacity
              testID="confirm-dialog-cancel"
              style={[styles.button, styles.cancelButton]}
              onPress={onCancel}
              disabled={loading}
            >
              <Text style={styles.cancelText}>{cancelLabel}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              testID="confirm-dialog-confirm"
              style={[styles.button, styles.dangerButton]}
              onPress={onConfirm}
              disabled={loading}
            >
              <Text style={styles.dangerText}>{confirmLabel}</Text>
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
  actions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
    marginTop: 8,
  },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: T.radius.md,
    alignItems: "center",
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
    backgroundColor: "#FF5C5C",
  },
  dangerText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "700",
  },
});
