const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL || "http://localhost:5000/api";

// Example:
// http://192.168.1.10:5000/api -> http://192.168.1.10:5000
const API_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, "").replace(/\/$/, "");

export const getImageUrl = (
  imageUrl?: string | null
): string | null => {
  if (!imageUrl || !imageUrl.trim()) {
    return null;
  }

  const value = imageUrl.trim();

  // Already an absolute URL
  if (/^https?:\/\//i.test(value)) {
    // Replace localhost URLs with the configured API host.
    // A physical phone cannot normally access the computer's localhost.
    if (
      /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i.test(value)
    ) {
      return value.replace(
        /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i,
        API_ORIGIN
      );
    }

    return value;
  }

  // Relative URL, for example /uploads/events/event.jpg
  return `${API_ORIGIN}/${value.replace(/^\/+/, "")}`;
};