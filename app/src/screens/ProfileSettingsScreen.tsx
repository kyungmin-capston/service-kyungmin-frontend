import { useEffect, useMemo, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
} from "react-native";
import { useNavigate } from "react-router";
import axios from "axios";
import { updateUser } from "@/services";
import { getStoredUser, setStoredUser } from "@/utils/authStorage";
import type { UserUpdateDTO } from "@/types/user";
import { styles } from "@/styles/screens/ProfileSettingsScreen.styles";
import { colors } from "@/styles";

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
    return err.response?.statusText || err.message || "저장에 실패했습니다.";
  }
  if (err instanceof Error) return err.message;
  return "저장에 실패했습니다.";
}

export function ProfileSettingsScreen() {
  const navigate = useNavigate();
  const stored = getStoredUser();

  const [userNickname, setUserNickname] = useState(stored?.userNickname ?? "");
  const [region, setRegion] = useState(stored?.region ?? "");
  const [regionDetail, setRegionDetail] = useState(stored?.regionDetail ?? "");
  const [userPassword, setUserPassword] = useState("");
  const [userPasswordConfirm, setUserPasswordConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!stored) {
      navigate("/login", { replace: true });
    }
  }, [navigate, stored]);

  const canSubmit = useMemo(() => {
    if (!stored?.id) return false;
    if (submitting) return false;
    const nickname = userNickname.trim();
    if (!nickname) return false;
    if ((userPassword || userPasswordConfirm) && userPassword !== userPasswordConfirm) {
      return false;
    }
    return true;
  }, [stored?.id, submitting, userNickname, userPassword, userPasswordConfirm]);

  const handleSubmit = async () => {
    if (!stored?.id) {
      setError("로그인 정보가 없습니다. 다시 로그인해 주세요.");
      return;
    }
    setError(null);

    const nickname = userNickname.trim();
    const r = region.trim();
    const rd = regionDetail.trim();

    if (!nickname) {
      setError("닉네임은 필수입니다.");
      return;
    }
    if ((userPassword || userPasswordConfirm) && userPassword !== userPasswordConfirm) {
      setError("비밀번호가 일치하지 않습니다.");
      return;
    }

    const body: UserUpdateDTO = {
      userNickname: nickname,
      region: r ? r : null,
      regionDetail: rd ? rd : null,
    };
    if (userPassword) {
      body.userPassword = userPassword;
    }

    try {
      setSubmitting(true);
      const res = await updateUser(stored.id, body);
      setStoredUser(res.data);
      navigate("/settings", { replace: true });
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <Text style={styles.title}>프로필 설정</Text>
      <Text style={styles.subtitle}>닉네임/지역 정보를 수정할 수 있습니다.</Text>

      <Text style={styles.label}>닉네임 *</Text>
      <TextInput
        style={styles.input}
        value={userNickname}
        onChangeText={setUserNickname}
        placeholder="닉네임"
        placeholderTextColor={colors.placeholder}
        editable={!submitting}
      />

      <Text style={styles.label}>지역</Text>
      <TextInput
        style={styles.input}
        value={region}
        onChangeText={setRegion}
        placeholder="예) 서울"
        placeholderTextColor={colors.placeholder}
        editable={!submitting}
      />

      <Text style={styles.label}>상세 지역</Text>
      <TextInput
        style={styles.input}
        value={regionDetail}
        onChangeText={setRegionDetail}
        placeholder="예) 강남구"
        placeholderTextColor={colors.placeholder}
        editable={!submitting}
      />

      <Text style={styles.label}>비밀번호 변경 (선택)</Text>
      <TextInput
        style={styles.input}
        value={userPassword}
        onChangeText={setUserPassword}
        placeholder="새 비밀번호"
        placeholderTextColor={colors.placeholder}
        secureTextEntry
        editable={!submitting}
      />

      <Text style={styles.label}>비밀번호 확인</Text>
      <TextInput
        style={styles.input}
        value={userPasswordConfirm}
        onChangeText={setUserPasswordConfirm}
        placeholder="새 비밀번호 확인"
        placeholderTextColor={colors.placeholder}
        secureTextEntry
        editable={!submitting}
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <TouchableOpacity
        style={styles.submit}
        onPress={() => void handleSubmit()}
        disabled={!canSubmit}
      >
        <Text style={styles.submitText}>
          {submitting ? "저장 중…" : "저장"}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.secondary}
        onPress={() => navigate("/settings")}
        disabled={submitting}
      >
        <Text style={styles.secondaryText}>설정으로 돌아가기</Text>
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
}

