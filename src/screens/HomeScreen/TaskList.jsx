import { MaterialCommunityIcons, MaterialIcons } from "@expo/vector-icons";
import { useRef } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Swipeable } from "react-native-gesture-handler";
import Animated, { FadeIn, FadeOut, Layout } from "react-native-reanimated";
import { getItem, removeTaskById, setItem } from "../../../services/storage";
import { useTheme } from "../../../themes/ThemeContext";

export default function TasksList({ tasks = [], setTasks = () => {} }) {
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const swipeableRefs = useRef({});
  const weekdayStrings = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const todayStr = weekdayStrings[new Date().getDay()]; 

  const tasksForToday = tasks.filter(
    (task) => !task.weekdays || task.weekdays.includes(todayStr),
  );

  const toggleCheckbox = async (index) => {
    const taskIndex = tasks.findIndex((t) => t.id === tasksForToday[index].id);
    if (taskIndex === -1) return;

    try {
      const updatedTasks = [...tasks];
      updatedTasks[taskIndex].checked = !updatedTasks[taskIndex].checked;

      updatedTasks.sort((a, b) => {
        if (a.checked === b.checked) return 0;
        return a.checked ? 1 : -1;
      });

      setTasks(updatedTasks);
      await setItem("Tasks", updatedTasks);
    } catch (e) {
      console.error("Failed to toggle checkbox", e);
    }
  };

  const deleteTask = async (id) => {
    try {
      await removeTaskById(id);
      const updatedTasks = (await getItem("Tasks")) || [];
      setTasks(updatedTasks);
    } catch (e) {
      console.error(`Failed to delete task with id "${id}"`, e);
    }
  };

  const renderRightActions = (progress, dragX, taskId) => (
    <Pressable onPress={() => deleteTask(taskId)} style={styles.deleteButton}>
      <MaterialIcons name="delete" size={28} color="#fff" />
    </Pressable>
  );

  const handleLongPress = (taskId) => {
    if (swipeableRefs.current[taskId]) {
      swipeableRefs.current[taskId].openRight();
    }
  };

  return (
    <Animated.View style={styles.container}>
      {tasksForToday.map((task, index) => (
        <Animated.View
          key={task.id}
          layout={Layout.duration(250)}
          entering={FadeIn}
          exiting={FadeOut}
        >
          <Swipeable
            ref={(ref) => (swipeableRefs.current[task.id] = ref)}
            renderRightActions={(progress, dragX) =>
              renderRightActions(progress, dragX, task.id)
            }
          >
            <Pressable
              onPress={() => toggleCheckbox(index)}
              onLongPress={() => handleLongPress(task.id)}
              style={[
                styles.taskRow,
                {
                  borderBottomWidth: index !== tasksForToday.length - 1 ? 1 : 0,
                },
              ]}
            >
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <View
                  style={[
                    styles.checkbox,
                    {
                      borderColor: task.checked
                        ? theme.colors.primaryTextColor
                        : theme.colors.secondaryTextColor,
                      backgroundColor: task.checked
                        ? theme.colors.primaryTextColor
                        : theme.colors.secondaryColor,
                    },
                  ]}
                >
                  {task.checked && (
                    <Text
                      style={{
                        color: theme.colors.secondaryColor,
                        fontWeight: "bold",
                      }}
                    >
                      ✓
                    </Text>
                  )}
                </View>

                <Text
                  style={{
                    fontSize: 16,
                    color: task.checked
                      ? theme.colors.secondaryTextColor
                      : theme.colors.primaryTextColor,
                    textDecorationLine: task.checked ? "line-through" : "none",
                  }}
                >
                  {task.title}
                </Text>
              </View>

              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "bold",
                  color: theme.colors.primaryTextColor,
                }}
              >
                {task.points}{" "}
                <MaterialCommunityIcons name="fire" size={24} color="orange" />
              </Text>
            </Pressable>
          </Swipeable>
        </Animated.View>
      ))}
    </Animated.View>
  );
}

const createStyles = (theme) =>
  StyleSheet.create({
    container: {
      padding: 16,
      backgroundColor: theme.colors.mainBackgroundColor,
      marginTop: 5,
    },
    taskRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingVertical: 12,
      paddingHorizontal: 10,
      borderBottomColor: theme.colors.thirdColor,
      backgroundColor: theme.colors.mainBackgroundColor,
    },
    checkbox: {
      width: 24,
      height: 24,
      borderRadius: 4,
      borderWidth: 2,
      marginRight: 12,
      justifyContent: "center",
      alignItems: "center",
    },
    deleteButton: {
      backgroundColor: "#f44336",
      justifyContent: "center",
      alignItems: "center",
      width: 70,
      height: "100%",
      borderRadius: 8,
      marginVertical: 4,
    },
  });
