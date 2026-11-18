import { useEffect, useMemo, useRef, useState } from "react";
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
import { updateUser, getRegions, getRegionDetails } from "@/services";
import { CategorySelect, ImageUploader } from "@/components/common";
import { getStoredUser, setStoredUser } from "@/utils/authStorage";
import type { UserUpdateDTO } from "@/types/user";
import type { UploadedImage } from "@/types/storage";
import type { RegionDetailDTO, RegionDTO } from "@/types/region";
import { classStyle } from "@/styles/classNames";
import { colors } from "@/styles";
import { PASSWORD_PLACEHOLDER, validatePassword } from "@/utils/passwordValidation";
import { objectKeyFromImageValue, toImageDisplayUrl } from "@/utils/imageUrl";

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
  const pendingDetailNameRef = useRef(stored?.regionDetail ?? "");
  const storedProfileImage = stored?.profileImage?.trim() ?? "";
  const storedProfileImageKey = storedProfileImage
    ? objectKeyFromImageValue(storedProfileImage) ?? storedProfileImage
    : null;

  const [userNickname, setUserNickname] = useState(stored?.userNickname ?? "");
  const [profileImages, setProfileImages] = useState<UploadedImage[]>(() =>
    storedProfileImageKey
      ? [{
          objectKey: storedProfileImageKey,
          previewUrl: toImageDisplayUrl(storedProfileImage) ?? storedProfileImage,
        }]
      : [],
  );
  const [userPassword, setUserPassword] = useState("");
  const [userPasswordConfirm, setUserPasswordConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [regions, setRegions] = useState<RegionDTO[]>([]);
  const [details, setDetails] = useState<RegionDetailDTO[]>([]);
  const [selectedRegionId, setSelectedRegionId] = useState<number | null>(null);
  const [selectedDetailId, setSelectedDetailId] = useState<number | null>(null);

  useEffect(() => {
    const user = getStoredUser();
    if (!user?.id) {
      navigate("/login", { replace: true });
      return;
    }

    getRegions()
      .then((res) => {
        const list = res.data ?? [];
        setRegions(list);
        const selected = list.find((r) => r.regionName === user.region);
        if (selected?.id) {
          setSelectedRegionId(selected.id);
        }
      })
      .catch((err) => console.error("지역 로딩 실패", err));
  }, [navigate]);

  useEffect(() => {
    if (!selectedRegionId) {
      setDetails([]);
      setSelectedDetailId(null);
      return;
    }

    getRegionDetails(selectedRegionId)
      .then((res) => {
        const detailList = res.data ?? [];
        setDetails(detailList);
        const pendingDetail = pendingDetailNameRef.current.trim();
        if (pendingDetail) {
          const matched = detailList.find(
            (d) => d.regionDetailName === pendingDetail,
          );
          if (matched?.id) {
            setSelectedDetailId(matched.id);
          }
          pendingDetailNameRef.current = "";
        }
      })
      .catch((err) => console.error("상세 지역 요청 실패", err));
  }, [selectedRegionId]);

  const canSubmit = useMemo(() => {
    if (!stored?.id) return false;
    if (submitting) return false;
    const nickname = userNickname.trim();
    if (!nickname) return false;
    return true;
  }, [stored?.id, submitting, userNickname, userPassword, userPasswordConfirm]);

  const regionOptions = regions
    .filter((r) => r.id != null && r.regionName != null)
    .map((r) => ({ id: r.id!, name: r.regionName! }));

  const detailOptions = details
    .filter((d) => d.id != null && d.regionDetailName != null)
    .map((d) => ({ id: d.id!, name: d.regionDetailName! }));

  const handleSubmit = async () => {
    if (!stored?.id) {
      setError("로그인 정보가 없습니다. 다시 로그인해 주세요.");
      return;
    }
    setError(null);

    const nickname = userNickname.trim();
    const r =
      regions.find((item) => item.id === selectedRegionId)?.regionName?.trim() ??
      "";
    const rd =
      details
        .find((item) => item.id === selectedDetailId)
        ?.regionDetailName?.trim() ?? "";

    if (!nickname) {
      setError("닉네임은 필수입니다.");
      return;
    }
    if ((userPassword || userPasswordConfirm) && userPassword !== userPasswordConfirm) {
      setError("비밀번호가 일치하지 않습니다.");
      return;
    }
    if (userPassword) {
      const passwordError = validatePassword(userPassword);
      if (passwordError) {
        setError(passwordError);
        return;
      }
    }

    const body: UserUpdateDTO = {
      userNickname: nickname,
      region: r ? r : null,
      regionDetail: rd ? rd : null,
    };
    const profileImageKey = profileImages[0]?.objectKey ?? null;
    if (profileImageKey !== storedProfileImageKey) {
      body.profileImage = profileImageKey;
    }
    if (userPassword) {
      body.userPassword = userPassword;
    }

    try {
      setSubmitting(true);
      const res = await updateUser(stored.id, body);
      setStoredUser({
        ...stored,
        ...res.data,
        profileImage:
          res.data.profileImage ??
          (profileImageKey !== storedProfileImageKey
            ? profileImageKey
            : stored.profileImage ?? null),
      });
      navigate("/settings", { replace: true });
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={classStyle("profile-settings-screen__container")}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <Text style={classStyle("profile-settings-screen__title")}>프로필 설정</Text>
      <Text style={classStyle("profile-settings-screen__subtitle")}>닉네임/지역 정보를 수정할 수 있습니다.</Text>

      <Text style={classStyle("profile-settings-screen__label")}>프로필 사진</Text>
      <Text style={classStyle("profile-settings-screen__hint")}>
        사진을 눌러 업로드하거나 변경하고, 원하는 영역으로 크롭할 수 있습니다.
      </Text>
      <ImageUploader
        value={profileImages}
        onChange={setProfileImages}
        maxCount={1}
        cropAspectRatio={1}
        cropToFile
        allowRemove={false}
        disabled={submitting}
      />

      <Text style={classStyle("profile-settings-screen__label")}>닉네임 *</Text>
      <TextInput
        style={classStyle("profile-settings-screen__input")}
        value={userNickname}
        onChangeText={setUserNickname}
        placeholder="닉네임"
        placeholderTextColor={colors.placeholder}
        editable={!submitting}
      />

      <View style={classStyle("profile-settings-screen__select-field")}>
        <CategorySelect
          categories={regionOptions}
          value={selectedRegionId}
          onChange={(id) => {
            pendingDetailNameRef.current = "";
            setSelectedRegionId(id);
            setSelectedDetailId(null);
          }}
          label="지역"
          disabled={submitting}
          variant="inline"
        />
      </View>

      <View style={classStyle("profile-settings-screen__select-field")}>
        <CategorySelect
          categories={detailOptions}
          value={selectedDetailId}
          onChange={setSelectedDetailId}
          label="상세 지역"
          includeAll
          allLabel="선택 안 함"
          disabled={submitting || selectedRegionId == null}
          variant="inline"
        />
      </View>

      <Text style={classStyle("profile-settings-screen__label")}>비밀번호 변경 (선택)</Text>
      <TextInput
        style={classStyle("profile-settings-screen__input")}
        value={userPassword}
        onChangeText={setUserPassword}
        placeholder={PASSWORD_PLACEHOLDER}
        placeholderTextColor={colors.placeholder}
        secureTextEntry
        editable={!submitting}
      />

      <Text style={classStyle("profile-settings-screen__label")}>비밀번호 확인</Text>
      <TextInput
        style={classStyle("profile-settings-screen__input")}
        value={userPasswordConfirm}
        onChangeText={setUserPasswordConfirm}
        placeholder="새 비밀번호 확인"
        placeholderTextColor={colors.placeholder}
        secureTextEntry
        editable={!submitting}
      />

      {error ? <Text style={classStyle("profile-settings-screen__error")}>{error}</Text> : null}

      <TouchableOpacity
        style={classStyle("profile-settings-screen__submit")}
        onPress={() => void handleSubmit()}
        disabled={!canSubmit}
      >
        <Text style={classStyle("profile-settings-screen__submit-text")}>
          {submitting ? "저장 중…" : "저장"}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={classStyle("profile-settings-screen__secondary")}
        onPress={() => navigate("/settings")}
        disabled={submitting}
      >
        <Text style={classStyle("profile-settings-screen__secondary-text")}>설정으로 돌아가기</Text>
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
}

