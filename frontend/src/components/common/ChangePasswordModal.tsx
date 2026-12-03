
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { COLORS } from "../../theme/colors";
import userApi from "../../api/userApi";

interface ChangePasswordModalProps {
  visible: boolean;
  accessToken: string | null;
  onClose: () => void;
}

const ChangePasswordModal: React.FC<ChangePasswordModalProps> = ({
  visible,
  accessToken,
  onClose,
}) => {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [isLoading, setIsLoading] = useState(false);

  const showMessage = (title: string, message: string) => {
    if (Platform.OS === "web") {
      window.alert(`${title}\n\n${message}`);
    } else {
      Alert.alert(title, message);
    }
  };

  const resetForm = () => {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setShowCurrent(false);
    setShowNew(false);
    setShowConfirm(false);
  };

  const handleClose = () => {
    if (isLoading) return;
    resetForm();
    onClose();
  };

  const handleChangePassword = async () => {
    if (isLoading) return;

    if (!accessToken) {
      showMessage(
        "Authentication Required",
        "Please log in again to change your password."
      );
      return;
    }

    if (!currentPassword || !newPassword || !confirmPassword) {
      showMessage("Missing Information", "Please fill in all password fields.");
      return;
    }

    if (newPassword.length < 8 || newPassword.length > 72) {
      showMessage(
        "Invalid Password",
        "Your new password must be between 8 and 72 characters."
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      showMessage(
        "Password Mismatch",
        "Your new password and confirmation do not match."
      );
      return;
    }

    if (currentPassword === newPassword) {
      showMessage(
        "Invalid Password",
        "Your new password must be different from your current password."
      );
      return;
    }

    try {
      setIsLoading(true);

      const response = await userApi.changePassword(
        {
          current_password: currentPassword,
          new_password: newPassword,
          confirm_password: confirmPassword,
        },
        accessToken
      );

      if (!response.success) {
        throw new Error(response.message || "Password change failed.");
      }

      resetForm();
      onClose();

      showMessage(
        "Success",
        response.message || "Your password has been changed successfully."
      );
    } catch (error: any) {
      console.error("Change password error:", error);

      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Unable to change your password. Please try again.";

      showMessage("Password Change Failed", message);
    } finally {
      setIsLoading(false);
    }
  };

  const renderPasswordInput = (
    label: string,
    value: string,
    onChangeText: (text: string) => void,
    visiblePassword: boolean,
    toggleVisibility: () => void,
    placeholder: string
  ) => (
    <View style={styles.inputGroup}>
      <Text style={styles.label}>{label}</Text>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#9CA3AF"
          secureTextEntry={!visiblePassword}
          autoCapitalize="none"
          autoCorrect={false}
          editable={!isLoading}
        />

        <Pressable
          style={styles.eyeButton}
          onPress={toggleVisibility}
          disabled={isLoading}
        >
          <Ionicons
            name={visiblePassword ? "eye-off-outline" : "eye-outline"}
            size={21}
            color="#64748B"
          />
        </Pressable>
      </View>
    </View>
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modalCard}>
          <View style={styles.header}>
            <View style={styles.headerIcon}>
              <Ionicons
                name="lock-closed-outline"
                size={25}
                color={COLORS.primary}
              />
            </View>

            <Pressable
              onPress={handleClose}
              disabled={isLoading}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={24} color="#64748B" />
            </Pressable>
          </View>

          <Text style={styles.title}>Change Password</Text>

          <Text style={styles.subtitle}>
            Update your password to keep your account secure.
          </Text>

          {renderPasswordInput(
            "Current Password",
            currentPassword,
            setCurrentPassword,
            showCurrent,
            () => setShowCurrent(!showCurrent),
            "Enter your current password"
          )}

          {renderPasswordInput(
            "New Password",
            newPassword,
            setNewPassword,
            showNew,
            () => setShowNew(!showNew),
            "Enter your new password"
          )}

          {renderPasswordInput(
            "Confirm New Password",
            confirmPassword,
            setConfirmPassword,
            showConfirm,
            () => setShowConfirm(!showConfirm),
            "Confirm your new password"
          )}

          <Text style={styles.passwordHint}>
            Your new password must contain at least 8 characters.
          </Text>

          <Pressable
            style={[
              styles.submitButton,
              isLoading && styles.disabledButton,
            ]}
            onPress={handleChangePassword}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <Ionicons
                  name="shield-checkmark-outline"
                  size={19}
                  color="#FFFFFF"
                />
                <Text style={styles.submitText}>Update Password</Text>
              </>
            )}
          </Pressable>

          <Pressable
            style={styles.cancelButton}
            onPress={handleClose}
            disabled={isLoading}
          >
            <Text style={styles.cancelText}>Cancel</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.55)",
    justifyContent: "center",
    alignItems: "center",
    padding: 18,
  },

  modalCard: {
    width: "100%",
    maxWidth: 460,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 23,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  headerIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: "#EEF3FF",
    alignItems: "center",
    justifyContent: "center",
  },

  closeButton: {
    padding: 5,
  },

  title: {
    fontSize: 23,
    fontWeight: "800",
    color: COLORS.textPrimary,
    marginTop: 16,
  },

  subtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 20,
    marginTop: 6,
    marginBottom: 20,
  },

  inputGroup: {
    marginBottom: 15,
  },

  label: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.textPrimary,
    marginBottom: 8,
  },

  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#DCE2EA",
    borderRadius: 11,
    backgroundColor: "#FFFFFF",
  },

  input: {
    flex: 1,
    paddingHorizontal: 13,
    paddingVertical: 13,
    fontSize: 13,
    color: COLORS.textPrimary,
    outlineStyle: "none",
  } as any,

  eyeButton: {
    paddingHorizontal: 13,
    paddingVertical: 10,
  },

  passwordHint: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 0,
    marginBottom: 18,
  },

  submitButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 11,
  },

  submitText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },

  disabledButton: {
    opacity: 0.6,
  },

  cancelButton: {
    alignItems: "center",
    paddingVertical: 13,
    marginTop: 5,
  },

  cancelText: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: "600",
  },
});

export default ChangePasswordModal;
