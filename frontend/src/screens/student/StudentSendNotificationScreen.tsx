
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { useSelector } from "react-redux";

import { RootState } from "../../store/store";
import notificationApi from "../../api/notificationApi";

const COLORS = {
  primary: "#155EEF",
  background: "#F5F7FB",
  white: "#FFFFFF",
  text: "#172B4D",
  secondary: "#667085",
  border: "#E4E7EC",
  danger: "#D92D20",
  success: "#039855",
};

const showMessage = (title: string, message: string) => {
  if (Platform.OS === "web" && typeof window !== "undefined") {
    window.alert(`${title}\n\n${message}`);
  } else {
    Alert.alert(title, message);
  }
};

const StudentSendNotificationScreen = () => {
  const accessToken = useSelector(
    (state: RootState) => state.auth.accessToken
  );

  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);

  const handleSendNotification = async () => {
    if (!title.trim() || !message.trim()) {
      showMessage(
        "Required Fields",
        "Please enter both notification title and message."
      );
      return;
    }

    if (!accessToken) {
      showMessage("Authentication Error", "Please log in again.");
      return;
    }

    if (title.trim().length > 255) {
      showMessage(
        "Invalid Title",
        "Title cannot exceed 255 characters."
      );
      return;
    }

    try {
      setIsSending(true);

      await notificationApi.sendNotificationToAdmin(
        {
          title: title.trim(),
          message: message.trim(),
        },
        accessToken
      );

      showMessage(
        "Success",
        "Your notification has been sent to Admin successfully."
      );

      setTitle("");
      setMessage("");

    } catch (error: any) {
      console.log(
        "Send notification error:",
        error.response?.data || error.message
      );

      showMessage(
        "Sending Failed",
        error.response?.data?.message ||
          "Unable to send your notification. Please try again."
      );

    } finally {
      setIsSending(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        <View style={styles.headerIcon}>
          <Ionicons
            name="mail-outline"
            size={28}
            color={COLORS.primary}
          />
        </View>

        <Text style={styles.heading}>
          Contact Administration
        </Text>

        <Text style={styles.subtitle}>
          Send a notification, report a problem, or communicate
          with the university administration.
        </Text>
      </View>

      <View style={styles.infoCard}>
        <Ionicons
          name="information-circle-outline"
          size={22}
          color={COLORS.primary}
        />

        <Text style={styles.infoText}>
          Your notification will be delivered to the university
          Admin account.
        </Text>
      </View>

      <View style={styles.formCard}>
        <Text style={styles.label}>
          Notification Title
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Enter notification title"
          placeholderTextColor="#98A2B3"
          value={title}
          onChangeText={setTitle}
          maxLength={255}
        />

        <Text style={styles.label}>
          Message
        </Text>

        <TextInput
          style={[styles.input, styles.messageInput]}
          placeholder="Write your message to Admin..."
          placeholderTextColor="#98A2B3"
          value={message}
          onChangeText={setMessage}
          multiline
          textAlignVertical="top"
        />

        <TouchableOpacity
          style={[
            styles.sendButton,
            isSending && styles.disabledButton,
          ]}
          onPress={handleSendNotification}
          disabled={isSending}
          activeOpacity={0.8}
        >
          {isSending ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <>
              <Ionicons
                name="send-outline"
                size={19}
                color={COLORS.white}
              />

              <Text style={styles.sendButtonText}>
                Send to Admin
              </Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

export default StudentSendNotificationScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: 18,
    paddingBottom: 35,
  },
  header: {
    alignItems: "center",
    paddingVertical: 22,
  },
  headerIcon: {
    width: 65,
    height: 65,
    borderRadius: 20,
    backgroundColor: "#DCE8FF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 15,
  },
  heading: {
    fontSize: 23,
    fontWeight: "bold",
    color: COLORS.text,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.secondary,
    textAlign: "center",
    lineHeight: 21,
    marginTop: 9,
  },
  infoCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EEF4FF",
    borderRadius: 12,
    padding: 14,
    marginBottom: 18,
    gap: 10,
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    color: COLORS.text,
    lineHeight: 20,
  },
  formCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.text,
    marginBottom: 9,
    marginTop: 12,
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 13,
    paddingVertical: 13,
    fontSize: 14,
    color: COLORS.text,
  },
  messageInput: {
    height: 145,
  },
  sendButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 11,
    padding: 15,
    marginTop: 22,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },
  sendButtonText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: "bold",
  },
  disabledButton: {
    opacity: 0.6,
  },
});
