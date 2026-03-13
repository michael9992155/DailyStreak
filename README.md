# Daily Streak

**Daily Streak** is a mobile app built with **React Native** and **Expo** to help users track daily habits and tasks. It supports multiple languages, dark/light mode, and push notifications to remind users of their tasks.

---

## Features

- Create and track daily tasks with point values
- Customize task repetition per weekday
- Swipe-to-delete and check/uncheck tasks
- Multi-language support: English, Hebrew, French, German, Russian, Spanish
- Light, dark, or device-based theme modes
- Push notifications for pending tasks
- Splash screen with app logo
- Deep linking support (`dailystreak://home`, `dailystreak://settings`)
- Reset tasks or delete all app data in the “Danger Zone”
- Heatmap-style calendar showing task completion history
- Perfect streak counter to encourage consistency

---

## Tech Stack

- **React Native** – Cross-platform mobile development
- **Expo** – Simplified native integrations
- **React Navigation** – Stack & Tab navigation
- **i18next & react-i18next** – Localization
- **AsyncStorage** – Persistent local storage
- **Expo Notifications** – Push notifications
- **React Native Reanimated & Gesture Handler** – Animations and swipeable task list
- **Moment.js** – Date handling for calendar and streaks

---

### Download the Latest Android APK
Download the latest **Daily Streak APK** from Dropbox:

[Download APK](https://www.dropbox.com/scl/fi/5z77ushymaw3zcemhu58h/DailyStreak_v1.0.0.apk?rlkey=aaxdr6oc6jaxerd7842xwzgcd&st=bptjht6g&dl=0)

> **Note:** This APK can only be installed on **Android devices**.  

---

## Localization

- Managed with **i18next** and **react-i18next**
- Default language: English (en)
- Supported languages: English (en), Hebrew (he), French (fr), German (de), Russian (ru), Spanish (es)
- Users can select a language in the Settings screen; changes apply dynamically
- Weekdays and month names automatically translate based on selected language

---

## Notifications

- Daily reminders at **7:00 PM** if tasks are incomplete
- Notifications can be enabled/disabled in Settings
- Works on **both Android and iOS** with proper notification channels
- Cancelling notifications prevents rescheduling automatically

---

## Key Components

### Home Screen

- **TasksList**: Displays today's tasks, allows check/uncheck and swipe-to-delete
- **AddTaskScreen**: Modal for creating tasks with points and weekdays selection
- **HeatmapCalendar**: Shows a calendar heatmap of task completion percentages
- **StatsBox**: Shows today's progress (%) and perfect streak

### Settings Screen

- Toggle **theme mode**: Light, Dark, or Device default
- Choose **language** dynamically
- Enable/disable **notifications**
- Reset tasks or delete all data (Danger Zone)

---

## Data Persistence

- **Tasks** stored in AsyncStorage
- **Task history** stored per date for the heatmap and streak calculations
- **Language & theme preferences** also persisted
- Data is backfilled for missing dates automatically

---

## Deep Linking

- Supports `dailystreak://` scheme
- Example links:
  - `dailystreak://home` → Home screen
  - `dailystreak://settings` → Settings screen

---

## Notes

- The **app uses local storage only**; no external databases
- Dark/light mode and translations are applied immediately
- Swipe gestures and animations are powered by **react-native-gesture-handler** and **react-native-reanimated**

---

## Contributing

- Contributions should focus on feature enhancements, bug fixes, or new language support
- All code is structured modularly in screens, navigation, services, and themes

---

## GitHub

GitHub: https://github.com/michael9992155/DailyStreak