export const colors = {
  // Primary
  primary: "#228B65",
  primaryLight: "#E8F6EE",

  // Accent
  accent: "#228B65",
  accentYellow: "#CCE8D8",
  accentYellowLight: "#E8F6EE",

  // Background
  background: "#F7F9F7",
  backgroundCream: "#F7F9F7",
  backgroundBeige: "#CCE8D8",
  backgroundGreen: "#E8F6EE",

  // Text
  textPrimary: "#24342B",
  textSecondary: "#52645A",
  textTertiary: "#7A8980",
  placeholder: "#A3ADA6",

  // Grayscale
  white: "#ffffff",
  gray50: "#F8FAF8",
  gray100: "#F1F7F1",
  gray200: "#E3E9E4",

  // Dark
  dark: "#24342B",

  // Semantic
  success: "#228B65",
  info: "#2196F3",
  error: "#F44336",
  warning: "#FF9800",
} as const;

/** AI 채팅 화면 팔레트 (_variables.scss 의 $chat-* 와 동일) */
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
