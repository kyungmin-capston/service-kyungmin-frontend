import { useState, useCallback } from "react";
import { View, Text, TouchableOpacity, Switch } from "react-native";
import { useNavigate } from "react-router";
import {
  User,
  Bell,
  Lock,
  HelpCircle,
  Info,
  LogOut,
  LogIn,
  ChevronRight,
} from "lucide-react";
import { styles } from "@/styles/screens/SettingsScreen.styles";
import { colors } from "@/styles";
import {
  getStoredUser,
  clearStoredUser,
} from "@/utils/authStorage";

export function SettingsScreen() {
  const navigate = useNavigate();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [, bump] = useState(0);
  const refresh = useCallback(() => bump((n) => n + 1), []);
  const stored = getStoredUser();

  const SettingItem = ({
    icon: Icon,
    title,
    onPress,
    showArrow = true,
    rightComponent,
  }: {
    icon: typeof User;
    title: string;
    onPress?: () => void;
    showArrow?: boolean;
    rightComponent?: React.ReactNode;
  }) => (
    <TouchableOpacity style={styles.settingItem} onPress={onPress}>
      <View style={styles.settingLeft}>
        <Icon size={20} color={colors.textSecondary} />
        <Text style={styles.settingTitle}>{title}</Text>
      </View>
      {rightComponent || (showArrow && <ChevronRight size={20} color={colors.textTertiary} />)}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>설정</Text>
      </View>

      <View style={styles.profileSection}>
        <View style={styles.profileAvatar}>
          <User size={32} color={colors.primary} />
        </View>
        <View style={styles.profileInfo}>
          <Text style={styles.profileName}>
            {stored?.userNickname || "로그인 전"}
          </Text>
          <Text style={styles.profileEmail}>
            {stored?.userEmail || "설정에서 로그인할 수 있어요"}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => navigate("/login")}
        >
          <Text style={styles.editButtonText}>
            {stored ? "다시 로그인" : "로그인"}
          </Text>
        </TouchableOpacity>
      </View>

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
                trackColor={{ false: colors.gray200, true: colors.primary }}
                thumbColor={colors.white}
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
          {stored ? (
            <SettingItem
              icon={LogOut}
              title="로그아웃"
              showArrow={false}
              onPress={() => {
                clearStoredUser();
                refresh();
              }}
            />
          ) : (
            <SettingItem
              icon={LogIn}
              title="로그인"
              showArrow={false}
              onPress={() => navigate("/login")}
            />
          )}
        </View>
      </View>

      <Text style={styles.version}>버전 1.0.0</Text>
    </View>
  );
}
