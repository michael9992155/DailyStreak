import * as Notifications from "expo-notifications";
import { getItem } from "./storage";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});


function getTodayWeekday() {
  const todayIndex = new Date().getDay(); 
  return WEEKDAYS[todayIndex];
}

async function getTasksForToday() {
  const tasksJSON = await getItem("Tasks");
  const tasks = tasksJSON ? JSON.parse(tasksJSON) : [];

  const today = getTodayWeekday();

  return tasks.filter(
    (task) => task.weekdays.includes(today) && task.checked === false,
  );
}

export async function scheduleDailyTaskReminder() {
  const enabled = await getItem("NotificationsEnabled");
  if (enabled === false) return; 
  const tasksToday = await getTasksForToday();

  if (tasksToday.length === 0) {
    await cancelAllNotifications();
    return;
  }

  await cancelAllNotifications();

  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Reminder",
      body: "You still have tasks for today!",
      sound: true,
    },
    trigger: {
      hour: 19,
      minute: 0,
      repeats: true, 
    },
  });
}

export async function cancelAllNotifications() {
  await Notifications.cancelAllScheduledNotificationsAsync();
}

export async function initializeNotifications() {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "Default",
      importance: Notifications.AndroidImportance.MAX,
      sound: true,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#FF231F7C",
    });
  }

  const { status } = await Notifications.requestPermissionsAsync();
  if (status !== "granted") {
    console.log("Notification permissions not granted");
  }
}
