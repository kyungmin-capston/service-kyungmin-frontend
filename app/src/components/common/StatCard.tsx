import { View, Text } from "react-native";
import { colors } from "@/styles";
import { classStyle } from "@/styles/classNames";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string;
  icon?: LucideIcon;
  iconColor?: string;
}

export function StatCard({ label, value, icon: Icon, iconColor }: StatCardProps) {
  return (
    <View style={classStyle("stat-card__card")}>
      {Icon && (
        <View style={[
          classStyle(
            "stat-card__icon-container",
          ),
          iconColor && { backgroundColor: `${iconColor}15` },
        ]}>
          <Icon size={24} color={iconColor || colors.primary} />
        </View>
      )}
      <Text style={classStyle("stat-card__value")}>{value}</Text>
      <Text style={classStyle("stat-card__label")}>{label}</Text>
    </View>
  );
}
