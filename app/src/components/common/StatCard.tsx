import { View, Text } from "react-native";
import { classStyle } from "@/styles/classNames";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string;
  icon?: LucideIcon;
}

export function StatCard({ label, value, icon: Icon }: StatCardProps) {
  return (
    <View style={classStyle("stat-card__card")}>
      {Icon && (
        <View style={classStyle("stat-card__icon-container")}>
          <Icon size={24} />
        </View>
      )}
      <Text style={classStyle("stat-card__value")}>{value}</Text>
      <Text style={classStyle("stat-card__label")}>{label}</Text>
    </View>
  );
}
