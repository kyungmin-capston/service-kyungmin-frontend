import { Text, TouchableOpacity, View } from "react-native";
import { useNavigate } from "react-router";

export function FindIdScreen() {
  const navigate = useNavigate();

  return (
    <View style={{ flex: 1, padding: 16, justifyContent: "center" }}>
      <Text style={{ fontSize: 22, fontWeight: "700", marginBottom: 12 }}>
        아이디 찾기
      </Text>
      <Text style={{ marginBottom: 24 }}>
        (임시 화면) 이메일/휴대폰 인증 등으로 아이디를 찾는 UI를 여기에 구현하면 됩니다.
      </Text>

      <TouchableOpacity onPress={() => navigate("/login")} style={{ padding: 12 }}>
        <Text style={{ textDecorationLine: "underline" }}>로그인으로 돌아가기</Text>
      </TouchableOpacity>
    </View>
  );
}

