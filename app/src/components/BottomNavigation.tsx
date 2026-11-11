import { View, Text, TouchableOpacity } from "react-native";
import { useNavigate, useLocation } from "react-router";
import { Home, Users, Map, Sparkles, Settings } from "lucide-react";
import { classStyle } from "@/styles/classNames";
import { colors } from "@/styles";

export function BottomNavigation() {
  const navigate = useNavigate();
  const location = useLocation();

  const tabs = [
    { path: "/home", icon: Home, label: "홈" },
    { path: "/groups", icon: Users, label: "모임" },
    { path: "/walk", icon: Map, label: "산책" },
    { path: "/ai", icon: Sparkles, label: "AI" },
    { path: "/settings", icon: Settings, label: "설정" },
  ];

  return (
    <View style={classStyle("bottom-navigation__container")}>
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = location.pathname === tab.path;
        
        return (
          <TouchableOpacity
            key={tab.path}
            style={classStyle("bottom-navigation__tab")}
            onPress={() => navigate(tab.path)}
          >
            <Icon
              size={24}
              color={isActive ? colors.primary : colors.textTertiary}
              strokeWidth={2}
            />
            <Text style={classStyle("bottom-navigation__label", isActive && "bottom-navigation__active-label")}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}
