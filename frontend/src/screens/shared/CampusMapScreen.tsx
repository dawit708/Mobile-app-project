
import React from "react";

import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Linking,
  ActivityIndicator,
  Platform,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

// Import WebView only for native platforms
import { WebView } from "react-native-webview";

const CAMPUS_MAP_URL =
  "https://www.google.com/maps?q=Injibara%20University%2C%20XW28%2BHH4%2C%20Injbara%2C%20Ethiopia&output=embed";

const GOOGLE_MAPS_URL =
  "https://www.google.com/maps/search/?api=1&query=Injibara%20University%2C%20XW28%2BHH4%2C%20Injbara%2C%20Ethiopia";

const CampusMapScreen = () => {
  const openGoogleMaps = async () => {
    await Linking.openURL(GOOGLE_MAPS_URL);
  };

  return (
    <View style={styles.container}>
      <View style={styles.infoContainer}>
        <View style={styles.iconContainer}>
          <Ionicons name="location" size={24} color="#0D9488" />
        </View>

        <View style={styles.infoText}>
          <Text style={styles.title}>Injibara University</Text>
          <Text style={styles.address}>
            XW28+HH4, Injbara, Ethiopia
          </Text>
        </View>
      </View>

      <View style={styles.mapContainer}>
        {Platform.OS === "web" ? (
          <iframe
            title="Injibara University Campus Map"
            src={CAMPUS_MAP_URL}
            width="100%"
            height="100%"
            style={{ border: 0 }}
            loading="lazy"
            allowFullScreen
          />
        ) : (
          <WebView
            source={{ uri: CAMPUS_MAP_URL }}
            style={styles.webView}
            startInLoadingState
            renderLoading={() => (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#0D9488" />
                <Text style={styles.loadingText}>
                  Loading campus map...
                </Text>
              </View>
            )}
          />
        )}
      </View>

      <Pressable
        style={styles.button}
        onPress={openGoogleMaps}
      >
        <Ionicons
          name="navigate-outline"
          size={21}
          color="#FFFFFF"
        />

        <Text style={styles.buttonText}>
          Open in Google Maps
        </Text>
      </Pressable>
    </View>
  );
};

export default CampusMapScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  infoContainer: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  iconContainer: {
    width: 46,
    height: 46,
    borderRadius: 12,
    backgroundColor: "#E0F2F1",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  infoText: {
    flex: 1,
  },
  title: {
    fontSize: 17,
    fontWeight: "700",
    color: "#123B70",
  },
  address: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 4,
  },
  mapContainer: {
    flex: 1,
    overflow: "hidden",
  },
  webView: {
    flex: 1,
  },
  loadingContainer: {
 ...StyleSheet.absoluteFill,
  alignItems: "center",
  justifyContent: "center",
  backgroundColor: "#F8FAFC",
  },
  loadingText: {
    color: "#64748B",
    marginTop: 12,
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#123B70",
    margin: 16,
    padding: 15,
    borderRadius: 12,
    gap: 9,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
});
