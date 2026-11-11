import { View, Text, TouchableOpacity, Image } from "react-native";
import { ArrowLeft } from "lucide-react";
import { colors } from "@/styles";

interface HeaderProps {
  title: string;
  onBack?: () => void;
  avatar?: string;
  variant?: "light" | "dark";
  rightComponent?: React.ReactNode;
}

export function Header({ title, onBack, avatar, variant = "light", rightComponent }: HeaderProps) {
  const isDark = variant === "dark";

  return (
    <View id={isDark ? "shared-screen-header-dark" : "shared-screen-header"}>
      {onBack && (
        <TouchableOpacity id="header-back-button" onPress={onBack}>
          <ArrowLeft size={24} color={isDark ? colors.white : colors.textPrimary} />
        </TouchableOpacity>
      )}

      {avatar && (
        <Image source={{ uri: avatar }} id="shared-header-avatar" />
      )}

      <Text id={isDark ? "shared-header-title-dark" : "shared-header-title"}>{title}</Text>

      {rightComponent || <View id="shared-header-spacer" />}
    </View>
  );
}
