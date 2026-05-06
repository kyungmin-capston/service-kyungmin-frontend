import { TouchableOpacity, Text, ViewStyle } from "react-native";
import { colors } from "@/styles";
import { styles } from "@/styles/components/Button.styles";
import { LucideIcon } from "lucide-react";

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: "primary" | "outline" | "secondary";
  icon?: LucideIcon;
  iconPosition?: "left" | "right";
  fullWidth?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
}

export function Button({
  title,
  onPress,
  variant = "primary",
  icon: Icon,
  iconPosition = "left",
  fullWidth = false,
  disabled = false,
  style,
}: ButtonProps) {
  const buttonStyle = [
    styles.button,
    variant === "primary" && styles.primaryButton,
    variant === "outline" && styles.outlineButton,
    variant === "secondary" && styles.secondaryButton,
    fullWidth && styles.fullWidth,
    disabled && styles.disabled,
    style,
  ];

  const textStyle = [
    styles.text,
    variant === "primary" && styles.primaryText,
    variant === "outline" && styles.outlineText,
    variant === "secondary" && styles.secondaryText,
  ];

  const iconColor =
    variant === "outline" ? colors.primary : variant === "secondary" ? colors.textSecondary : colors.white;

  return (
    <TouchableOpacity style={buttonStyle} onPress={onPress} disabled={disabled}>
      {Icon && iconPosition === "left" && <Icon size={20} color={iconColor} style={styles.iconLeft} />}
      <Text style={textStyle}>{title}</Text>
      {Icon && iconPosition === "right" && <Icon size={20} color={iconColor} style={styles.iconRight} />}
    </TouchableOpacity>
  );
}
