import { View, Text, TouchableOpacity, Image } from "react-native";
import { ArrowLeft } from "lucide-react";
import { colors } from "@/styles";

import { classStyle } from "@/styles/classNames";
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
    <View style={classStyle(isDark ? "shared-screen-header-dark" : "shared-screen-header")}>
      {onBack && (
        <TouchableOpacity style={classStyle("header-back-button")} onPress={onBack}>
          <ArrowLeft size={24} color={isDark ? colors.white : colors.textPrimary} />
        </TouchableOpacity>
      )}

      {avatar && (
        <Image source={{ uri: avatar }} style={classStyle("shared-header-avatar")} />
      )}

      <Text style={classStyle(isDark ? "shared-header-title-dark" : "shared-header-title")}>{title}</Text>

      {rightComponent || <View style={classStyle("shared-header-spacer")} />}
    </View>
  );
}
