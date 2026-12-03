
import React, { useEffect, useState } from "react";
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Switch,
  ActivityIndicator,
  Alert,
  Platform,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import { useTheme } from "../../context/ThemeContext";

const STORAGE_KEY = "notificationPreference";

export default function NotificationSettingsScreen() {
  const { colors } = useTheme();
  const styles = createStyles(colors);

  const [enabled, setEnabled] = useState(false);
  const [permission, setPermission] = useState("Checking...");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);
        setEnabled(saved === "true");

        if (Platform.OS !== "web") {
          const result = await Notifications.getPermissionsAsync();
          setPermission(
            result.granted ? "Granted" : "Not granted"
          );
        } else {
          setPermission("Managed by browser");
        }
      } catch (error) {
        console.error("Notification settings error:", error);
        setPermission("Unable to check");
      } finally {
        setLoading(false);
      }
    };

    void loadSettings();
  }, []);

  const handleToggle = async (value: boolean) => {
    try {
      if (value && Platform.OS !== "web") {
        let result = await Notifications.getPermissionsAsync();

        if (!result.granted) {
          result = await Notifications.requestPermissionsAsync();
        }

        setPermission(
          result.granted ? "Granted" : "Not granted"
        );

        if (!result.granted) {
          Alert.alert(
            "Permission Required",
            "Please allow notifications in your device settings to receive notifications."
          );
          return;
        }
      }

      await AsyncStorage.setItem(STORAGE_KEY, String(value));
      setEnabled(value);
    } catch (error) {
      console.error("Unable to update notification preference:", error);
      Alert.alert("Error", "Unable to update notification settings.");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Notification Settings</Text>
        <Text style={styles.subtitle}>
          Manage how the campus application handles notifications.
        </Text>

        <View style={styles.card}>
          <View style={styles.row}>
            <View style={styles.iconBox}>
              <Text style={styles.icon}>🔔</Text>
            </View>

            <View style={styles.info}>
              <Text style={styles.itemTitle}>Notifications</Text>
              <Text style={styles.description}>
                Enable or disable your notification preference.
              </Text>
            </View>

            {loading ? (
              <ActivityIndicator color={colors.primary} />
            ) : (
              <Switch
                value={enabled}
                onValueChange={handleToggle}
                trackColor={{
                  false: colors.border,
                  true: colors.primary,
                }}
              />
            )}
          </View>

          <View style={styles.separator} />

          <View style={styles.statusRow}>
            <Text style={styles.itemTitle}>Device Permission</Text>
            <Text style={styles.status}>{permission}</Text>
          </View>
        </View>

        <View style={styles.noteCard}>
          <Text style={styles.noteTitle}>Important</Text>
          <Text style={styles.description}>
            This setting controls your local notification preference.
            Receiving actual campus push notifications also requires
            backend notification delivery and device registration.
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
      padding: 16,
    },
    row: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
    },
    iconBox: {
      width: 42,
      height: 42,
      borderRadius: 12,
      backgroundColor: colors.iconBackground,
      alignItems: "center",
      justifyContent: "center",
    },
    icon: {
      fontSize: 21,
    },
    info: {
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
      marginVertical: 16,
    },
    statusRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      gap: 10,
    },
    status: {
      color: colors.primary,
      fontSize: 13,
      fontWeight: "600",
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
