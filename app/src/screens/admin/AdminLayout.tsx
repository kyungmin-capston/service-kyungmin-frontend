import { useState } from "react";
import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import { Outlet, useNavigate, useLocation } from "react-router";
import { Users, Building2, MapPin, Menu, X, ChevronRight } from "lucide-react";
import { colors } from "@/styles";
import { classStyle } from "@/styles/classNames";

const NAV_ITEMS = [
  { path: "/admin/users", label: "회원 관리", icon: Users },
  { path: "/admin/communities", label: "커뮤니티 관리", icon: Building2, matchPrefix: true },
  { path: "/admin/regions", label: "지역 관리", icon: MapPin },
];

export function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <View style={classStyle("admin-layout__container")}>
      {/* 사이드바 */}
      <View style={classStyle("admin-layout__sidebar", sidebarOpen ? "admin-layout__sidebar-open" : "admin-layout__sidebar-collapsed")}>
        {/* 헤더 */}
        <View style={classStyle(sidebarOpen ? "admin-layout__sidebar-header" : "admin-layout__sidebar-header-center")}>
          {sidebarOpen && (
            <Text style={classStyle("admin-layout__sidebar-title")}>🐾 관리자</Text>
          )}
          <TouchableOpacity onPress={() => setSidebarOpen(!sidebarOpen)}>
            {sidebarOpen
              ? <X size={20} color={colors.white} />
              : <Menu size={20} color={colors.white} />
            }
          </TouchableOpacity>
        </View>

        {/* 메뉴 */}
        <ScrollView>
          {NAV_ITEMS.map((item) => {
            const isActive = item.matchPrefix
              ? location.pathname.startsWith(item.path)
              : location.pathname === item.path;
            const Icon = item.icon;
            return (
              <TouchableOpacity
                key={item.path}
                onPress={() => navigate(item.path)}
                style={classStyle(
                  "admin-layout__nav-item",
                  isActive ? "admin-layout__nav-item-active" : "admin-layout__nav-item-inactive",
                )}
              >
                <Icon size={20} color={isActive ? colors.white : colors.textTertiary} />
                {sidebarOpen && (
                  <Text style={classStyle(
                    "admin-layout__nav-item-text",
                    isActive ? "admin-layout__nav-item-text-active" : "admin-layout__nav-item-text-inactive",
                  )}>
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
        <TouchableOpacity style={classStyle("admin-layout__home-button")} onPress={() => navigate("/home")}>
          <Text style={classStyle("admin-layout__home-icon")}>🏠</Text>
          {sidebarOpen && <Text style={classStyle("admin-layout__home-button-text")}>홈으로</Text>}
        </TouchableOpacity>
      </View>

      {/* 메인 콘텐츠 */}
      <View style={classStyle("admin-layout__content")}>
        <Outlet />
      </View>
    </View>
  );
}