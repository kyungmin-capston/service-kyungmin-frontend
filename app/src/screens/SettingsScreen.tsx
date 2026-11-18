import { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Switch,
  Modal,
  Pressable,
  Image,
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
import { classStyle } from "@/styles/classNames";
import { colors } from "@/styles";
import {
  getStoredUser,
  clearStoredUser,
} from "@/utils/authStorage";
import { deleteUser } from "@/services/userServices";
import { toImageDisplayUrl } from "@/utils/imageUrl";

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
  const profileImageUrl = toImageDisplayUrl(stored?.profileImage);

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
    <TouchableOpacity style={classStyle("settings-screen__setting-item")} onPress={onPress}>
      <View style={classStyle("settings-screen__setting-left")}>
        <Icon size={20} color={colors.textSecondary} />
        <Text style={classStyle("settings-screen__setting-title")}>{title}</Text>
      </View>
      {rightComponent || (showArrow && <ChevronRight size={20} color={colors.textTertiary} />)}
    </TouchableOpacity>
  );

  return (
    <View style={classStyle("settings-screen__container")}>
      <View style={classStyle("settings-screen-header")}>
        <Text style={classStyle("settings-screen-header-title")}>설정</Text>
      </View>

      <View style={classStyle("settings-screen__profile-section")}>
        <View style={classStyle("settings-screen__profile-avatar")}>
          {profileImageUrl ? (
            <Image
              source={{ uri: profileImageUrl }}
              style={classStyle("settings-screen__profile-avatar-image")}
              accessibilityLabel="프로필 사진"
            />
          ) : (
            <User size={32} color={colors.primary} />
          )}
        </View>
        <View style={classStyle("settings-screen__profile-info")}>
          <Text style={classStyle("settings-screen__profile-name")}>
            {stored?.userNickname || "로그인 전"}
          </Text>
        </View>
      </View>

      <View style={classStyle("settings-screen__settings-group")}>
        <Text style={classStyle("settings-screen__group-title")}>일반</Text>
        <View style={classStyle("settings-screen__settings-list")}>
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

      <View style={classStyle("settings-screen__settings-group")}>
        <Text style={classStyle("settings-screen__group-title")}>지원</Text>
        <View style={classStyle("settings-screen__settings-list")}>
          <SettingItem icon={HelpCircle} title="도움말" />
          <SettingItem icon={Info} title="앱 정보" />
        </View>
      </View>

      <View style={classStyle("settings-screen__settings-group")}>
        <View style={classStyle("settings-screen__settings-list")}>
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

      <View style={classStyle("settings-screen__settings-group")}>
        <View style={classStyle("settings-screen__settings-list")}>
          <SettingItem
            icon={Trash}
            title="회원 탈퇴"
            onPress={openWithdrawConfirm}
          />
        </View>
      </View>

      {withdrawError ? (
        <Text style={classStyle("settings-screen__withdraw-message", "settings-screen__withdraw-error")}>
          {withdrawError}
        </Text>
      ) : null}
      {withdrawing ? (
        <Text style={classStyle("settings-screen__withdraw-message", "settings-screen__withdraw-pending")}>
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
          style={classStyle("settings-screen__confirm-modal-overlay")}
          onPress={() => {
            if (!withdrawing) setShowWithdrawConfirm(false);
          }}
        >
          <View style={classStyle("settings-screen__confirm-modal-card")}>
            <Text style={classStyle("settings-screen__confirm-modal-title")}>회원 탈퇴</Text>
            <Text style={classStyle("settings-screen__confirm-modal-body")}>
              정말 탈퇴하시겠습니까?{"\n"}
              탈퇴 후 계정은 복구할 수 없습니다.
            </Text>
            <View style={classStyle("settings-screen__confirm-modal-actions")}>
              <TouchableOpacity
                style={classStyle(
                  "settings-screen__confirm-modal-btn",
                  "settings-screen__confirm-modal-btn-danger",
                )}
                onPress={() => void handleConfirmWithdraw()}
                disabled={withdrawing}
                accessibilityRole="button"
              >
                <Text style={classStyle("settings-screen__confirm-modal-btn-danger-text")}>예</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={classStyle(
                  "settings-screen__confirm-modal-btn",
                  "settings-screen__confirm-modal-btn-cancel",
                )}
                onPress={() => setShowWithdrawConfirm(false)}
                disabled={withdrawing}
                accessibilityRole="button"
              >
                <Text style={classStyle("settings-screen__confirm-modal-btn-cancel-text")}>아니오</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Pressable>
      </Modal>

      <Text style={classStyle("settings-screen__version")}>버전 1.0.0</Text>
    </View>
  );
}
