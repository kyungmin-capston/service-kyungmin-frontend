import { useState } from "react";
import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import { Outlet, useNavigate, useLocation } from "react-router";
import {
  Users, Building2, FileText, MapPin, Tag, Menu, X, ChevronRight,
} from "lucide-react";
import { colors, spacing, borderRadius } from "@/styles";

const NAV_ITEMS = [
  { path: "/admin/users", label: "회원 관리", icon: Users },
  { path: "/admin/communities", label: "커뮤니티 관리", icon: Building2 },
  { path: "/admin/posts", label: "게시글 관리", icon: FileText },
  { path: "/admin/regions", label: "지역 관리", icon: MapPin },
  { path: "/admin/categories", label: "카테고리 관리", icon: Tag },
];

export function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <View style={{ flex: 1, flexDirection: "row", backgroundColor: colors.background }}>
      {/* 사이드바 */}
      <View style={{
        width: sidebarOpen ? 220 : 60,
        backgroundColor: colors.dark,
        paddingTop: spacing.xxxl,
      }}>
        {/* 헤더 */}
        <View style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: sidebarOpen ? "space-between" : "center",
          paddingHorizontal: spacing.md,
          paddingBottom: spacing.xl,
          borderBottomWidth: 1,
          borderBottomColor: "rgba(255,255,255,0.1)",
          marginBottom: spacing.md,
        }}>
          {sidebarOpen && (
            <Text style={{ color: colors.white, fontSize: 16, fontWeight: "700" }}>
              🐾 관리자
            </Text>
          )}
          <TouchableOpacity onPress={() => setSidebarOpen(!sidebarOpen)}>
            {sidebarOpen
              ? <X size={20} color={colors.white} />
              : <Menu size={20} color={colors.white} />
            }
          </TouchableOpacity>
        </View>

        {/* 메뉴 아이템 */}
        <ScrollView>
          {NAV_ITEMS.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <TouchableOpacity
                key={item.path}
                onPress={() => navigate(item.path)}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  paddingHorizontal: spacing.md,
                  paddingVertical: spacing.md,
                  marginHorizontal: spacing.sm,
                  marginBottom: spacing.xs,
                  borderRadius: borderRadius.md,
                  backgroundColor: isActive ? colors.primary : "transparent",
                  gap: spacing.md,
                }}
              >
                <Icon size={20} color={isActive ? colors.white : colors.textTertiary} />
                {sidebarOpen && (
                  <Text style={{
                    flex: 1,
                    fontSize: 14,
                    color: isActive ? colors.white : colors.textTertiary,
                    fontWeight: isActive ? "600" : "400",
                  }}>
                    {item.label}
                  </Text>
                )}
                {sidebarOpen && isActive && (
                  <ChevronRight size={16} color={colors.white} />
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* 홈으로 */}
        <TouchableOpacity
          onPress={() => navigate("/home")}
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingHorizontal: spacing.md,
            paddingVertical: spacing.md,
            marginHorizontal: spacing.sm,
            marginBottom: spacing.xl,
            borderRadius: borderRadius.md,
            borderWidth: 1,
            borderColor: "rgba(255,255,255,0.2)",
            gap: spacing.md,
          }}
        >
          <Text style={{ fontSize: 16 }}>🏠</Text>
          {sidebarOpen && (
            <Text style={{ fontSize: 14, color: colors.textTertiary }}>
              홈으로
            </Text>
          )}
        </TouchableOpacity>
      </View>

      {/* 메인 콘텐츠 */}
      <View style={{ flex: 1 }}>
        <Outlet />
      </View>
    </View>
  );
}