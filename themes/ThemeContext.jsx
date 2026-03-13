import { createContext, useContext, useState } from "react";
import { useColorScheme } from "react-native";

const ThemeContext = createContext();

const lightTheme = {
  colors: {
    mainBackgroundColor: "#f9f9f9",
    secondaryColor: "#fff",
    primaryTextColor: "#333",
    secondaryTextColor: "#666",
    shadowColor: "#000",
    thirdColor: "#eee",
    anotherMonthText: "#bbb",
    statBoxBorder: "#ddd",
    blueColor: "#3a7afe",
    dangerTitleColor: "#d32f2f",
    dangerBackgroundColor: "#ffd9d9",
    dangerColor: "#d32f2f",
  },
};

const darkTheme = {
  colors: {
    mainBackgroundColor: "#0f0f10",
    secondaryColor: "#1a1a1d",
    primaryTextColor: "#f0f0f0",
    secondaryTextColor: "#aaa",
    shadowColor: "#000",
    thirdColor: "#2a2a2f",
    anotherMonthText: "#555",
    statBoxBorder: "#333",
    blueColor: "#2E4EB8",
    dangerTitleColor: "#ff6b6b",
    dangerBackgroundColor: "#2a1414",
    dangerColor: "#ff4d4d",
  },
};

export const ThemeProvider = ({ children }) => {
  const deviceTheme = useColorScheme();
  const [themeMode, setThemeMode] = useState("light");

  const activeTheme = themeMode === "system" ? deviceTheme : themeMode;

  const theme = activeTheme === "dark" ? darkTheme : lightTheme;

  return (
    <ThemeContext.Provider
      value={{
        theme,
        themeMode,
        setThemeMode,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
