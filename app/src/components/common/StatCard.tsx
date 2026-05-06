import { View, Text } from "react-native";
import { colors } from "@/styles";
import { styles } from "@/styles/components/StatCard.styles";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string;
  icon?: LucideIcon;
  iconColor?: string;
}

export function StatCard({ label, value, icon: Icon, iconColor }: StatCardProps) {
  return (
    <View style={styles.card}>
      {Icon && (
        <View style={[styles.iconContainer, iconColor && { backgroundColor: `${iconColor}15` }]}>
          <Icon size={24} color={iconColor || colors.primary} />
        </View>
      )}
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}
