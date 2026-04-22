import { View, Text } from "react-native";
import { Sparkles } from "lucide-react";
import { styles } from "../styles/screens/AIScreen.styles";
import { colors } from "../styles/colors";

export function AIScreen() {
  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>AI</Text>
      </View>

      {/* Placeholder */}
      <View style={styles.content}>
        <Sparkles size={64} color={colors.primary} />
        <Text style={styles.placeholderTitle}>AI 기능</Text>
        <Text style={styles.placeholderText}>
          나중에 구현될 AI 기능입니다
        </Text>
      </View>
    </View>
  );
}
