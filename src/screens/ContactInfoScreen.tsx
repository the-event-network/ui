import {
  View,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
} from "react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import GenericButton from "../components/GenericButton";
import { Navbar } from "../components/Navbar";
import { useSelector } from "react-redux";
import ProfilePicture from "../components/ProfilePicture";
import { addFriend, removeFriend, getUserFriends } from "@/services/user";
import { RootState } from "@/state/store";
import handleError from "@/utils/handleError";
import AsyncState from "@/components/AsyncState";
import { useResource } from "@/hooks/useResource";
import { getCountryName } from "@/utils/countries";
import { T } from "@/theme";

export default function ContactInfoScreen() {
  const { t, i18n } = useTranslation();
  const contact = useSelector((state: RootState) => state.selectedContact);
  const { _id, first_name, last_name, username } = contact;
  const user = useSelector((state: RootState) => state.user);
  const [actionLoading, setActionLoading] = useState<boolean>(false);
  const [isFriend, setIsFriend] = useState<boolean>(true);

  const language = i18n.language === "es" ? "es" : "en";
  const countryName = contact.country
    ? getCountryName(contact.country, language)
    : "";
  const ratingText =
    typeof contact.rating === "number"
      ? new Intl.NumberFormat(language, {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }).format(contact.rating)
      : "";

  const fetchFriendStatus = async () => {
    const { data: friends } = await getUserFriends();
    return friends.some((friend) => friend._id === contact._id);
  };

  const {
    data: friendStatus,
    loading,
    error,
    reload,
  } = useResource(fetchFriendStatus, [user._id, contact._id]);

  useEffect(() => {
    if (friendStatus !== undefined) setIsFriend(friendStatus);
  }, [friendStatus]);

  const handleAddFriend = async (friendId: string) => {
    try {
      setActionLoading(true);
      await addFriend(friendId);
      setIsFriend(true);
    } catch (err) {
      handleError(err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleRemoveFriend = async (friendId: string) => {
    try {
      setActionLoading(true);
      await removeFriend(user._id, friendId);
      setIsFriend(false);
    } catch (err) {
      handleError(err);
    } finally {
      setActionLoading(false);
    }
  };

  const displayName = [first_name, last_name].filter(Boolean).join(" ");

  return (
    <View style={styles.root}>
      <Navbar />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.avatarSection}>
          <ProfilePicture imageSource={contact.profile_img} />
          <Text style={styles.name}>{displayName || username}</Text>
          <Text style={styles.username}>@{username}</Text>
        </View>

        {(!!countryName || !!ratingText) && (
          <View style={styles.infoCard}>
            {!!countryName && (
              <InfoRow label={t("contact.country")} value={countryName} />
            )}
            {!!ratingText && (
              <InfoRow label={t("contact.rating")} value={ratingText} />
            )}
          </View>
        )}

        <View style={styles.actions}>
          <AsyncState
            loading={loading || actionLoading}
            error={error}
            onRetry={reload}
          >
            {isFriend ? (
              <TouchableOpacity
                style={styles.removeButton}
                onPress={() => handleRemoveFriend(_id)}
              >
                <Text style={styles.removeButtonText}>
                  {t("contact.removeFriend")}
                </Text>
              </TouchableOpacity>
            ) : (
              <GenericButton
                text={t("contact.addFriend")}
                onPress={() => handleAddFriend(_id)}
                buttonStyle={styles.addButton}
              />
            )}
          </AsyncState>
        </View>
      </ScrollView>
    </View>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={infoRowStyles.row}>
      <Text style={infoRowStyles.label}>{label}</Text>
      <Text style={infoRowStyles.value}>{value}</Text>
    </View>
  );
}

const infoRowStyles = StyleSheet.create({
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: T.border,
  },
  label: {
    color: T.textMuted,
    fontSize: 13,
    fontWeight: "600",
    letterSpacing: 0.3,
  },
  value: {
    color: T.text,
    fontSize: 13,
    fontWeight: "500",
    maxWidth: "60%",
    textAlign: "right",
  },
});

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: T.bg,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  avatarSection: {
    alignItems: "center",
    paddingTop: 28,
    paddingBottom: 28,
    paddingHorizontal: 24,
  },
  name: {
    color: T.text,
    fontSize: 24,
    fontWeight: "800",
    letterSpacing: -0.5,
    marginTop: 14,
  },
  username: {
    color: T.textMuted,
    fontSize: 14,
    fontWeight: "500",
    marginTop: 4,
  },
  infoCard: {
    marginHorizontal: 20,
    backgroundColor: T.bgCard,
    borderRadius: T.radius.lg,
    borderWidth: 1,
    borderColor: T.border,
    overflow: "hidden",
    marginBottom: 24,
  },
  actions: {
    paddingHorizontal: 20,
    alignItems: "center",
  },
  addButton: {
    width: "80%",
    paddingVertical: 16,
  },
  removeButton: {
    width: "80%",
    paddingVertical: 16,
    borderRadius: T.radius.md,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#FF5C5C",
  },
  removeButtonText: {
    color: "#FF5C5C",
    fontSize: 15,
    fontWeight: "600",
  },
});
