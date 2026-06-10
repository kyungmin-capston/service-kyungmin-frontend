import { useState } from "react";
import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import { Outlet, useNavigate, useLocation } from "react-router";
import { Users, Building2, FileText, MapPin, Tag, Menu, X, ChevronRight } from "lucide-react";
import { colors } from "@/styles";
import { styles } from "@/styles/screens/admin/AdminLayout.styles";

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
    <View style={styles.container}>
      {/* 사이드바 */}
      <View style={[styles.sidebar, { width: sidebarOpen ? 220 : 60 }]}>
        {/* 헤더 */}
        <View style={sidebarOpen ? styles.sidebarHeader : styles.sidebarHeaderCenter}>
          {sidebarOpen && (
            <Text style={styles.sidebarTitle}>🐾 관리자</Text>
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
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <TouchableOpacity
                key={item.path}
                onPress={() => navigate(item.path)}
                style={[styles.navItem, isActive ? styles.navItemActive : styles.navItemInactive]}
              >
                <Icon size={20} color={isActive ? colors.white : colors.textTertiary} />
                {sidebarOpen && (
                  <Text style={[styles.navItemText, isActive ? styles.navItemTextActive : styles.navItemTextInactive]}>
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
        <TouchableOpacity style={styles.homeButton} onPress={() => navigate("/home")}>
          <Text style={{ fontSize: 16 }}>🏠</Text>
          {sidebarOpen && <Text style={styles.homeButtonText}>홈으로</Text>}
        </TouchableOpacity>
      </View>

      {/* 메인 콘텐츠 */}
      <View style={styles.content}>
        <Outlet />
      </View>
    </View>
  );
}