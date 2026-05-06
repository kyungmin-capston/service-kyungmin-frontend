import { useState } from "react";
import {
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useNavigate } from "react-router";
import axios from "axios";
import { login } from "@/services";
import { setStoredUser } from "@/utils/authStorage";
import { styles } from "@/styles/screens/LoginScreen.styles";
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

export function LoginScreen() {
  const navigate = useNavigate();
  const [userName, setUserName] = useState("");
  const [userPassword, setUserPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    setError(null);
    const name = userName.trim();
    if (!name || !userPassword) {
      setError("아이디와 비밀번호를 입력해주세요.");
      return;
    }
    try {
      setSubmitting(true);
      const res = await login({ userName: name, userPassword });
      setStoredUser(res.data);
      navigate("/home", { replace: true });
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
      <Text style={styles.title}>반려동물 커뮤니티</Text>

      <Text style={styles.label}>아이디</Text>
      <TextInput
        style={styles.input}
        value={userName}
        onChangeText={setUserName}
        placeholder="아이디"
        placeholderTextColor={colors.placeholder}
        autoCapitalize="none"
        autoCorrect={false}
        editable={!submitting}
      />

      <Text style={styles.label}>비밀번호</Text>
      <TextInput
        style={styles.input}
        value={userPassword}
        onChangeText={setUserPassword}
        placeholder="비밀번호"
        placeholderTextColor={colors.placeholder}
        secureTextEntry
        editable={!submitting}
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <TouchableOpacity
        style={styles.submit}
        onPress={handleSubmit}
        disabled={submitting}
      >
        <Text style={styles.submitText}>
          {submitting ? "로그인 중…" : "로그인"}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.secondary}
        onPress={() => navigate("/signup")}
        disabled={submitting}
      >
        <Text style={styles.secondaryText}>회원가입</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.secondary, { marginTop: 0 }]}
        onPress={() => navigate("/find-id")}
        disabled={submitting}
      >
        <Text style={styles.secondaryText}>아이디 찾기</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.secondary, { marginTop: 0 }]}
        onPress={() => navigate("/reset-password")}
        disabled={submitting}
      >
        <Text style={styles.secondaryText}>비밀번호 재설정</Text>
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
}
