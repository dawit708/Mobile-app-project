import React, { useEffect, useState } from "react";

import {
  Image,
  ImageStyle,
  StyleProp,
  StyleSheet,
  View,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import { getImageUrl } from "../../utils/imageUrl";

interface NetworkImageProps {
  uri?: string | null;
  style: StyleProp<ImageStyle>;
  icon?: keyof typeof Ionicons.glyphMap;
  iconSize?: number;
  iconColor?: string;
  backgroundColor?: string;
}

const NetworkImage: React.FC<NetworkImageProps> = ({
  uri,
  style,
  icon = "image-outline",
  iconSize = 38,
  iconColor = "#17324D",
  backgroundColor = "#EAF1F7",
}) => {
  const imageUrl = getImageUrl(uri);

  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageFailed(false);
  }, [imageUrl]);

  if (!imageUrl || imageFailed) {
    return (
      <View
        style={[
          styles.placeholder,
          style,
          { backgroundColor },
        ]}
      >
        <Ionicons
          name={icon}
          size={iconSize}
          color={iconColor}
        />
      </View>
    );
  }

  return (
    <Image
      source={{ uri: imageUrl }}
      style={style}
      resizeMode="cover"
      onError={(error) => {
        console.warn(
          "Image loading failed:",
          imageUrl,
          error.nativeEvent
        );

        setImageFailed(true);
      }}
    />
  );
};

export default NetworkImage;

const styles = StyleSheet.create({
  placeholder: {
    justifyContent: "center",
    alignItems: "center",
  },
});