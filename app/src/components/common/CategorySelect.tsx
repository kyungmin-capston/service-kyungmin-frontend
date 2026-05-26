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
  value: number;
  onChange: (categoryId: number) => void;
  disabled?: boolean;
  label?: string;
}

export function CategorySelect({
  categories,
  value,
  onChange,
  disabled = false,
  label = "카테고리",
}: CategorySelectProps) {
  const [open, setOpen] = useState(false);

  const selected = categories.find((c) => c.id === value);
  const displayName = selected?.name ?? (categories.length ? "선택" : "불러오는 중...");

  const handleSelect = (id: number) => {
    onChange(id);
    setOpen(false);
  };

  return (
    <>
      <TouchableOpacity
        style={[styles.row, disabled && styles.rowDisabled]}
        onPress={() => !disabled && categories.length > 0 && setOpen(true)}
        disabled={disabled || categories.length === 0}
        activeOpacity={0.7}
      >
        <Text style={styles.label}>{label}</Text>
        <View style={styles.value}>
          <Text
            style={selected ? styles.valueText : styles.placeholderText}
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
