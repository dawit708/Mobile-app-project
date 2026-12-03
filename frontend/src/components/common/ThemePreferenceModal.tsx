
import React from "react";
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import {
  ThemePreference,
  useTheme,
} from "../../context/ThemeContext";

interface ThemePreferenceModalProps {
  visible: boolean;
  onClose: () => void;
}

const themeOptions: {
  value: ThemePreference;
  title: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  {
    value: "light",
    title: "Light",
    description: "Always use the light appearance",
    icon: "sunny-outline",
  },
  {
    value: "dark",
    title: "Dark",
    description: "Always use the dark appearance",
    icon: "moon-outline",
  },
  {
    value: "system",
    title: "System",
    description: "Follow your device appearance",
    icon: "phone-portrait-outline",
  },
];

export default function ThemePreferenceModal({
  visible,
  onClose,
}: ThemePreferenceModalProps) {
  const {
    themePreference,
    setThemePreference,
    colors,
  } = useTheme();

  const handleSelectTheme = async (value: ThemePreference) => {
    try {
      await setThemePreference(value);
      onClose();
    } catch (error) {
      console.error("Unable to update theme preference:", error);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View
          style={[
            styles.modalContainer,
            { backgroundColor: colors.card },
          ]}
        >
          <View style={styles.header}>
            <View style={styles.titleContainer}>
              <Text style={[styles.title, { color: colors.text }]}>
                Theme Preference
              </Text>
              <Text
                style={[
                  styles.subtitle,
                  { color: colors.secondaryText },
                ]}
              >
                Choose your app appearance
              </Text>
            </View>

            <Pressable
              onPress={onClose}
              style={styles.closeButton}
              accessibilityRole="button"
              accessibilityLabel="Close theme preferences"
            >
              <Ionicons
                name="close"
                size={24}
                color={colors.secondaryText}
              />
            </Pressable>
          </View>

          <View style={styles.optionsContainer}>
            {themeOptions.map((option) => {
              const selected = themePreference === option.value;

              return (
                <Pressable
                  key={option.value}
                  onPress={() => handleSelectTheme(option.value)}
                  style={[
                    styles.option,
                    {
                      backgroundColor: selected
                        ? colors.iconBackground
                        : colors.card,
                      borderColor: selected
                        ? colors.primary
                        : colors.border,
                    },
                  ]}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selected }}
                >
                  <View
                    style={[
                      styles.iconContainer,
                      { backgroundColor: colors.iconBackground },
                    ]}
                  >
                    <Ionicons
                      name={option.icon}
                      size={23}
                      color={colors.primary}
                    />
                  </View>

                  <View style={styles.optionText}>
                    <Text
                      style={[
                        styles.optionTitle,
                        { color: colors.text },
                      ]}
                    >
                      {option.title}
                    </Text>

                    <Text
                      style={[
                        styles.optionDescription,
                        { color: colors.secondaryText },
                      ]}
                    >
                      {option.description}
                    </Text>
                  </View>

                  <Ionicons
                    name={
                      selected
                        ? "checkmark-circle"
                        : "ellipse-outline"
                    }
                    size={23}
                    color={
                      selected
                        ? colors.primary
                        : colors.secondaryText
                    }
                  />
                </Pressable>
              );
            })}
          </View>

          <Pressable
            onPress={onClose}
            style={[
              styles.doneButton,
              { backgroundColor: colors.primary },
            ]}
          >
            <Text style={styles.doneButtonText}>Done</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContainer: {
    width: "100%",
    maxWidth: 430,
    borderRadius: 20,
    padding: 20,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 22,
  },
  titleContainer: {
    flex: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
  },
  subtitle: {
    fontSize: 13,
    marginTop: 5,
  },
  closeButton: {
    padding: 4,
  },
  optionsContainer: {
    gap: 12,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 13,
    padding: 12,
    gap: 12,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  optionText: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 15,
    fontWeight: "700",
  },
  optionDescription: {
    fontSize: 12,
    marginTop: 4,
  },
  doneButton: {
    marginTop: 22,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  doneButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
});
