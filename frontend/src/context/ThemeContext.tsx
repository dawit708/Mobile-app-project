
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";

import AsyncStorage from "@react-native-async-storage/async-storage";
import { useColorScheme } from "react-native";

export type ThemePreference = "light" | "dark" | "system";
export type AppTheme = "light" | "dark";

interface ThemeColors {
  background: string;
  card: string;
  text: string;
  secondaryText: string;
  primary: string;
  border: string;
  input: string;
  iconBackground: string;
  danger: string;
  success: string;
}

const lightColors: ThemeColors = {
  background: "#F4F7FC",
  card: "#FFFFFF",
  text: "#1E2D46",
  secondaryText: "#737D8C",
  primary: "#244A78",
  border: "#E5EAF1",
  input: "#F8FAFD",
  iconBackground: "#EEF3FF",
  danger: "#DC3545",
  success: "#198754",
};

const darkColors: ThemeColors = {
  background: "#121826",
  card: "#1E293B",
  text: "#F1F5F9",
  secondaryText: "#AAB5C5",
  primary: "#7DA8E8",
  border: "#334155",
  input: "#263449",
  iconBackground: "#293B56",
  danger: "#F87171",
  success: "#4ADE80",
};

interface ThemeContextType {
  themePreference: ThemePreference;
  theme: AppTheme;
  colors: ThemeColors;
  setThemePreference: (value: ThemePreference) => Promise<void>;
  loading: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(
  undefined
);

interface ThemeProviderProps {
  children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const systemTheme = useColorScheme();

  const [themePreference, setThemePreferenceState] =
    useState<ThemePreference>("light");

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadTheme = async () => {
      try {
        const savedTheme = await AsyncStorage.getItem("appTheme");

        if (
          savedTheme === "light" ||
          savedTheme === "dark" ||
          savedTheme === "system"
        ) {
          setThemePreferenceState(savedTheme);
        }
      } catch (error) {
        console.error("Failed to load theme preference:", error);
      } finally {
        setLoading(false);
      }
    };

    loadTheme();
  }, []);

  const setThemePreference = async (value: ThemePreference) => {
    try {
      await AsyncStorage.setItem("appTheme", value);
      setThemePreferenceState(value);
    } catch (error) {
      console.error("Failed to save theme preference:", error);
      throw error;
    }
  };

  const theme: AppTheme =
    themePreference === "system"
      ? systemTheme === "dark"
        ? "dark"
        : "light"
      : themePreference;

  const colors = theme === "dark" ? darkColors : lightColors;

  return (
    <ThemeContext.Provider
      value={{
        themePreference,
        theme,
        colors,
        setThemePreference,
        loading,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error("useTheme must be used inside ThemeProvider");
  }

  return context;
}
