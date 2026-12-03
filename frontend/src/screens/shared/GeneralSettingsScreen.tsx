
import React, { useEffect, useState } from "react";
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Switch,
  ActivityIndicator,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useTheme } from "../../context/ThemeContext";

const STORAGE_KEY = "generalAppPreferences";

interface Preferences {
  autoRefresh: boolean;
  confirmActions: boolean;
  showTips: boolean;
}

const defaultPreferences: Preferences = {
  autoRefresh: true,
  confirmActions: true,
  showTips: true,
};

export default function GeneralSettingsScreen() {
  const { colors } = useTheme();
  const styles = createStyles(colors);

  const [preferences, setPreferences] =
    useState<Preferences>(defaultPreferences);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadPreferences = async () => {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);

        if (saved) {
          setPreferences({
            ...defaultPreferences,
            ...JSON.parse(saved),
          });
        }
      } catch (error) {
        console.error("Unable to load general preferences:", error);
      } finally {
        setLoading(false);
      }
    };

    void loadPreferences();
  }, []);

  const updatePreference = async (
    key: keyof Preferences,
    value: boolean
  ) => {
    const updated = {
      ...preferences,
      [key]: value,
    };

    setPreferences(updated);

    try {
      await AsyncStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(updated)
      );
    } catch (error) {
      console.error("Unable to save general preferences:", error);
      setPreferences(preferences);
    }
  };

  const renderPreference = (
    title: string,
    description: string,
    value: boolean,
    key: keyof Preferences
  ) => (
    <View style={styles.preferenceRow}>
      <View style={styles.preferenceInfo}>
        <Text style={styles.itemTitle}>{title}</Text>
        <Text style={styles.description}>{description}</Text>
      </View>

      <Switch
        value={value}
        onValueChange={(newValue) =>
          void updatePreference(key, newValue)
        }
        trackColor={{
          false: colors.border,
          true: colors.primary,
        }}
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>General Settings</Text>

        <Text style={styles.subtitle}>
          Customize your application experience.
        </Text>

        {loading ? (
          <ActivityIndicator
            size="large"
            color={colors.primary}
          />
        ) : (
          <View style={styles.card}>
            {renderPreference(
              "Automatic Refresh",
              "Allow supported screens to refresh their information automatically.",
              preferences.autoRefresh,
              "autoRefresh"
            )}

            <View style={styles.separator} />

            {renderPreference(
              "Confirm Important Actions",
              "Show confirmation before important actions.",
              preferences.confirmActions,
              "confirmActions"
            )}

            <View style={styles.separator} />

            {renderPreference(
              "Helpful Tips",
              "Show helpful guidance in supported application screens.",
              preferences.showTips,
              "showTips"
            )}
          </View>
        )}

        <View style={styles.noteCard}>
          <Text style={styles.noteTitle}>Saved Preferences</Text>
          <Text style={styles.description}>
            Your general preferences are saved on this device using
            local storage.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (colors: ReturnType<typeof useTheme>["colors"]) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    content: {
      padding: 20,
    },
    title: {
      fontSize: 24,
      fontWeight: "800",
      color: colors.text,
    },
    subtitle: {
      color: colors.secondaryText,
      fontSize: 14,
      marginTop: 7,
      marginBottom: 22,
    },
    card: {
      backgroundColor: colors.card,
      borderRadius: 15,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: 16,
    },
    preferenceRow: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 18,
      gap: 12,
    },
    preferenceInfo: {
      flex: 1,
    },
    itemTitle: {
      fontSize: 15,
      fontWeight: "700",
      color: colors.text,
    },
    description: {
      color: colors.secondaryText,
      fontSize: 12,
      lineHeight: 19,
      marginTop: 5,
    },
    separator: {
      height: 1,
      backgroundColor: colors.border,
    },
    noteCard: {
      backgroundColor: colors.iconBackground,
      padding: 16,
      borderRadius: 12,
      marginTop: 18,
    },
    noteTitle: {
      fontSize: 14,
      fontWeight: "700",
      color: colors.text,
    },
  });
