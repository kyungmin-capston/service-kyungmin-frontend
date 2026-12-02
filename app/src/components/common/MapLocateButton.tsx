import { TouchableOpacity } from "react-native";
import { LocateFixed } from "lucide-react";
import { colors } from "@/styles";
import { classStyle } from "@/styles/classNames";

interface MapLocateButtonProps {
  onPress: () => void;
  disabled?: boolean;
}

/** 지도 위에 떠 있는 "현재 위치로 이동" 버튼 (Kakao/Google 지도 공용) */
export function MapLocateButton({ onPress, disabled = false }: MapLocateButtonProps) {
  return (
    <TouchableOpacity
      style={classStyle("map-view__locate-button", disabled && "map-view__locate-button-disabled")}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel="현재 위치로 이동"
    >
      <LocateFixed size={20} color={colors.textPrimary} />
    </TouchableOpacity>
  );
}
