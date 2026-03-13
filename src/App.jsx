import { GestureHandlerRootView } from "react-native-gesture-handler";
import "../services/i18n";
import { ThemeProvider } from "../themes/ThemeContext";
import StackNavigator from "./navigation/StackNavigator";
import { NavigationContainer } from "@react-navigation/native";

const linking = {
  prefixes: ['dailystreak://'],
  config: {
    screens: {
      Splash: '', 
      Main: {
        
        screens: {
          Home: 'home',       
          Settings: 'settings', 
        },
      },
    },
  },
};

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider>
        <NavigationContainer linking={linking} fallback={<></>}>
          <StackNavigator />
        </NavigationContainer>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}