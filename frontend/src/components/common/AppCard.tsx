
import React, { ReactNode } from "react";
import {
  StyleSheet,
  View,
  ViewStyle,
} from "react-native";

import { COLORS } from "../../theme/colors";
import { BORDER_RADIUS, SPACING } from "../../theme/spacing";

interface AppCardProps {
  children: ReactNode;
  style?: ViewStyle;
}

const AppCard: React.FC<AppCardProps> = ({
  children,
  style,
}) => {
  return (
    <View style={[styles.card, style]}>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
});

export default AppCard;
