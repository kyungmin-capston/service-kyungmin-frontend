import { View, Text, TouchableOpacity, Image } from "react-native";
import { ArrowLeft } from "lucide-react";
import { colors } from "@/styles";
import { styles } from "@/styles/components/Header.styles";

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
    <View style={[styles.header, isDark && styles.headerDark]}>
      {onBack && (
        <TouchableOpacity style={styles.backButton} onPress={onBack}>
          <ArrowLeft size={24} color={isDark ? colors.white : colors.textPrimary} />
        </TouchableOpacity>
      )}

      {avatar && (
        <Image source={{ uri: avatar }} style={styles.avatar} />
      )}

      <Text style={[styles.title, isDark && styles.titleDark]}>{title}</Text>

      {rightComponent || <View style={styles.spacer} />}
    </View>
  );
}
