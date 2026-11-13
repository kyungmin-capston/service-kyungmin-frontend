import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
} from "react-native";
import { useNavigate } from "react-router";
import axios from "axios";
import { resetPassword } from "@/services";
import { classStyle } from "@/styles/classNames";
import { colors } from "@/styles";
import { PASSWORD_PLACEHOLDER, validatePassword } from "@/utils/passwordValidation";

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
    return (
      err.response?.statusText || err.message || "비밀번호 재설정에 실패했습니다."
    );
  }
  if (err instanceof Error) return err.message;
  return "비밀번호 재설정에 실패했습니다.";
}

export function ResetPasswordScreen() {
  const navigate = useNavigate();
  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newPasswordConfirm, setNewPasswordConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    setError(null);
    const name = userName.trim();
    const email = userEmail.trim();

    if (!name || !email || !newPassword) {
      setError("아이디/이메일/새 비밀번호를 입력해주세요.");
      return;
    }
    if (!email.includes("@")) {
      setError("올바른 이메일 형식(@ 포함)을 입력해주세요.");
      return;
    }
    const passwordError = validatePassword(newPassword);
    if (passwordError) {
      setError(passwordError);
      return;
    }
    if (newPassword !== newPasswordConfirm) {
      setError("새 비밀번호가 일치하지 않습니다.");
      return;
    }

    try {
      setSubmitting(true);
      await resetPassword({ userName: name, userEmail: email, newPassword });
      navigate("/login", { replace: true });
    } catch (e) {
      if(axios.isAxiosError(e) && e.response?.status === 400) {
        setError("입력하신 정보가 일치하지 않거나 형식에 맞지 않습니다.");
      } else {
        setError(getErrorMessage(e));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={classStyle("reset-password-screen__container")}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <Text style={classStyle("reset-password-screen__title")}>비밀번호 재설정</Text>
      <Text style={classStyle("reset-password-screen__subtitle")}>
        가입한 아이디와 이메일을 입력한 뒤 새 비밀번호를 설정하세요.
      </Text>

      <Text style={classStyle("reset-password-screen__label")}>아이디</Text>
      <TextInput
        style={classStyle("reset-password-screen__input")}
        value={userName}
        onChangeText={setUserName}
        placeholder="아이디"
        placeholderTextColor={colors.placeholder}
        autoCapitalize="none"
        autoCorrect={false}
        editable={!submitting}
      />

      <Text style={classStyle("reset-password-screen__label")}>이메일</Text>
      <TextInput
        style={classStyle("reset-password-screen__input")}
        value={userEmail}
        onChangeText={setUserEmail}
        placeholder="example@email.com"
        placeholderTextColor={colors.placeholder}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="email-address"
        editable={!submitting}
      />

      <Text style={classStyle("reset-password-screen__label")}>새 비밀번호</Text>
      <TextInput
        style={classStyle("reset-password-screen__input")}
        value={newPassword}
        onChangeText={setNewPassword}
        placeholder={PASSWORD_PLACEHOLDER}
        placeholderTextColor={colors.placeholder}
        secureTextEntry
        editable={!submitting}
      />

      <Text style={classStyle("reset-password-screen__label")}>새 비밀번호 확인</Text>
      <TextInput
        style={classStyle("reset-password-screen__input")}
        value={newPasswordConfirm}
        onChangeText={setNewPasswordConfirm}
        placeholder="새 비밀번호 확인"
        placeholderTextColor={colors.placeholder}
        secureTextEntry
        editable={!submitting}
      />

      {error ? <Text style={classStyle("reset-password-screen__error")}>{error}</Text> : null}

      <TouchableOpacity
        style={classStyle("reset-password-screen__submit")}
        onPress={handleSubmit}
        disabled={submitting}
      >
        <Text style={classStyle("reset-password-screen__submit-text")}>
          {submitting ? "저장 중…" : "비밀번호 재설정"}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={classStyle("reset-password-screen__secondary")}
        onPress={() => navigate("/login")}
        disabled={submitting}
      >
        <Text style={classStyle("reset-password-screen__secondary-text")}>로그인으로 돌아가기</Text>
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
}

