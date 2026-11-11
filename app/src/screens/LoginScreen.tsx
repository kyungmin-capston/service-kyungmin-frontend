import { useState } from "react";
import {
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  View,
} from "react-native";
import { useNavigate } from "react-router";
import axios from "axios";
import { login } from "@/services";
import { setStoredUser } from "@/utils/authStorage";
import { classStyle } from "@/styles/classNames";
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
    return err.response?.statusText || err.message || "로그인에 실패했습니다.";
  }
  if (err instanceof Error) return err.message;
  return "로그인에 실패했습니다.";
}

function Field({
  label,
  ...props
}: { label: string } & React.ComponentProps<typeof TextInput>) {
  const [focused, setFocused] = useState(false);
  return (
    <>
      <View style={classStyle("login-screen__label-row")}>
        <Text style={classStyle("login-screen__label")}>{label}</Text>
      </View>
      <TextInput
        style={classStyle("login-screen__input", focused && "login-screen__input-focused")}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        {...props}
      />
    </>
  );
}

export function LoginScreen() {
  const navigate = useNavigate();
  const [userName, setUserName] = useState("");
  const [userPassword, setUserPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    setErrorMsg(null);
    const name = userName.trim();
    if (!name || !userPassword) {
      setErrorMsg("아이디와 비밀번호를 입력해주세요.");
      return;
    }
    try {
      setSubmitting(true);
      const res = await login({ userName: name, userPassword });
      setStoredUser(res.data);
      navigate("/home", { replace: true });
    } catch (e) {
      setErrorMsg(getErrorMessage(e));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={classStyle("login-screen__container")}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      {/* 헤더 */}
      <View style={classStyle("login-screen-header")}>
        <Text style={classStyle("login-screen-header-emoji")}>🐾</Text>
        <Text style={classStyle("auth-screen-header-title")}>반려동물 커뮤니티</Text>
        <Text style={classStyle("auth-screen-header-subtitle")}>우리 아이들의 이야기를 나눠요</Text>
      </View>

      {/* 입력 카드 */}
      <View style={classStyle("login-screen__card")}>
        <Field
          label="아이디"
          value={userName}
          onChangeText={setUserName}
          placeholder="아이디"
          placeholderTextColor={colors.placeholder}
          autoCapitalize="none"
          autoCorrect={false}
          editable={!submitting}
        />
        <Field
          label="비밀번호"
          value={userPassword}
          onChangeText={setUserPassword}
          placeholder="비밀번호"
          placeholderTextColor={colors.placeholder}
          secureTextEntry
          editable={!submitting}
        />
      </View>

      {errorMsg ? <Text style={classStyle("login-screen__error")}>{errorMsg}</Text> : null}

      <TouchableOpacity
        style={classStyle("login-screen__submit")}
        onPress={handleSubmit}
        disabled={submitting}
      >
        <Text style={classStyle("login-screen__submit-text")}>
          {submitting ? "로그인 중…" : "로그인"}
        </Text>
      </TouchableOpacity>

      {/* 회원가입 */}
      <TouchableOpacity
        style={classStyle("login-screen__signup-button")}
        onPress={() => navigate("/signup")}
        disabled={submitting}
      >
        <Text style={classStyle("login-screen__signup-text")}>아직 계정이 없으신가요? 회원가입</Text>
      </TouchableOpacity>

      {/* 아이디 찾기 / 비밀번호 재설정 */}
      <View style={classStyle("login-screen__link-row")}>
        <TouchableOpacity
          style={classStyle("login-screen__secondary")}
          onPress={() => navigate("/find-id")}
          disabled={submitting}
        >
          <Text style={classStyle("login-screen__secondary-text")}>아이디 찾기</Text>
        </TouchableOpacity>
        <Text style={classStyle("login-screen__divider")}>|</Text>
        <TouchableOpacity
          style={classStyle("login-screen__secondary")}
          onPress={() => navigate("/reset-password")}
          disabled={submitting}
        >
          <Text style={classStyle("login-screen__secondary-text")}>비밀번호 재설정</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}