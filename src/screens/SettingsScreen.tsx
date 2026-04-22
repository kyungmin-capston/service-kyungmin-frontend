import { View, Text, TouchableOpacity, Switch } from "react-native";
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
import { styles } from "../styles/screens/SettingsScreen.styles";
import { colors } from "../styles/colors";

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
        <Icon size={20} color={colors.textSecondary} />
        <Text style={styles.settingTitle}>{title}</Text>
      </View>
      {rightComponent || (showArrow && <ChevronRight size={20} color={colors.textTertiary} />)}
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
          <User size={32} color={colors.primary} />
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
          <SettingItem icon={LogOut} title="로그아웃" showArrow={false} />
        </View>
      </View>

      <Text style={styles.version}>버전 1.0.0</Text>
    </View>
  );
}

