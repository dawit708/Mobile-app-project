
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
import * as Location from "expo-location";
import { useTheme } from "../../context/ThemeContext";

const STORAGE_KEY = "locationPreference";

export default function LocationSettingsScreen() {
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
          const result =
            await Location.getForegroundPermissionsAsync();

          setPermission(
            result.granted ? "Granted" : "Not granted"
          );
        } else {
          setPermission("Browser permission");
        }
      } catch (error) {
        console.error("Location settings error:", error);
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
        let result =
          await Location.getForegroundPermissionsAsync();

        if (!result.granted) {
          result =
            await Location.requestForegroundPermissionsAsync();
        }

        setPermission(
          result.granted ? "Granted" : "Not granted"
        );

        if (!result.granted) {
          Alert.alert(
            "Location Permission Required",
            "Please allow location access in your device settings to use location features."
          );
          return;
        }
      }

      await AsyncStorage.setItem(STORAGE_KEY, String(value));
      setEnabled(value);
    } catch (error) {
      console.error("Unable to update location preference:", error);
      Alert.alert("Error", "Unable to update location settings.");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Location Settings</Text>

        <Text style={styles.subtitle}>
          Manage location access for campus maps and location-based services.
        </Text>

        <View style={styles.card}>
          <View style={styles.row}>
            <View style={styles.iconBox}>
              <Text style={styles.icon}>📍</Text>
            </View>

            <View style={styles.info}>
              <Text style={styles.itemTitle}>Use Location</Text>
              <Text style={styles.description}>
                Allow the application to use your location while you
                use location-based features.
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
          <Text style={styles.noteTitle}>Your Privacy</Text>
          <Text style={styles.description}>
            Location access is intended for features such as campus
            maps and directions. This screen does not enable background
            location tracking.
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
