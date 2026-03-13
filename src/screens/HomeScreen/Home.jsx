import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  DeviceEventEmitter,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { getItem, upsertField } from "../../../services/storage";
import { useTheme } from "../../../themes/ThemeContext";
import AddTaskScreen from "./AddTaskScreen";
import HeatmapCalendar from "./HeatmapCalendar";
import TasksList from "./TaskList";

export default function Home() {
  const [tasks, setTasks] = useState([]);
  const [progress, setProgress] = useState(0);
  const [perfectStreak, setPerfectStreak] = useState(0);
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const { t, i18n } = useTranslation();
  
  const calculateCompletion = () => {
    if (!tasks || tasks.length === 0) return 0;

    const weekdayStrings = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const todayStr = weekdayStrings[new Date().getDay()];

    const todaysTasks = tasks.filter(
      (task) => !task.weekdays || task.weekdays.includes(todayStr),
    );

    if (todaysTasks.length === 0) return 0;

    let totalPoints = 0;
    let completedPoints = 0;

    todaysTasks.forEach((task) => {
      totalPoints += task.points;
      if (task.checked) completedPoints += task.points;
    });

    return Math.round((completedPoints / totalPoints) * 100 * 10) / 10;
  };

  const formatDate = (date = new Date()) => {
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const dd = String(date.getDate()).padStart(2, "0");

    return `${yyyy}-${mm}-${dd}`;
  };

  const getDatesBetween = (startDate, endDate) => {
    const dates = [];
    const current = new Date(startDate);
    while (current <= endDate) {
      dates.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }
    return dates;
  };

  const backfillTasksHistory = async (tasks) => {
    const today = new Date();
    const formattedToday = formatDate(today);

    const tasksHistory = (await getItem("TasksHistory")) || {};

    const existingDates = Object.keys(tasksHistory).sort(); 
    const lastDateStr = existingDates.length
      ? existingDates.slice(-1)[0]
      : null;

    let startDate;
    if (lastDateStr) {
      const lastDate = new Date(lastDateStr);
      lastDate.setDate(lastDate.getDate() + 1);
      startDate = lastDate;
    } else {
      startDate = today;
    }
    const allDates = getDatesBetween(startDate, today);

    for (const dateObj of allDates) {
      const dayOfWeek = dateObj.getDay();
      const formattedDate = formatDate(dateObj);

      const weekdayStrings = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      const dayStr = weekdayStrings[dayOfWeek];

      const tasksForDay = tasks.filter(
        (task) => !task.weekdays || task.weekdays.includes(dayStr),
      );

      let percentage = null;
      if (tasksForDay.length > 0) {
        percentage = 0;
      }

      await upsertField("TasksHistory", formattedDate, percentage);
    }
  };

  const getPerfectDayStreak = async () => {
    try {
      const history = (await getItem("TasksHistory")) || {};
      const todayStr = formatDate(new Date());
      const dates = Object.keys(history)
        .filter((dateStr) => dateStr !== todayStr)
        .sort((a, b) => new Date(b) - new Date(a));

      let streak = 0;

      for (let dateStr of dates) {
        const value = history[dateStr];

        if (value === 100) {
          streak++;
        } else if (value === null) {
          continue;
        } else {
          break;
        }
      }

      return streak;
    } catch (e) {
      console.error("Failed to calculate perfect day streak", e);
      return 0;
    }
  };

  const updateHistory = async () => {
    await backfillTasksHistory(tasks);
    const formattedDate = formatDate();
    const percentage = calculateCompletion();
    upsertField("TasksHistory", formattedDate, percentage);
    setProgress(percentage);
    setPerfectStreak(await getPerfectDayStreak());
    console.log("Tasks:", await getItem("Tasks"));
    console.log("Tasks History:", await getItem("TasksHistory"));
  };

  useEffect(() => {
    updateHistory();
  }, [tasks]);

  useEffect(() => {
    const subscription = DeviceEventEmitter.addListener(
      "dataDeleted",
      async () => {
        setTasks([]);
        setProgress(0);
        setPerfectStreak(0);
      },
    );
    return () => subscription.remove();
  }, []);

  return (
    <>
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: 80 }}
      >
        <HeatmapCalendar />
        <View style={styles.statsBox}>
          <View style={styles.leftStatBox}>
            <Text
              style={{
                fontSize: 18,
                fontWeight: "bold",
                color: theme.colors.primaryTextColor,
              }}
            >
              {t("todayProgress")}
            </Text>
            <Text
              style={{
                fontSize: 24,
                fontWeight: "bold",
                color: theme.colors.primaryTextColor,
                marginTop: 4,
              }}
            >
              {progress ? progress : 0}%
            </Text>
          </View>

          <View style={styles.rightStatBox}>
            <Text
              style={{
                fontSize: 18,
                fontWeight: "bold",
                color: theme.colors.primaryTextColor,
              }}
            >
              {t("perfectStreak")}
            </Text>
            <Text
              style={{
                fontSize: 24,
                fontWeight: "bold",
                color: theme.colors.primaryTextColor,
                marginTop: 4,
              }}
            >
              {perfectStreak}
            </Text>
          </View>
        </View>
        <TasksList tasks={tasks} setTasks={setTasks} />
      </ScrollView>
      <AddTaskScreen tasks={tasks} setTasks={setTasks} />
    </>
  );
}

const createStyles = (theme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      paddingRight: 16,
      paddingLeft: 16,
      backgroundColor: theme.colors.mainBackgroundColor,
    },
    statsBox: {
      flexDirection: "row",
      marginTop: 3,
      borderRadius: 12,
      overflow: "hidden",
      borderWidth: 1,
      borderColor: theme.colors.statBoxBorder,
      backgroundColor: theme.colors.secondaryColor,
      shadowColor: theme.colors.shadowColor,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 2,
    },
    leftStatBox: {
      flex: 1,
      paddingVertical: 20,
      alignItems: "center",
      justifyContent: "center",
      borderRightWidth: 1,
      borderRightColor: theme.colors.thirdColor,
    },
    rightStatBox: {
      flex: 1,
      paddingVertical: 20,
      alignItems: "center",
      justifyContent: "center",
    },
  });
