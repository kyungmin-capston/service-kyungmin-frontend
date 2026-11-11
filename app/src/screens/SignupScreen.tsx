import { useState, useEffect } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useNavigate } from "react-router";
import axios from "axios";
import { getRegionDetails, getRegions, signup } from "@/services";
import type { RegionDetailDTO, RegionDTO } from "@/types/region";
import { selectWeb, styles } from "@/styles/screens/SignupScreen.styles";
import { colors } from "@/styles";
import { PASSWORD_PLACEHOLDER, validatePassword } from "@/utils/passwordValidation";

function getErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as { message?: string } | string | undefined;
    if (typeof data === "string") return data;
    if (data && typeof data === "object" && "message" in data && data.message) {
      return String(data.message);
    }
    return err.response?.statusText || err.message || "회원가입에 실패했습니다.";
  }
  if (err instanceof Error) return err.message;
  return "회원가입에 실패했습니다.";
}

function Field({
  label,
  required,
  ...props
}: { label: string; required?: boolean } & React.ComponentProps<typeof TextInput>) {
  const [focused, setFocused] = useState(false);
  return (
    <>
      <View style={styles.labelRow}>
        <Text style={styles.label}>{label}</Text>
        {required && (
          <View style={styles.requiredBadge}>
            <Text style={styles.requiredText}>필수</Text>
          </View>
        )}
      </View>
      <TextInput
        style={[styles.input, focused && styles.inputFocused]}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        {...props}
      />
    </>
  );
}

export function SignupScreen() {
  const navigate = useNavigate();
  const [userName, setUserName] = useState("");
  const [userPassword, setUserPassword] = useState("");
  const [userPasswordConfirm, setUserPasswordConfirm] = useState("");
  const [userNickname, setUserNickname] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [region, setRegion] = useState("");
  const [regionDetail, setRegionDetail] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [regionData, setRegionData] = useState<RegionDTO[]>([]);
  const [availableDetails, setAvailableDetails] = useState<RegionDetailDTO[]>(
    [],
  );

  useEffect(() => {
    getRegions()
      .then((res) => {
        console.log("지역 데이터 확인:", res.data);
        setRegionData(res.data);
      })
      .catch((err) => console.error("지역 로딩 에러", err));
  }, []);

  const handleRegionChange = (regionName: string) => {
    setRegion(regionName);
    setRegionDetail(""); 

    const selected = regionData.find((r) => r.regionName === regionName);

    const targetId = selected?.id;

    if (targetId) {
      getRegionDetails(targetId)
        .then((res) => setAvailableDetails(res.data))
        .catch((err) => console.error("상세 지역 에러", err));
    } else {
      setAvailableDetails([]);
    }
  };
  
  const handleSubmit = async () => {
    setErrorMsg(null);
    const name = userName.trim();
    const nickname = userNickname.trim();
    const email = userEmail.trim();
    const r = region.trim();
    const rd = regionDetail.trim();

    // 1. 아이디 검증
    if (!name) {
      setErrorMsg("아이디를 입력해주세요.");
      return;
    }

    // 2. 비밀번호 검증
    const passwordError = validatePassword(userPassword);
    if (passwordError) {
      setErrorMsg(passwordError);
      return;
    }

    // 3. 비밀번호 일치 검증
    if (userPassword !== userPasswordConfirm) {
      setErrorMsg("비밀번호가 일치하지 않습니다.");
      return;
    }

    // 4. 닉네임 검증
    if (!nickname) {
      setErrorMsg("닉네임을 입력해주세요.");
      return;
    }

    // 5. 이메일 필수 및 형식 검증
    if (!email) {
      setErrorMsg("이메일을 입력해주세요.");
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setErrorMsg("올바른 이메일 형식(example@email.com)으로 입력해주세요.");
      return;
    }

    try {
      setSubmitting(true);
      await signup({
        userName: name,
        userPassword,
        userNickname: nickname,
        userEmail: email ? email : null,
        region: r ? r : null,
        regionDetail: rd ? rd : null,
      });
      navigate("/login", { replace: true });
    } catch (e) {
      setErrorMsg(getErrorMessage(e));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* 헤더 */}
        <View id="signup-screen-header">
          <Text id="signup-screen-header-emoji">🐾</Text>
          <Text id="auth-screen-header-title">회원가입</Text>
          <Text id="auth-screen-header-subtitle">필수 항목을 입력하고 가입을 완료하세요.</Text>
        </View>

        {/* 필수 항목 카드 */}
        <View style={styles.card}>
          <Field label="아이디" required value={userName} onChangeText={setUserName}
            placeholder="아이디" placeholderTextColor={colors.placeholder}
            autoCapitalize="none" autoCorrect={false} editable={!submitting} />
          <Field label="비밀번호" required value={userPassword} onChangeText={setUserPassword}
            placeholder={PASSWORD_PLACEHOLDER} placeholderTextColor={colors.placeholder}
            secureTextEntry editable={!submitting} />
          <Field label="비밀번호 확인" required value={userPasswordConfirm} onChangeText={setUserPasswordConfirm}
            placeholder="비밀번호 확인" placeholderTextColor={colors.placeholder}
            secureTextEntry editable={!submitting} />
          <Field label="닉네임" required value={userNickname} onChangeText={setUserNickname}
            placeholder="닉네임" placeholderTextColor={colors.placeholder}
            editable={!submitting} />
          <Field label="이메일" required value={userEmail} onChangeText={setUserEmail}
            placeholder="example@email.com" placeholderTextColor={colors.placeholder}
            autoCapitalize="none" keyboardType="email-address" editable={!submitting} />
          <View style={styles.labelRow}>
            <Text style={styles.label}>지역</Text>
          </View>
          <select
            style={{ 
              ...(styles.input as any), 
              ...(selectWeb as any), 
              width: '100%', 
              outline: 'none',
              backgroundColor: colors.backgroundCream,
              color: region ? '#000' : colors.placeholder 
            }}
            value={region}
            onChange={(e) => handleRegionChange(e.target.value)}
            disabled={submitting}
          >
            <option value="" disabled hidden>예) 서울</option>
            {regionData.map((r) => (
              <option key={r.id} value={r.regionName} style={{ backgroundColor: '#ffffff', color: '#000000' }} >{r.regionName}</option>
            ))}
          </select>
          <View style={styles.labelRow}>
            <Text style={styles.label}>상세 지역</Text>
          </View>
          <select
            style={{ 
              ...(styles.input as any), 
              ...(selectWeb as any), 
              width: '100%', 
              outline: 'none',
              backgroundColor: colors.backgroundCream,
              color: regionDetail ? '#000' : colors.placeholder 
            }}
            value={regionDetail}
            onChange={(e) => setRegionDetail(e.target.value)}
            disabled={submitting || !region}
          >
            <option value="" disabled hidden>
              {region ? "예) 강남구" : "지역을 먼저 선택하세요"}
            </option>
            {availableDetails.map((d) => (
              <option key={d.id} value={d.regionDetailName} style={{ backgroundColor: '#ffffff', color: '#000000' }} >{d.regionDetailName}</option>
            ))}
          </select>
        </View>



        {errorMsg ? <Text style={styles.error}>{errorMsg}</Text> : null}

        <TouchableOpacity style={styles.submit} onPress={handleSubmit} disabled={submitting}>
          <Text style={styles.submitText}>{submitting ? "가입 중…" : "가입 완료하기 🐾"}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.secondary} onPress={() => navigate("/login")} disabled={submitting}>
          <Text style={styles.secondaryText}>로그인으로 돌아가기</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}