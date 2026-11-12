import { useState, useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity, TextInput } from "react-native";
import { useNavigate } from "react-router";
import { classStyle } from "@/styles/classNames";
import { colors } from "@/styles";
import { createCommunity, getRegions, getRegionDetails } from "@/services";
import { getCurrentUserId } from "@/utils/authStorage";
import type { RegionDTO, RegionDetailDTO } from "@/types/region";
import { CategorySelect, ImageUploader } from "@/components/common";
import type { UploadedImage } from "@/types/storage";

export function CreateGroupScreen() {
  const navigate = useNavigate();

  const [communityName, setCommunityName] = useState("");
  const [simpleIntroduce, setSimpleIntroduce] = useState("");
  const [introduce, setIntroduce] = useState("");
  const [uploadedImage, setUploadedImage] = useState<UploadedImage[]>([]);
  const [submitting, setSubmitting] = useState(false);

  // 지역
  const [regions, setRegions] = useState<RegionDTO[]>([]);
  const [details, setDetails] = useState<RegionDetailDTO[]>([]);
  const [selectedRegionId, setSelectedRegionId] = useState<number | null>(null);
  const [selectedDetailId, setSelectedDetailId] = useState<number | null>(null);

  useEffect(() => {
    getRegions().then((r) => setRegions(r.data ?? [])).catch(() => {});
  }, []);

  useEffect(() => {
    if (!selectedRegionId) { setDetails([]); setSelectedDetailId(null); return; }
    getRegionDetails(selectedRegionId).then((r) => setDetails(r.data ?? [])).catch(() => {});
  }, [selectedRegionId]);

  // CategorySelect 형식에 맞게 변환
  const regionOptions = regions
    .filter((r) => r.id != null && r.regionName != null)
    .map((r) => ({ id: r.id!, name: r.regionName! }));

  const detailOptions = details
    .filter((d) => d.id != null && d.regionDetailName != null)
    .map((d) => ({ id: d.id!, name: d.regionDetailName! }));

  const handleSubmit = async () => {
    if (!communityName.trim()) {
      alert("모임 이름을 입력해주세요.");
      return;
    }
    if (!simpleIntroduce.trim()) {
      alert("모임 간단 소개를 입력해주세요.");
      return;
    }
    if (!selectedRegionId) {
      alert("지역을 선택해주세요.");
      return;
    }
    try {
      setSubmitting(true);
      await createCommunity({
        communityName: communityName.trim(),
        regionId: selectedRegionId,
        regionDetailId: selectedDetailId ?? null,
        simpleIntroduce: simpleIntroduce.trim(),
        introduce: introduce.trim(),
        userId: getCurrentUserId(),
        imageUrl: uploadedImage[0]?.objectKey ?? null,
        imageCrop: uploadedImage[0]?.cropRect ?? null,
      });
      navigate("/groups");
    } catch {
      alert("모임 생성에 실패했습니다.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={classStyle("create-group-screen__container")}>
      {/* 헤더 */}
      <View style={classStyle("create-group-screen-header")}>
        <Text style={classStyle("create-group-header-title")}>새로운 모임 만들기</Text>
      </View>

      <ScrollView style={classStyle("create-group-screen__scroll-container")}>
        {/* 지역 선택 - 처음부터 나란히 */}
        <View style={classStyle("create-group-screen__location-row")}>
        <View style={classStyle("create-group-screen__location-field")}>
          <CategorySelect
            categories={regionOptions}
            value={selectedRegionId}
            onChange={(id) => {
              setSelectedRegionId(id);
              setSelectedDetailId(null);
            }}
            label="지역"
            disabled={submitting}
            variant="inline"
          />
        </View>
        <View style={classStyle("create-group-screen__location-field")}>
        <CategorySelect
          categories={detailOptions}
          value={selectedDetailId}
          onChange={(id) => setSelectedDetailId(id)}
          label="구/군"
          includeAll
          allLabel="전체"
          disabled={submitting}
          variant="inline"
        />
      </View>
    </View>
        {/* 모임 이미지 */}
        <View style={classStyle("create-group-screen__input-section")}>
          <Text style={classStyle("create-group-screen__input-label")}>모임 이미지</Text>
          <ImageUploader
            value={uploadedImage}
            onChange={(imgs) => setUploadedImage(imgs.slice(0, 1))}
            maxCount={1}
            cropAspectRatio={3 / 2}
          />
        </View>

        {/* 모임 이름 */}
        <View style={classStyle("create-group-screen__input-section")}>
          <Text style={classStyle("create-group-screen__input-label")}>모임 이름 *</Text>
          <TextInput
            style={classStyle("create-group-screen__input-box")}
            placeholder="모임 이름을 입력하세요"
            placeholderTextColor={colors.placeholder}
            value={communityName}
            onChangeText={setCommunityName}
            editable={!submitting}
          />
        </View>

        {/* 간단 소개 */}
        <View style={classStyle("create-group-screen__input-section")}>
          <Text style={classStyle("create-group-screen__input-label")}>모임 간단 소개 *</Text>
          <TextInput
            style={classStyle("create-group-screen__input-box")}
            placeholder="한 줄로 모임을 소개해주세요"
            placeholderTextColor={colors.placeholder}
            value={simpleIntroduce}
            onChangeText={setSimpleIntroduce}
            editable={!submitting}
          />
        </View>

        {/* 소개글 */}
        <View style={classStyle("create-group-screen__input-section")}>
          <Text style={classStyle("create-group-screen__input-label")}>모임 소개글</Text>
          <TextInput
            style={classStyle("create-group-screen__text-area")}
            placeholder="모임을 자세히 소개해주세요 (선택사항)"
            placeholderTextColor={colors.placeholder}
            value={introduce}
            onChangeText={setIntroduce}
            multiline
            textAlignVertical="top"
            editable={!submitting}
          />
        </View>
      </ScrollView>

      {/* 하단 버튼 */}
      <View style={classStyle("create-group-screen__actions-container")}>
        <TouchableOpacity
          style={classStyle("create-group-screen__cancel-button")}
          onPress={() => navigate("/groups")}
          disabled={submitting}
        >
          <Text style={classStyle("create-group-screen__cancel-button-text")}>취소</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={classStyle("create-group-screen__submit-button")}
          onPress={handleSubmit}
          disabled={submitting}
        >
          <Text style={classStyle("create-group-screen__submit-button-text")}>
            {submitting ? "생성 중..." : "확인"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}