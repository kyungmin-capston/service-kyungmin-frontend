import type { CSSProperties } from "react";
import { View, Text, TouchableOpacity, Modal, ScrollView } from "react-native";
import { X } from "lucide-react";
import type { PetDTO } from "@/services/petServices";
import type { SelectedWalkPet } from "@/types/walk";
import { isPetIndexSelected } from "@/types/walk";
import { ImageWithFallback } from "@/components/figma/ImageWithFallback";
import { styles } from "@/styles/screens/WalkScreen.styles";
import { colors } from "@/styles";

interface WalkPetSelectModalProps {
  visible: boolean;
  pets: PetDTO[];
  petImageUrls: Record<number, string>;
  selectedPets: SelectedWalkPet[];
  loading?: boolean;
  onTogglePet: (pet: PetDTO, petIndex: number) => void;
  onRemoveSelected: (entryId: string) => void;
  onConfirm: () => void;
  onClose: () => void;
}

export function WalkPetSelectModal({
  visible,
  pets,
  petImageUrls,
  selectedPets,
  loading = false,
  onTogglePet,
  onRemoveSelected,
  onConfirm,
  onClose,
}: WalkPetSelectModalProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.petModalOverlay}>
        <View style={styles.petModalCard}>
          <View style={styles.petModalHeader}>
            <Text style={styles.petModalTitle}>펫을 선택해 주세요</Text>
            <TouchableOpacity onPress={onClose} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <X size={22} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
          <Text style={styles.petModalSubtitle}>
            펫을 탭하면 선택/해제됩니다. 여러 마리를 선택할 수 있어요.
          </Text>

          {loading ? (
            <Text style={styles.petModalEmpty}>펫 목록을 불러오는 중...</Text>
          ) : pets.length === 0 ? (
            <Text style={styles.petModalEmpty}>
              등록된 반려견이 없습니다. 홈 화면에서 펫을 먼저 등록해 주세요.
            </Text>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.petModalGrid}
            >
              {pets.map((pet, index) => {
                const isSelected = isPetIndexSelected(selectedPets, index);
                const imageUrl = petImageUrls[pet.id];
                return (
                  <TouchableOpacity
                    key={`walk-pet-card-${index}`}
                    style={
                      isSelected
                        ? [styles.petModalItem, styles.petModalItemSelected]
                        : styles.petModalItem
                    }
                    onPress={() => onTogglePet(pet, index)}
                    activeOpacity={0.8}
                  >
                    <View style={styles.petModalImageWrap}>
                      {imageUrl ? (
                        <ImageWithFallback
                          src={imageUrl}
                          alt={pet.petName}
                          style={styles.petModalImage as CSSProperties}
                        />
                      ) : (
                        <View style={styles.petModalImagePlaceholder}>
                          <Text style={styles.petModalImagePlaceholderText}>🐾</Text>
                        </View>
                      )}
                      {isSelected && (
                        <View style={styles.petModalBadge}>
                          <Text style={styles.petModalBadgeText}>✓</Text>
                        </View>
                      )}
                    </View>
                    <Text style={styles.petModalName} numberOfLines={1}>
                      {pet.petName}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          )}

          {selectedPets.length > 0 && (
            <View style={styles.petModalSelectedList}>
              {selectedPets.map((entry) => (
                <View key={entry.entryId} style={styles.petModalSelectedChip}>
                  <Text style={styles.petModalSelectedChipText}>{entry.pet.petName}</Text>
                  <TouchableOpacity
                    onPress={() => onRemoveSelected(entry.entryId)}
                    hitSlop={8}
                  >
                    <X size={14} color={colors.textSecondary} />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}

          <TouchableOpacity
            style={[
              styles.petModalConfirm,
              selectedPets.length === 0 && styles.petModalConfirmDisabled,
            ]}
            onPress={onConfirm}
            disabled={selectedPets.length === 0}
          >
            <Text style={styles.petModalConfirmText}>
              {selectedPets.length > 0
                ? `${selectedPets.length}마리 선택 완료`
                : "펫을 선택해 주세요"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}
