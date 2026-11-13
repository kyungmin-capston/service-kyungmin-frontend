import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useNavigate } from "react-router";
import axios from "axios";
import { findId } from "@/services";
import type { UserFindIdResponseDTO } from "@/types/user";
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
    return err.response?.statusText || err.message || "아이디 찾기에 실패했습니다.";
  }
  if (err instanceof Error) return err.message;
  return "아이디 찾기에 실패했습니다.";
}

export function FindIdScreen() {
  const navigate = useNavigate();
  const [userEmail, setUserEmail] = useState("");
  const [result, setResult] = useState<UserFindIdResponseDTO | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    setError(null);
    setResult(null);
    const email = userEmail.trim();
    if (!email) {
      setError("이메일을 입력해주세요.");
      return;
    }
    try {
      setSubmitting(true);
      const res = await findId({ userEmail: email });
      setResult(res.data);
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={classStyle("find-id-screen__container")}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <Text style={classStyle("find-id-screen__title")}>아이디 찾기</Text>
      <Text style={classStyle("find-id-screen__subtitle")}>
        가입 시 등록한 이메일로 아이디를 조회합니다.
      </Text>

      <Text style={classStyle("find-id-screen__label")}>이메일</Text>
      <TextInput
        style={classStyle("find-id-screen__input")}
        value={userEmail}
        onChangeText={setUserEmail}
        placeholder="example@email.com"
        placeholderTextColor={colors.placeholder}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="email-address"
        editable={!submitting}
      />

      {error ? <Text style={classStyle("find-id-screen__error")}>올바른 이메일 주소 형식을 입력하세요.</Text> : null}

      {result ? (
        <View style={classStyle("find-id-screen__result-box")}>
          <Text style={classStyle("find-id-screen__result-title")}>조회된 아이디</Text>
          <Text style={classStyle("find-id-screen__result-value")}>{result.userName}</Text>
        </View>
      ) : null}

      <TouchableOpacity
        style={classStyle("find-id-screen__submit")}
        onPress={handleSubmit}
        disabled={submitting}
      >
        <Text style={classStyle("find-id-screen__submit-text")}>
          {submitting ? "조회 중…" : "아이디 찾기"}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={classStyle("find-id-screen__secondary")}
        onPress={() => navigate("/login")}
        disabled={submitting}
      >
        <Text style={classStyle("find-id-screen__secondary-text")}>로그인으로 돌아가기</Text>
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
}

