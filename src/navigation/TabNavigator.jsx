import { Ionicons } from "@expo/vector-icons"; 
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useTheme } from "../../themes/ThemeContext";
import Home from "../screens/HomeScreen/Home";
import Settings from "../screens/Settings";

const Tab = createBottomTabNavigator();

export default function TabNavigator() {
  const { theme } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle: {
          height: 80,
          backgroundColor: theme.colors.secondaryColor,
        },
        headerTitle: "Daily Streak",
        headerTitleStyle: {
          fontSize: 18,
          color: theme.colors.primaryTextColor,
        },
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          if (route.name === "Home") {
            iconName = focused ? "home" : "home-outline";
          } else if (route.name === "Settings") {
            iconName = focused ? "settings" : "settings-outline";
          }
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: theme.colors.primaryTextColor,
        tabBarInactiveTintColor: "gray",
        tabBarStyle: {
          backgroundColor: theme.colors.secondaryColor,
          borderTopColor: theme.colors.secondaryColor,
          paddingBottom: 5, 
        },
      })}
    >
      <Tab.Screen name="Home" component={Home} />
      <Tab.Screen name="Settings" component={Settings} />
    </Tab.Navigator>
  );
}