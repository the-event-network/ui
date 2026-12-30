import { ParamListBase, useNavigation } from "@react-navigation/native";
import {
  Platform,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { Navbar } from "../components/Navbar";
import { AntDesign } from "@expo/vector-icons";
import SingleContact from "../components/SingleContact";
import { setSelectedContact } from "../state/selectedContact";
import { RootState } from "@/state/store";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { PublicProfile } from "@/interfaces/responses/User";
import AppGradient from "@/components/AppGradient";
import AsyncState from "@/components/AsyncState";
import GenericButton from "@/components/GenericButton";
import { fetchContacts } from "@/utils/fetchContacts";
import { T } from "@/theme";

export default function AddContactScreen() {
  const { t } = useTranslation();
  const user = useSelector((state: RootState) => state.user);
  const [contacts, setContacts] = useState<PublicProfile[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [searched, setSearched] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const navigation = useNavigation<NativeStackNavigationProp<ParamListBase>>();
  const dispatch = useDispatch();
  const isWeb = Platform.OS === "web";

  const handleBack = () => {
    navigation.navigate("contacts");
  };

  const handleFindContacts = async () => {
    setLoading(true);
    setError(null);
    setPermissionDenied(false);
    try {
      const result = await fetchContacts();
      setPermissionDenied(!result.granted);
      setContacts(result.contacts);
      setSearched(true);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  const handleContactPress = (contact: PublicProfile) => {
    dispatch(setSelectedContact(contact));
    navigation.navigate("contact-info");
  };

  return (
    <AppGradient style={styles.root}>
      <Navbar />
      {!user.username ? (
        <View style={styles.guestState}>
          <Text style={styles.guestTitle}>{t("contact.guestTitle")}</Text>
          <Text style={styles.guestSub}>{t("contact.guestSubtitle")}</Text>
          <GenericButton
            text={t("auth.signIn")}
            onPress={() => navigation.navigate("login")}
            buttonStyle={styles.guestButton}
          />
        </View>
      ) : (
        <View style={styles.content}>
          <View style={styles.headerRow}>
            <TouchableOpacity onPress={handleBack} style={styles.backButton}>
              <AntDesign name="arrow-left" size={20} color={T.text} />
            </TouchableOpacity>
            <Text style={styles.title}>{t("contact.addFriends")}</Text>
          </View>

          {isWeb ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>
                {t("contact.webUnavailable")}
              </Text>
            </View>
          ) : (
            <>
              <View style={styles.findRow}>
                <GenericButton
                  text={t("contact.findFromContacts")}
                  onPress={handleFindContacts}
                  buttonStyle={styles.findButton}
                />
              </View>

              <AsyncState
                loading={loading}
                error={error}
                onRetry={handleFindContacts}
              >
                {permissionDenied ? (
                  <View style={styles.emptyState}>
                    <Text style={styles.emptyText}>
                      {t("contact.permissionDenied")}
                    </Text>
                  </View>
                ) : contacts.length > 0 ? (
                  <ScrollView
                    style={styles.list}
                    showsVerticalScrollIndicator={false}
                  >
                    {contacts.map((contact) => (
                      <TouchableOpacity
                        key={contact._id}
                        style={styles.contactRow}
                        onPress={() => handleContactPress(contact)}
                      >
                        <SingleContact
                          username={contact.username}
                          country={contact.country}
                        />
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                ) : searched ? (
                  <View style={styles.emptyState}>
                    <Text style={styles.emptyText}>
                      {t("contact.noContactMatches")}
                    </Text>
                  </View>
                ) : (
                  <View style={styles.emptyState}>
                    <Text style={styles.emptyTitle}>
                      {t("contact.findEmptyTitle")}
                    </Text>
                    <Text style={styles.emptyText}>
                      {t("contact.findEmptyText")}
                    </Text>
                  </View>
                )}
              </AsyncState>
            </>
          )}
        </View>
      )}
    </AppGradient>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    width: "100%",
  },
  content: {
    flex: 1,
    width: "100%",
    paddingHorizontal: 20,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginTop: 24,
    marginBottom: 20,
  },
  backButton: {
    backgroundColor: T.bgCard,
    borderRadius: T.radius.sm,
    padding: 8,
    borderWidth: 1,
    borderColor: T.border,
  },
  title: {
    color: T.text,
    fontSize: 24,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  findRow: {
    marginBottom: 20,
    alignItems: "flex-start",
  },
  findButton: {
    paddingHorizontal: 20,
  },
  list: {
    flex: 1,
  },
  contactRow: {
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: T.border,
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingHorizontal: 24,
    paddingVertical: 32,
  },
  emptyTitle: {
    color: T.text,
    fontSize: 20,
    fontWeight: "700",
    letterSpacing: -0.3,
  },
  emptyText: {
    color: T.textMuted,
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
  },
  guestState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
    gap: 12,
  },
  guestTitle: {
    color: T.text,
    fontSize: 22,
    fontWeight: "700",
    textAlign: "center",
    letterSpacing: -0.3,
  },
  guestSub: {
    color: T.textMuted,
    fontSize: 14,
    textAlign: "center",
    marginBottom: 8,
  },
  guestButton: {
    paddingHorizontal: 40,
  },
});
