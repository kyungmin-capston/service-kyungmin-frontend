import { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  ScrollView,
} from "react-native";
import { ChevronDown } from "lucide-react";
import { colors } from "@/styles";
import { styles } from "@/styles/components/CategorySelect.styles";

export interface CategoryOption {
  id: number;
  name: string;
}

interface CategorySelectProps {
  categories: CategoryOption[];
  value: number | null;
  onChange: (categoryId: number | null) => void;
  disabled?: boolean;
  label?: string;
  /** true면 목록 맨 위에 '전체'(categoryId=null) 추가 */
  includeAll?: boolean;
  allLabel?: string;
  variant?: "default" | "inline";
}

export function CategorySelect({
  categories,
  value,
  onChange,
  disabled = false,
  label = "카테고리",
  includeAll = false,
  allLabel = "전체",
  variant = "default",
}: CategorySelectProps) {
  const [open, setOpen] = useState(false);

  const selected =
    value != null ? categories.find((c) => c.id === value) : undefined;
  const displayName =
    includeAll && value == null
      ? allLabel
      : (selected?.name ?? (categories.length ? "선택" : "불러오는 중..."));

  const handleSelect = (id: number | null) => {
    onChange(id);
    setOpen(false);
  };

  const rowStyle = variant === "inline" ? styles.rowInline : styles.row;

  return (
    <>
      <TouchableOpacity
        style={[rowStyle, disabled && styles.rowDisabled]}
        onPress={() => !disabled && setOpen(true)}
        disabled={disabled || (!includeAll && categories.length === 0)}
        activeOpacity={0.7}
      >
        <Text style={styles.label}>{label}</Text>
        <View style={styles.value}>
          <Text
            style={
              selected || (includeAll && value == null)
                ? styles.valueText
                : styles.placeholderText
            }
            numberOfLines={1}
          >
            {displayName}
          </Text>
          <ChevronDown size={20} color={colors.textTertiary} />
        </View>
      </TouchableOpacity>

      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setOpen(false)}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{label} 선택</Text>
            <ScrollView style={styles.modalList}>
              {includeAll && (
                <TouchableOpacity
                  style={[
                    styles.modalItem,
                    value == null && styles.modalItemSelected,
                  ]}
                  onPress={() => handleSelect(null)}
                >
                  <Text
                    style={[
                      styles.modalItemText,
                      value == null && styles.modalItemTextSelected,
                    ]}
                  >
                    {allLabel}
                  </Text>
                </TouchableOpacity>
              )}
              {categories.map((category) => {
                const isSelected = category.id === value;
                return (
                  <TouchableOpacity
                    key={category.id}
                    style={[
                      styles.modalItem,
                      isSelected && styles.modalItemSelected,
                    ]}
                    onPress={() => handleSelect(category.id)}
                  >
                    <Text
                      style={[
                        styles.modalItemText,
                        isSelected && styles.modalItemTextSelected,
                      ]}
                    >
                      {category.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
}
