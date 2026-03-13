import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { setItem } from "../../../services/storage";
import { useTheme } from "../../../themes/ThemeContext";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function AddTaskScreen({ tasks = [], setTasks = () => {} }) {
  const [modalVisible, setModalVisible] = useState(false);
  const [title, setTitle] = useState("");
  const [weekdays, setWeekdays] = useState(() => WEEKDAYS.map(() => true));
  const [points, setPoints] = useState(3);
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const { t } = useTranslation();

  const toggleWeekday = (index) => {
    setWeekdays((prev) => {
      const copy = [...prev];
      copy[index] = !copy[index];
      return copy;
    });
  };

  const resetModal = () => {
    setTitle("");
    setPoints(3);
    setWeekdays(WEEKDAYS.map(() => true));
    setModalVisible(false);
  };

  const createTask = async () => {
    const task = {
      id: Date.now().toString(),
      title: title.trim(),
      weekdays: weekdays
        .map((on, i) => (on ? WEEKDAYS[i] : null))
        .filter(Boolean),
      points,
      checked: false,
    };

    const updatedTasks = tasks.length ? [...tasks, task] : [task];
    await setItem("Tasks", updatedTasks);
    setTasks(updatedTasks);
    resetModal();
  };

  return (
    <>
      <View style={styles.container} pointerEvents="box-none">
        <Pressable
          style={styles.inputRow}
          onPress={() => setModalVisible(true)}
        >
          <Text style={styles.placeholder}>{t("addTask")}</Text>
          <Pressable
            style={styles.plusButton}
            onPress={() => setModalVisible(true)}
          >
            <Text style={styles.plusText}>+</Text>
          </Pressable>
        </Pressable>
      </View>

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <Pressable
          style={styles.backdrop}
          onPress={() => setModalVisible(false)}
        />
        <View style={styles.sheet}>
          <View>
            <Text style={styles.sheetTitle}>{t("createTask")}</Text>
            <TextInput
              style={styles.textInput}
              placeholder={t("addTask")}
              placeholderTextColor={theme.colors.primaryTextColor}
              value={title}
              onChangeText={setTitle}
              autoFocus
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t("weekdays")}</Text>
            <View style={styles.weekdaysRow}>
              {WEEKDAYS.map((key, i) => (
                <Pressable
                  key={key}
                  onPress={() => toggleWeekday(i)}
                  style={[
                    styles.dayPill,
                    weekdays[i] ? styles.dayOn : styles.dayOff,
                  ]}
                >
                  <Text
                    style={weekdays[i] ? styles.dayTextOn : styles.dayTextOff}
                  >
                    {t(`workingWeekdays.${key}`)}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t("points")}</Text>
            <View style={styles.pointsRow}>
              {[1, 2, 3, 4, 5].map((n) => (
                <Pressable
                  key={n}
                  onPress={() => setPoints(n)}
                  style={[
                    styles.pointPill,
                    points === n ? styles.pointOn : styles.pointOff,
                  ]}
                >
                  <Text
                    style={
                      points === n ? styles.pointTextOn : styles.pointTextOff
                    }
                  >
                    {n}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          <View style={styles.actionsRow}>
            <Pressable style={styles.cancelButtonNew} onPress={resetModal}>
              <Text style={styles.cancelTextNew}>{t("cancel")}</Text>
            </Pressable>
            <Pressable style={styles.createButtonNew} onPress={createTask}>
              <Text style={styles.createTextNew}>{t("createTask")}</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  );
}

const createStyles = (theme) =>
  StyleSheet.create({
    container: {
      position: "absolute",
      left: 16,
      right: 16,
      bottom: 20,
      zIndex: 50,
      alignItems: "center",
    },
    inputRow: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: theme.colors.secondaryColor,
      borderRadius: 12,
      paddingVertical: 12,
      paddingHorizontal: 14,
      width: "100%",
      shadowColor: theme.colors.shadowColor,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.08,
      shadowRadius: 12,
      elevation: 6,
    },
    placeholder: {
      flex: 1,
      color: theme.colors.secondaryTextColor,
      fontSize: 16,
    },
    plusButton: {
      width: 36,
      height: 36,
      borderRadius: 10,
      backgroundColor: theme.colors.primaryTextColor,
      alignItems: "center",
      justifyContent: "center",
    },
    plusText: {
      color: theme.colors.secondaryColor,
      fontSize: 22,
      lineHeight: Platform.OS === "ios" ? 22 : 20,
    },
    backdrop: {
      flex: 1,
      backgroundColor: "rgba(0,0,0,0.35)",
    },
    sheet: {
      backgroundColor: theme.colors.secondaryColor,
      borderTopLeftRadius: 16,
      borderTopRightRadius: 16,
      padding: 18,
      shadowColor: theme.colors.shadowColor,
      shadowOffset: { width: 0, height: -4 },
      shadowOpacity: 0.08,
      shadowRadius: 10,
      elevation: 12,
    },
    sheetTitle: {
      fontSize: 18,
      fontWeight: "600",
      marginBottom: 8,
      color: theme.colors.primaryTextColor,
    },
    textInput: {
      backgroundColor: theme.colors.thirdColor,
      borderRadius: 12,
      padding: 12,
      fontSize: 16,
      marginBottom: 12,
      color: theme.colors.primaryTextColor,
    },
    section: { marginVertical: 8 },
    sectionTitle: {
      fontSize: 14,
      fontWeight: "500",
      color: theme.colors.primaryTextColor,
      marginBottom: 8,
    },
    weekdaysRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    dayPill: {
      paddingVertical: 8,
      paddingHorizontal: 10,
      borderRadius: 8,
      marginRight: 8,
      marginBottom: 8,
    },
    dayOn: { backgroundColor: theme.colors.blueColor },
    dayOff: { backgroundColor: theme.colors.thirdColor },
    dayTextOn: { color: theme.colors.secondaryColor, fontWeight: "600" },
    dayTextOff: { color: theme.colors.primaryTextColor },
    pointsRow: { flexDirection: "row" },
    pointPill: {
      paddingVertical: 8,
      paddingHorizontal: 12,
      borderRadius: 8,
      marginRight: 8,
    },
    pointOn: { backgroundColor: "#f5b800" },
    pointOff: { backgroundColor: theme.colors.thirdColor },
    pointTextOn: { color: theme.colors.primaryTextColor, fontWeight: "700" },
    pointTextOff: { color: theme.colors.primaryTextColor },
    actionsRow: {
      flexDirection: "row",
      justifyContent: "flex-end",
      marginTop: 16,
    },
    cancelButtonNew: {
      flex: 1,
      backgroundColor: theme.colors.thirdColor,
      paddingVertical: 12,
      borderRadius: 12,
      alignItems: "center",
      marginRight: 12,
    },
    cancelTextNew: {
      color: theme.colors.primaryTextColor,
      fontWeight: "600",
      fontSize: 16,
    },
    createButtonNew: {
      flex: 1,
      backgroundColor: theme.colors.primaryTextColor,
      paddingVertical: 12,
      borderRadius: 12,
      alignItems: "center",
    },
    createTextNew: {
      color: theme.colors.secondaryColor,
      fontWeight: "700",
      fontSize: 16,
    },
  });
