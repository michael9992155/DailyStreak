import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Animated,
  DeviceEventEmitter,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import {
  cancelAllNotifications
} from "../../services/notifications";
import { clearAll, getItem, setItem } from "../../services/storage";
import { useTheme } from "../../themes/ThemeContext";

const modes = ["Device", "Light", "Dark"];
const languages = [
  "English",
  "עברית",
  "Français",
  "Deutsch",
  "Русский",
  "Español",
];
const languageMap = {
  English: "en",
  עברית: "he",
  Français: "fr",
  Deutsch: "de",
  Русский: "ru",
  Español: "es",
};

export default function SettingsScreen() {
  const [notifications, setNotifications] = useState(true);
  const [langOpen, setLangOpen] = useState(false);
  const { themeMode, setThemeMode } = useTheme("system");
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const dropdownAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const [isDeleteModalVisible, setDeleteModalVisible] = useState(false);
  const [isResetTasksModalVisible, setResetTasksModalVisible] = useState(false);
  const { t, i18n } = useTranslation();
  const [selectedLanguage, setSelectedLanguage] = useState(() => {
    const storedLang = getItem("Language");
    if (storedLang && typeof storedLang === "object" && storedLang.language) {
      return (
        Object.keys(languageMap).find(
          (key) => languageMap[key] === storedLang.language,
        ) || "English"
      );
    }
    return (
      Object.keys(languageMap).find(
        (key) => languageMap[key] === i18n.language,
      ) || "English"
    );
  });

  const toggleDropdown = () => {
    Animated.timing(dropdownAnim, {
      toValue: langOpen ? 0 : 1,
      duration: 220,
      useNativeDriver: false,
    }).start();

    setLangOpen(!langOpen);
  };

  const dropdownHeight = dropdownAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, languages.length * 45],
  });

  const deleteAll = async () => {
    await clearAll();
    await setItem("Language", "en");
    i18n.changeLanguage("en");
    setSelectedLanguage("English");
    setThemeMode("system");
    DeviceEventEmitter.emit("dataDeleted");
    setDeleteModalVisible(false);
  };

  const rotate = dropdownAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "-180deg"],
  });

  const resetTasksData = async () => {
    await setItem("Tasks", []);
    DeviceEventEmitter.emit("dataDeleted");
    setResetTasksModalVisible(false);
  };

  useEffect(() => {
    (async () => {
      const stored = await getItem("NotificationsEnabled");
      if (stored === false) {
        setNotifications(false);
        await cancelAllNotifications();
      } else {
        setNotifications(true);
      }
    })();
  }, []);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>{t("settings")}</Text>
      <Text style={styles.sectionTitle}>{t("appearance")}</Text>
      <View style={styles.modeRow}>
        <Pressable
          onPress={() => setThemeMode("system")}
          style={styles.shadowBorder}
        >
          <View
            style={[
              styles.modeButton,
              themeMode === "system" && styles.modeSelected,
            ]}
          >
            <Text
              style={[
                styles.modeText,
                themeMode === "system" && styles.modeTextSelected,
              ]}
            >
              {t("device")}
            </Text>
          </View>
        </Pressable>

        <Pressable
          onPress={() => setThemeMode("light")}
          style={styles.shadowBorder}
        >
          <View
            style={[
              styles.modeButton,
              themeMode === "light" && styles.modeSelected,
            ]}
          >
            <Text
              style={[
                styles.modeText,
                themeMode === "light" && styles.modeTextSelected,
              ]}
            >
              {t("light")}
            </Text>
          </View>
        </Pressable>

        <Pressable
          onPress={() => setThemeMode("dark")}
          style={styles.shadowBorder}
        >
          <View
            style={[
              styles.modeButton,
              themeMode === "dark" && styles.modeSelected,
            ]}
          >
            <Text
              style={[
                styles.modeText,
                themeMode === "dark" && styles.modeTextSelected,
              ]}
            >
              {t("dark")}
            </Text>
          </View>
        </Pressable>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { marginTop: 30 }]}>
          {t("language")}
        </Text>

        <Pressable
          style={[styles.row, styles.shadowBorder]}
          onPress={toggleDropdown}
        >
          <Text style={styles.rowText}>{selectedLanguage}</Text>
          <Animated.View style={{ transform: [{ rotate }] }}>
            <Ionicons
              name="chevron-down"
              size={20}
              color={theme.colors.secondaryTextColor}
            />
          </Animated.View>
        </Pressable>

        <Animated.View style={[styles.dropdown, { height: dropdownHeight }]}>
          {languages.map((lang) => (
            <Pressable
              key={lang}
              onPress={async () => {
                setSelectedLanguage(lang);
                i18n.changeLanguage(languageMap[lang]);
                await setItem("Language", { language: languageMap[lang] });
                setLangOpen(false);
              }}
              style={styles.dropdownItem}
            >
              <Text style={styles.dropdownText}>{lang}</Text>
            </Pressable>
          ))}
        </Animated.View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t("notifications")}</Text>

        <View style={[styles.row, styles.shadowBorder]}>
          <Text style={styles.rowText}>{t("enableNotifications")}</Text>

          <Switch
            value={notifications}
            onValueChange={async (value) => {
              setNotifications(value);
              await setItem("NotificationsEnabled", value);

              if (!value) {
                await cancelAllNotifications(); // prevent auto-schedule from firing
              }
            }}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t("about")}</Text>

        <View style={[styles.aboutBox, styles.shadowBorder]}>
          <Text style={styles.aboutText}>Daily Streak</Text>
          <Text style={styles.aboutText}>{t("appVersion")} 1.0.0</Text>
          <Text style={styles.aboutText}>
            Github: github.com/michael9992155
          </Text>
          <Text style={styles.aboutText}>{t("createdBy")}</Text>
        </View>
      </View>

      <View style={styles.dangerSection}>
        <Text style={styles.dangerTitle}>{t("dangerZone")}</Text>

        <Pressable
          style={[styles.resetButton, { marginBottom: 12 }]}
          onPress={() => setResetTasksModalVisible(true)}
        >
          <Text style={styles.resetText}>{t("resetTasks")}</Text>
        </Pressable>

        <Pressable
          style={styles.resetButton}
          onPress={() => setDeleteModalVisible(true)}
        >
          <Text style={styles.resetText}>{t("resetAll")}</Text>
        </Pressable>
      </View>
      <Modal transparent visible={isDeleteModalVisible} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>{t("deleteConfirmation")}</Text>
            <Text style={styles.modalMessage}>{t("areYouSure")}</Text>

            <View style={styles.modalButtons}>
              <Pressable
                style={styles.cancelButton}
                onPress={() => setDeleteModalVisible(false)}
              >
                <Text style={styles.cancelText}>{t("cancel")}</Text>
              </Pressable>

              <Pressable style={styles.deleteButton} onPress={deleteAll}>
                <Text style={styles.deleteText}>{t("deleteAll")}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
      <Modal
        transparent
        visible={isResetTasksModalVisible}
        animationType="fade"
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>{t("resetTasks")}</Text>
            <Text style={styles.modalMessage}>{t("areYouSureResetTasks")}</Text>

            <View style={styles.modalButtons}>
              <Pressable
                style={styles.cancelButton}
                onPress={() => setResetTasksModalVisible(false)}
              >
                <Text style={styles.cancelText}>{t("cancel")}</Text>
              </Pressable>

              <Pressable style={styles.deleteButton} onPress={resetTasksData}>
                <Text style={styles.deleteText}>{t("reset")}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const createStyles = (theme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.mainBackgroundColor,
    },

    content: {
      padding: 20,
      paddingBottom: 60,
    },

    title: {
      fontSize: 32,
      fontWeight: "700",
      color: "white",
      marginBottom: 20,
      color: theme.colors.primaryTextColor,
    },

    section: {
      marginBottom: 28,
    },

    sectionTitle: {
      color: theme.colors.secondaryTextColor,
      marginBottom: 10,
      fontSize: 13,
      letterSpacing: 1,
    },

    row: {
      backgroundColor: theme.colors.secondaryColor,
      padding: 16,
      borderRadius: 12,
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },

    rowText: {
      color: theme.colors.primaryTextColor,
      fontSize: 16,
    },
    dropdown: {
      overflow: "hidden",
      backgroundColor: theme.colors.secondaryColor,
      borderRadius: 12,
      marginTop: 6,
    },

    dropdownItem: {
      padding: 14,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.thirdColor,
    },

    dropdownText: {
      color: theme.colors.secondaryTextColor,
    },

    modeRow: {
      flexDirection: "row",
      gap: 10,
    },

    modeButton: {
      backgroundColor: theme.colors.secondaryColor,
      paddingVertical: 10,
      paddingHorizontal: 18,
      borderRadius: 10,
    },

    modeSelected: {
      backgroundColor: theme.colors.blueColor,
    },

    modeText: {
      color: theme.colors.secondaryTextColor,
      fontWeight: "500",
    },

    modeTextSelected: {
      color: "white",
    },

    aboutBox: {
      backgroundColor: theme.colors.secondaryColor,
      borderRadius: 12,
      padding: 16,
      gap: 6,
    },

    aboutText: {
      color: theme.colors.primaryTextColor,
    },

    dangerSection: {
      marginTop: 30,
    },

    dangerTitle: {
      color: theme.colors.dangerTitleColor,
      marginBottom: 10,
    },

    resetButton: {
      backgroundColor: theme.colors.dangerBackgroundColor,
      padding: 16,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.colors.dangerColor,
      alignItems: "center",
    },

    resetText: {
      color: theme.colors.dangerColor,
      fontWeight: "600",
    },

    shadowBorder: {
      borderRadius: 12,
      overflow: "hidden",
      borderWidth: 1,
      borderColor: theme.colors.statBoxBorder,
      shadowColor: theme.colors.shadowColor,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.07,
      shadowRadius: 3,
      elevation: 1,
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: "rgba(0,0,0,0.5)",
      justifyContent: "center",
      alignItems: "center",
    },
    modalContainer: {
      backgroundColor: theme.colors.secondaryColor,
      borderRadius: 12,
      padding: 24,
      width: "85%",
    },
    modalTitle: {
      fontSize: 20,
      fontWeight: "700",
      marginBottom: 12,
      color: theme.colors.primaryTextColor,
      textAlign: "left",
    },
    modalMessage: {
      fontSize: 16,
      color: theme.colors.secondaryTextColor,
      marginBottom: 20,
      textAlign: "left",
    },
    modalButtons: {
      flexDirection: "row",
      justifyContent: "flex-end",
      gap: 10,
    },
    cancelButton: {
      paddingVertical: 10,
      paddingHorizontal: 16,
    },
    cancelText: {
      fontWeight: "600",
      color: theme.colors.secondaryTextColor,
    },
    deleteButton: {
      paddingVertical: 10,
      paddingHorizontal: 16,
      backgroundColor: theme.colors.dangerColor,
      borderRadius: 8,
    },
    deleteText: {
      fontWeight: "600",
      color: theme.colors.secondaryColor,
    },
  });
