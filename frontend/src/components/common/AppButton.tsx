
import React from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  ViewStyle,
} from "react-native";

import { COLORS } from "../../theme/colors";
import { BORDER_RADIUS, SPACING } from "../../theme/spacing";

type ButtonVariant = "primary" | "secondary" | "outline" | "danger";

interface AppButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
}

const AppButton: React.FC<AppButtonProps> = ({
  title,
  onPress,
  variant = "primary",
  disabled = false,
  loading = false,
  style,
}) => {
  const backgroundColor =
    variant === "primary"
      ? COLORS.primary
      : variant === "secondary"
      ? COLORS.secondary
      : variant === "danger"
      ? COLORS.error
      : COLORS.white;

  const textColor =
    variant === "outline" ? COLORS.primary : COLORS.white;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor,
          borderWidth: variant === "outline" ? 1 : 0,
          borderColor: COLORS.primary,
          opacity: pressed || disabled ? 0.7 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <Text style={[styles.buttonText, { color: textColor }]}>
          {title}
        </Text>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    minHeight: 50,
    borderRadius: BORDER_RADIUS.md,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SPACING.lg,
  },

  buttonText: {
    fontSize: 16,
    fontWeight: "600",
  },
});

export default AppButton;
