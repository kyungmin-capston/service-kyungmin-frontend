import { View, Text, StyleSheet, TouchableOpacity, Switch } from "react-native";
import { useState } from "react";
import {
  User,
  Bell,
  Lock,
  HelpCircle,
  Info,
  LogOut,
  ChevronRight,
} from "lucide-react";

export function SettingsScreen() {
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  const SettingItem = ({
    icon: Icon,
    title,
    onPress,
    showArrow = true,
    rightComponent,
  }: {
    icon: any;
    title: string;
    onPress?: () => void;
    showArrow?: boolean;
    rightComponent?: React.ReactNode;
  }) => (
    <TouchableOpacity style={styles.settingItem} onPress={onPress}>
      <View style={styles.settingLeft}>
        <Icon size={20} color="#666" />
        <Text style={styles.settingTitle}>{title}</Text>
      </View>
      {rightComponent || (showArrow && <ChevronRight size={20} color="#999" />)}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>설정</Text>
      </View>

      {/* Profile Section */}
      <View style={styles.profileSection}>
        <View style={styles.profileAvatar}>
          <User size={32} color="#FF6B6B" />
        </View>
        <View style={styles.profileInfo}>
          <Text style={styles.profileName}>반려동물 집사</Text>
          <Text style={styles.profileEmail}>user@example.com</Text>
        </View>
        <TouchableOpacity style={styles.editButton}>
          <Text style={styles.editButtonText}>편집</Text>
        </TouchableOpacity>
      </View>

      {/* Settings List */}
      <View style={styles.settingsGroup}>
        <Text style={styles.groupTitle}>일반</Text>
        <View style={styles.settingsList}>
          <SettingItem icon={User} title="프로필 설정" />
          <SettingItem
            icon={Bell}
            title="알림"
            showArrow={false}
            rightComponent={
              <Switch
                value={notificationsEnabled}
                onValueChange={setNotificationsEnabled}
                trackColor={{ false: "#E5E5E5", true: "#FF6B6B" }}
                thumbColor="#ffffff"
              />
            }
          />
          <SettingItem icon={Lock} title="개인정보 및 보안" />
        </View>
      </View>

      <View style={styles.settingsGroup}>
        <Text style={styles.groupTitle}>지원</Text>
        <View style={styles.settingsList}>
          <SettingItem icon={HelpCircle} title="도움말" />
          <SettingItem icon={Info} title="앱 정보" />
        </View>
      </View>

      <View style={styles.settingsGroup}>
        <View style={styles.settingsList}>
          <SettingItem icon={LogOut} title="로그아웃" showArrow={false} />
        </View>
      </View>

      <Text style={styles.version}>버전 1.0.0</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F9FA",
  },
  header: {
    padding: 16,
    backgroundColor: "#ffffff",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E5E5",
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: "#333",
  },
  profileSection: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ffffff",
    padding: 20,
    marginTop: 8,
    marginBottom: 16,
  },
  profileAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#FFF4F4",
    justifyContent: "center",
    alignItems: "center",
  },
  profileInfo: {
    flex: 1,
    marginLeft: 16,
  },
  profileName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: 14,
    color: "#999",
  },
  editButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E5E5E5",
  },
  editButtonText: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
  },
  settingsGroup: {
    marginBottom: 16,
  },
  groupTitle: {
    fontSize: 12,
    fontWeight: "600",
    color: "#999",
    paddingHorizontal: 16,
    paddingVertical: 8,
    textTransform: "uppercase",
  },
  settingsList: {
    backgroundColor: "#ffffff",
  },
  settingItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  settingLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  settingTitle: {
    fontSize: 15,
    color: "#333",
  },
  version: {
    fontSize: 12,
    color: "#999",
    textAlign: "center",
    marginTop: 32,
  },
});
