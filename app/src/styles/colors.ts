export const colors = {
  // Primary
  primary: "#FF6B6B",
  primaryLight: "#FFF4F4",

  // Accent
  accent: "#FF9500",
  accentYellow: "#FFD700",
  accentYellowLight: "#FFF9E6",

  // Background
  background: "#F8F9FA",
  backgroundCream: "#FFFEF0",
  backgroundBeige: "#C9B8A0",
  backgroundGreen: "#E8F5E9",

  // Text
  textPrimary: "#333",
  textSecondary: "#666",
  textTertiary: "#999",
  placeholder: "#CCC",

  // Grayscale
  white: "#ffffff",
  gray50: "#F5F5F5",
  gray100: "#F0F0F0",
  gray200: "#E5E5E5",

  // Dark
  dark: "#2B2B2B",

  // Semantic
  success: "#4CAF50",
  info: "#2196F3",
  error: "#F44336",
  warning: "#FF9800",
} as const;

/** AI 채팅 화면 전용 팔레트 (앱 전역 테마와 분리, _variables.scss 의 $chat-* 와 동일) */
export const chatPalette = {
  green: "#228B65",
  greenDark: "#176747",
  greenLight: "#E8F6EE",
  greenBorder: "#CCE8D8",
  bg: "#F7F9F7",
  paper: "#FFFFFF",
  ink: "#24342B",
  muted: "#7A8980",
  placeholder: "#A3ADA6",
  notice: "#F1F7F1",
  noticeText: "#65796A",
  white: "#FFFFFF",
} as const;
