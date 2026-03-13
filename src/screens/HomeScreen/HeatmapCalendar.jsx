import moment from "moment";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  DeviceEventEmitter,
  Dimensions,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { getItem } from "../../../services/storage";
import { useTheme } from "../../../themes/ThemeContext";

const { width } = Dimensions.get("window");
const CELL_SIZE = 45;
const CELL_MARGIN = 4;

const DEFAULT_COLOR = "transparent";
const TODAY_COLOR = "#1976d2";
const colors = ["#bb0c0c", "#ff8000", "#fcdc26", "#71e62d", "#00a100"];

export default function HeatmapCalendar() {
  const [currentMonth, setCurrentMonth] = useState(moment());
  const [progressData, setProgressData] = useState({});
  const [availableMonths, setAvailableMonths] = useState(new Set());
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const NULL_COLOR = theme.colors.thirdColor;
  const { t } = useTranslation();

  const month = currentMonth.month() + 1;
  const year = currentMonth.year();
  const today = moment().format("YYYY-MM-DD");

  useEffect(() => {
    const subscription = DeviceEventEmitter.addListener("dataDeleted", async () => {
      setProgressData({});
      setCurrentMonth(moment());
      setAvailableMonths(new Set());
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      const data = await getItem("TasksHistory");
      const parsedData = data || {};
      setProgressData(parsedData);

      const monthsSet = new Set(
        Object.keys(parsedData).map((dateStr) =>
          moment(dateStr, "YYYY-MM-DD").format("YYYY-MM")
        )
      );
      setAvailableMonths(monthsSet);
    };
    fetchData();
  }, []);

  const weeks = [];
  let week = [];

  const firstDay = moment(`${year}-${month}-01`).day();
  const daysInMonth = moment(`${year}-${month}`, "YYYY-MM").daysInMonth();
  const prevMonth = moment(`${year}-${month}-01`).subtract(1, "month");
  const daysInPrevMonth = prevMonth.daysInMonth();

  for (let i = 0; i < firstDay; i++) {
    week.push({
      date: moment(prevMonth).date(daysInPrevMonth - firstDay + i + 1),
      isOtherMonth: true,
    });
  }

  for (let day = 1; day <= daysInMonth; day++) {
    week.push({
      date: moment(`${year}-${month}-${day}`, "YYYY-MM-DD"),
      isOtherMonth: false,
    });

    if (week.length === 7) {
      weeks.push(week);
      week = [];
    }
  }

  let nextMonthDay = 1;
  while (week.length > 0 && week.length < 7) {
    week.push({
      date: moment(`${year}-${month}-01`).add(1, "month").date(nextMonthDay++),
      isOtherMonth: true,
    });
  }
  if (week.length) weeks.push(week);

  const getColorFromPercentage = (percentage) => {
    if (percentage === null) return NULL_COLOR;
    if (percentage === undefined) return DEFAULT_COLOR;
    const index = Math.floor((percentage / 100) * colors.length);
    return colors[Math.min(index, colors.length - 1)];
  };

  const weekDays = [
    t("workingWeekdays.Sun"),
    t("workingWeekdays.Mon"),
    t("workingWeekdays.Tue"),
    t("workingWeekdays.Wed"),
    t("workingWeekdays.Thu"),
    t("workingWeekdays.Fri"),
    t("workingWeekdays.Sat"),
  ];

  const prevMonthStr = prevMonth.format("YYYY-MM");
  const nextMonthStr = moment(currentMonth).add(1, "month").format("YYYY-MM");
  const canGoPrev = availableMonths.has(prevMonthStr);
  const canGoNext = availableMonths.has(nextMonthStr);

  const monthName = t(`months.${currentMonth.format("MMMM")}`);

  return (
    <View style={styles.container}>
      <View style={styles.week}>
        {weekDays.map((dayName, idx) => (
          <View key={idx} style={[styles.day, { backgroundColor: "transparent" }]}>
            <Text style={styles.headerText}>{dayName}</Text>
          </View>
        ))}
      </View>

      <View style={styles.calendar}>
        {weeks.map((week, wi) => (
          <View key={wi} style={styles.week}>
            {week.map((day, di) => {
              const dateStr = day.date.format("YYYY-MM-DD");
              const percentage = progressData?.[dateStr];

              let backgroundColor = DEFAULT_COLOR;
              if (!day.isOtherMonth) {
                if (dateStr === today) {
                  backgroundColor = TODAY_COLOR;
                } else if (percentage !== undefined) {
                  backgroundColor = getColorFromPercentage(percentage);
                }
              }

              return (
                <View key={di} style={[styles.day, { backgroundColor }]}>
                  <Text
                    style={[
                      styles.dayText,
                      {
                        color: day.isOtherMonth
                          ? theme.colors.anotherMonthText
                          : theme.colors.primaryTextColor,
                      },
                    ]}
                  >
                    {day.date.date()}
                  </Text>
                </View>
              );
            })}
          </View>
        ))}
      </View>

      <View style={styles.footer}>
        {canGoPrev ? (
          <TouchableOpacity
            onPress={() => setCurrentMonth(moment(currentMonth).subtract(1, "month"))}
          >
            <Text style={styles.arrow}>◀ {t("prev")}</Text>
          </TouchableOpacity>
        ) : (
          <View style={{ width: 60 }} />
        )}

        <Text style={styles.title}>{monthName} {currentMonth.year()}</Text>

        {canGoNext ? (
          <TouchableOpacity
            onPress={() => setCurrentMonth(moment(currentMonth).add(1, "month"))}
          >
            <Text style={styles.arrow}>{t("next")} ▶</Text>
          </TouchableOpacity>
        ) : (
          <View style={{ width: 60 }} />
        )}
      </View>
    </View>
  );
}

const createStyles = (theme) =>
  StyleSheet.create({
    container: {
      backgroundColor: theme.colors.mainBackgroundColor,
      alignItems: "center",
      paddingTop: 10,
    },
    title: {
      fontSize: 22,
      fontWeight: "bold",
      color: theme.colors.primaryTextColor,
    },
    calendar: {
      alignItems: "center",
      minHeight: 200,
    },
    week: {
      flexDirection: "row",
      marginBottom: CELL_MARGIN,
    },
    day: {
      width: CELL_SIZE,
      height: CELL_SIZE / 1.6,
      marginRight: CELL_MARGIN,
      borderRadius: 6,
      justifyContent: "center",
      alignItems: "center",
      overflow: "hidden",
    },
    headerText: {
      fontSize: 15,
      fontWeight: "bold",
      color: theme.colors.primaryTextColor,
    },
    dayText: {
      fontSize: 13,
      fontWeight: "600",
    },
    footer: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      width: width - 32,
    },
    arrow: {
      fontSize: 16,
      color: theme.colors.primaryTextColor,
      fontWeight: "600",
    },
  });