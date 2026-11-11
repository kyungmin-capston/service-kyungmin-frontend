import { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Switch,
  Modal,
  Pressable,
} from "react-native";
import { useNavigate } from "react-router";
import axios from "axios";
import {
  User,
  Bell,
  Lock,
  HelpCircle,
  Info,
  LogOut,
  ChevronRight,
  Trash,
} from "lucide-react";
import { styles } from "@/styles/screens/SettingsScreen.styles";
import { colors } from "@/styles";
import {
  getStoredUser,
  clearStoredUser,
} from "@/utils/authStorage";
import { deleteUser } from "@/services/userServices";

function getErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as
      | { message?: string }
      | string
      | undefined;
    if (typeof data === "string") return data;
    if (data && typeof data === "object" && "message" in data && data.message) {
      return String(data.message);
    }
    return err.response?.statusText || err.message || "요청에 실패했습니다.";
  }
  if (err instanceof Error) return err.message;
  return "요청에 실패했습니다.";
}

export function SettingsScreen() {
  const navigate = useNavigate();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [withdrawError, setWithdrawError] = useState<string | null>(null);
  const [withdrawing, setWithdrawing] = useState(false);
  const [showWithdrawConfirm, setShowWithdrawConfirm] = useState(false);
  const stored = getStoredUser();

  const openWithdrawConfirm = () => {
    setWithdrawError(null);
    const id = stored?.id;
    if (id == null || typeof id !== "number" || Number.isNaN(id)) {
      setWithdrawError(
        "로그인 정보에 사용자 ID가 없습니다. 다시 로그인한 뒤 시도해 주세요.",
      );
      return;
    }
    setShowWithdrawConfirm(true);
  };

  const handleConfirmWithdraw = async () => {
    const id = stored?.id;
    if (id == null || typeof id !== "number" || Number.isNaN(id)) {
      setShowWithdrawConfirm(false);
      setWithdrawError(
        "로그인 정보에 사용자 ID가 없습니다. 다시 로그인한 뒤 시도해 주세요.",
      );
      return;
    }
    setWithdrawError(null);
    setShowWithdrawConfirm(false);
    try {
      setWithdrawing(true);
      await deleteUser(id);
      clearStoredUser();
      if (typeof window !== "undefined") {
        window.location.replace("/login");
        return;
      }
      navigate("/login", { replace: true });
    } catch (e) {
      setWithdrawError(getErrorMessage(e));
    } finally {
      setWithdrawing(false);
    }
  };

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
      <View id="settings-screen-header">
        <Text id="settings-screen-header-title">설정</Text>
      </View>

      <View style={styles.profileSection}>
        <View style={styles.profileAvatar}>
          <User size={32} color={colors.primary} />
        </View>
        <View style={styles.profileInfo}>
          <Text style={styles.profileName}>
            {stored?.userNickname || "로그인 전"}
          </Text>
        </View>
      </View>

      <View style={styles.settingsGroup}>
        <Text style={styles.groupTitle}>일반</Text>
        <View style={styles.settingsList}>
          <SettingItem
            icon={User}
            title="프로필 설정"
            onPress={() => navigate("/settings/profile")}
          />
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
          <SettingItem
            icon={LogOut}
            title="로그아웃"
            showArrow={false}
            onPress={() => {
              clearStoredUser();
              navigate("/login");
            }}
          />
        </View>
      </View>

      <View style={styles.settingsGroup}>
        <View style={styles.settingsList}>
          <SettingItem
            icon={Trash}
            title="회원 탈퇴"
            onPress={openWithdrawConfirm}
          />
        </View>
      </View>

      {withdrawError ? (
        <Text style={[styles.withdrawMessage, styles.withdrawError]}>
          {withdrawError}
        </Text>
      ) : null}
      {withdrawing ? (
        <Text style={[styles.withdrawMessage, styles.withdrawPending]}>
          탈퇴 처리 중…
        </Text>
      ) : null}

      <Modal
        visible={showWithdrawConfirm}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!withdrawing) setShowWithdrawConfirm(false);
        }}
      >
        <Pressable
          style={styles.confirmModalOverlay}
          onPress={() => {
            if (!withdrawing) setShowWithdrawConfirm(false);
          }}
        >
          <View style={styles.confirmModalCard}>
            <Text style={styles.confirmModalTitle}>회원 탈퇴</Text>
            <Text style={styles.confirmModalBody}>
              정말 탈퇴하시겠습니까?{"\n"}
              탈퇴 후 계정은 복구할 수 없습니다.
            </Text>
            <View style={styles.confirmModalActions}>
              <TouchableOpacity
                style={[styles.confirmModalBtn, styles.confirmModalBtnDanger]}
                onPress={() => void handleConfirmWithdraw()}
                disabled={withdrawing}
                accessibilityRole="button"
              >
                <Text style={styles.confirmModalBtnDangerText}>예</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.confirmModalBtn, styles.confirmModalBtnCancel]}
                onPress={() => setShowWithdrawConfirm(false)}
                disabled={withdrawing}
                accessibilityRole="button"
              >
                <Text style={styles.confirmModalBtnCancelText}>아니오</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Pressable>
      </Modal>

      <Text style={styles.version}>버전 1.0.0</Text>
    </View>
  );
}
