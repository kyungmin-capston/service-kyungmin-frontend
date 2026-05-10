import { useState, useEffect } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
} from "react-native";
import { useNavigate } from "react-router";
import axios from "axios";
import { signup } from "@/services";
import { styles } from "@/styles/screens/SignupScreen.styles";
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
    return err.response?.statusText || err.message || "회원가입에 실패했습니다.";
  }
  if (err instanceof Error) return err.message;
  return "회원가입에 실패했습니다.";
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
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [regionData, setRegionData] = useState<any[]>([]); 
  const [availableDetails, setAvailableDetails] = useState<any[]>([]);

  useEffect(() => {
    axios.get("http://localhost:8080/api/regions")
      .then(res => {
        console.log("지역 데이터 확인:", res.data); // 데이터가 어떻게 오는지 콘솔에 찍어보세요
        setRegionData(res.data);
      })
      .catch(err => console.error("지역 로딩 에러", err));
  }, []);

  const handleRegionChange = (regionName: string) => {
    setRegion(regionName);
    setRegionDetail(""); 

    // 이름으로 찾되, 대소문자나 형식이 달라도 찾을 수 있게 처리
    const selected = regionData.find(r => (r.regionName || r.name) === regionName);
    
    // 만약 id가 아니라 regionId 등으로 올 경우를 대비
    const targetId = selected?.id || selected?.regionId;

    if (targetId) {
      axios.get(`http://localhost:8080/api/regions/${targetId}/details`)
        .then(res => setAvailableDetails(res.data))
        .catch(err => console.error("상세 지역 에러", err));
    } else {
      setAvailableDetails([]);
    }
  };
  
  const handleSubmit = async () => {
    setError(null);
    const name = userName.trim();
    const nickname = userNickname.trim();
    const email = userEmail.trim();
    const r = region.trim();
    const rd = regionDetail.trim();

    if (!name || !userPassword || !nickname) {
      setError("아이디/비밀번호/닉네임은 필수입니다.");
      return;
    }
    if (userPassword !== userPasswordConfirm) {
      setError("비밀번호가 일치하지 않습니다.");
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
      <Text style={styles.title}>회원가입</Text>
      <Text style={styles.subtitle}>필수 항목을 입력하고 가입을 완료하세요.</Text>

      <Text style={styles.label}>아이디 *</Text>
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

      <Text style={styles.label}>비밀번호 *</Text>
      <TextInput
        style={styles.input}
        value={userPassword}
        onChangeText={setUserPassword}
        placeholder="비밀번호"
        placeholderTextColor={colors.placeholder}
        secureTextEntry
        editable={!submitting}
      />

      <Text style={styles.label}>비밀번호 확인 *</Text>
      <TextInput
        style={styles.input}
        value={userPasswordConfirm}
        onChangeText={setUserPasswordConfirm}
        placeholder="비밀번호 확인"
        placeholderTextColor={colors.placeholder}
        secureTextEntry
        editable={!submitting}
      />

      <Text style={styles.label}>닉네임 *</Text>
      <TextInput
        style={styles.input}
        value={userNickname}
        onChangeText={setUserNickname}
        placeholder="닉네임"
        placeholderTextColor={colors.placeholder}
        editable={!submitting}
      />

      <Text style={styles.label}>이메일</Text>
      <TextInput
        style={styles.input}
        value={userEmail}
        onChangeText={setUserEmail}
        placeholder="example@email.com"
        placeholderTextColor={colors.placeholder}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="email-address"
        editable={!submitting}
      />

      <Text style={styles.label}>지역</Text>
      <select
        style={{ ...styles.input, width: '100%', height: 48 } as any}
        value={region}
        onChange={(e) => handleRegionChange(e.target.value)}
      >
        <option value="">지역 선택</option>
        {regionData && regionData.length > 0 && regionData.map((r, index) => (
          <option key={index} value={r.regionName || r.name}>
            {r.regionName || r.name}
          </option>
        ))}
      </select>

      <Text style={styles.label}>상세 지역</Text>
      <select
        style={{ ...styles.input, width: '100%', height: 48 } as any}
        value={regionDetail}
        onChange={(e) => setRegionDetail(e.target.value)}
        disabled={!region}
      >
        <option value="">상세 지역 선택</option>
        {availableDetails && availableDetails.length > 0 && availableDetails.map((d, index) => (
          <option key={index} value={d.regionDetailName || d.name}>
            {d.regionDetailName || d.name}
          </option>
        ))}
      </select>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <TouchableOpacity
        style={styles.submit}
        onPress={handleSubmit}
        disabled={submitting}
      >
        <Text style={styles.submitText}>
          {submitting ? "가입 중…" : "회원가입"}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.secondary}
        onPress={() => navigate("/login")}
        disabled={submitting}
      >
        <Text style={styles.secondaryText}>로그인으로 돌아가기</Text>
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
}

