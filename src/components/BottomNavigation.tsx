import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useNavigate, useLocation } from "react-router";
import { Home, Users, Map, Sparkles, Settings } from "lucide-react";

export function BottomNavigation() {
  const navigate = useNavigate();
  const location = useLocation();

  const tabs = [
    { path: "/", icon: Home, label: "홈" },
    { path: "/groups", icon: Users, label: "모임" },
    { path: "/walk", icon: Map, label: "산책" },
    { path: "/ai", icon: Sparkles, label: "AI" },
    { path: "/settings", icon: Settings, label: "설정" },
  ];

  return (
    <View style={styles.container}>
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = location.pathname === tab.path;
        
        return (
          <TouchableOpacity
            key={tab.path}
            style={styles.tab}
            onPress={() => navigate(tab.path)}
          >
            <Icon
              size={24}
              color={isActive ? "#FF6B6B" : "#999999"}
              strokeWidth={2}
            />
            <Text style={[styles.label, isActive && styles.activeLabel]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    backgroundColor: "#ffffff",
    borderTopWidth: 1,
    borderTopColor: "#E5E5E5",
    paddingBottom: 8,
    paddingTop: 8,
    boxShadow: "0 -2px 4px rgba(0, 0, 0, 0.05)",
  },
  tab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
  },
  label: {
    fontSize: 12,
    marginTop: 4,
    color: "#999999",
  },
  activeLabel: {
    color: "#FF6B6B",
    fontWeight: "600",
  },
});
