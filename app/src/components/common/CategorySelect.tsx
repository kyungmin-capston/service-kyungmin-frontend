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
import { classStyle } from "@/styles/classNames";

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
  showLabel?: boolean;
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
  showLabel = true,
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

  const rowStyle = variant === "inline" ? classStyle("category-select__row-inline") : classStyle("category-select__row");

  return (
    <>
      <TouchableOpacity
        style={[classStyle(disabled && "category-select__row-disabled"), rowStyle]}
        onPress={() => !disabled && setOpen(true)}
        disabled={disabled || (!includeAll && categories.length === 0)}
        activeOpacity={0.7}
      >
        {showLabel ? <Text style={classStyle("category-select__label")}>{label}</Text> : null}
        <View style={classStyle(
          "category-select__value",
          !showLabel && "category-select__value-no-label",
        )}>
          <Text
            style={classStyle(selected || (includeAll && value == null) ? "category-select__value-text" : "category-select__placeholder-text")}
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
          style={classStyle("category-select__modal-overlay")}
          activeOpacity={1}
          onPress={() => setOpen(false)}
        >
          <View style={classStyle("category-select__modal-content")}>
            <Text style={classStyle("category-select__modal-title")}>{label} 선택</Text>
            <ScrollView style={classStyle("category-select__modal-list")}>
              {includeAll && (
                <TouchableOpacity
                  style={classStyle(
                    "category-select__modal-item",
                    value == null && "category-select__modal-item-selected",
                  )}
                  onPress={() => handleSelect(null)}
                >
                  <Text
                    style={classStyle(
                      "category-select__modal-item-text",
                      value == null && "category-select__modal-item-text-selected",
                    )}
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
                    style={classStyle(
                      "category-select__modal-item",
                      isSelected && "category-select__modal-item-selected",
                    )}
                    onPress={() => handleSelect(category.id)}
                  >
                    <Text
                      style={classStyle(
                        "category-select__modal-item-text",
                        isSelected && "category-select__modal-item-text-selected",
                      )}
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
