import { TouchableOpacity, Text, ViewStyle } from "react-native";
import { colors } from "@/styles";
import { classStyle } from "@/styles/classNames";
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
    classStyle(
      "button__button",
      variant === "primary" && "button__primary-button",
      variant === "outline" && "button__outline-button",
      variant === "secondary" && "button__secondary-button",
      fullWidth && "button__full-width",
      disabled && "button__disabled",
    ),
    style,
  ];

  const textStyle = classStyle(
    "button__text",
    variant === "primary" && "button__primary-text",
    variant === "outline" && "button__outline-text",
    variant === "secondary" && "button__secondary-text",
  );

  const iconColor =
    variant === "outline" ? colors.primary : variant === "secondary" ? colors.textSecondary : colors.white;

  return (
    <TouchableOpacity style={buttonStyle} onPress={onPress} disabled={disabled}>
      {Icon && iconPosition === "left" && <Icon size={20} color={iconColor} className="button__icon-left" />}
      <Text style={textStyle}>{title}</Text>
      {Icon && iconPosition === "right" && <Icon size={20} color={iconColor} className="button__icon-right" />}
    </TouchableOpacity>
  );
}
