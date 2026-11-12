import { View, Text, TouchableOpacity, Modal, ScrollView } from "react-native";
import { X } from "lucide-react";
import type { PetDTO } from "@/services/petServices";
import type { SelectedWalkPet } from "@/types/walk";
import { isPetIndexSelected } from "@/types/walk";
import { CroppedImage } from "./CroppedImage";
import { classStyle } from "@/styles/classNames";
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
      <View style={classStyle("walk-screen__pet-modal-overlay")}>
        <View style={classStyle("walk-screen__pet-modal-card")}>
          <View style={classStyle("walk-screen__pet-modal-header")}>
            <Text style={classStyle("walk-screen__pet-modal-title")}>펫을 선택해 주세요</Text>
            <TouchableOpacity onPress={onClose} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <X size={22} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
          <Text style={classStyle("walk-screen__pet-modal-subtitle")}>
            펫을 탭하면 선택/해제됩니다. 여러 마리를 선택할 수 있어요.
          </Text>

          {loading ? (
            <Text style={classStyle("walk-screen__pet-modal-empty")}>펫 목록을 불러오는 중...</Text>
          ) : pets.length === 0 ? (
            <Text style={classStyle("walk-screen__pet-modal-empty")}>
              등록된 반려견이 없습니다. 홈 화면에서 펫을 먼저 등록해 주세요.
            </Text>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={classStyle("walk-screen__pet-modal-grid")}
            >
              {pets.map((pet, index) => {
                const isSelected = isPetIndexSelected(selectedPets, index);
                const imageUrl = petImageUrls[pet.id];
                return (
                  <TouchableOpacity
                    key={`walk-pet-card-${index}`}
                    style={
                      isSelected
                        ? classStyle("walk-screen__pet-modal-item", "walk-screen__pet-modal-item-selected")
                        : classStyle("walk-screen__pet-modal-item")
                    }
                    onPress={() => onTogglePet(pet, index)}
                    activeOpacity={0.8}
                  >
                    <View style={classStyle("walk-screen__pet-modal-image-wrap")}>
                      {imageUrl ? (
                        <CroppedImage
                          src={imageUrl}
                          alt={pet.petName}
                          className="walk-screen__pet-modal-image"
                          crop={pet.petImageCrop}
                        />
                      ) : (
                        <View style={classStyle("walk-screen__pet-modal-image-placeholder")}>
                          <Text style={classStyle("walk-screen__pet-modal-image-placeholder-text")}>🐾</Text>
                        </View>
                      )}
                      {isSelected && (
                        <View style={classStyle("walk-screen__pet-modal-badge")}>
                          <Text style={classStyle("walk-screen__pet-modal-badge-text")}>✓</Text>
                        </View>
                      )}
                    </View>
                    <Text style={classStyle("walk-screen__pet-modal-name")} numberOfLines={1}>
                      {pet.petName}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          )}

          {selectedPets.length > 0 && (
            <View style={classStyle("walk-screen__pet-modal-selected-list")}>
              {selectedPets.map((entry) => (
                <View key={entry.entryId} style={classStyle("walk-screen__pet-modal-selected-chip")}>
                  <Text style={classStyle("walk-screen__pet-modal-selected-chip-text")}>{entry.pet.petName}</Text>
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
            style={classStyle(
              "walk-screen__pet-modal-confirm",
              selectedPets.length === 0 && "walk-screen__pet-modal-confirm-disabled",
            )}
            onPress={onConfirm}
            disabled={selectedPets.length === 0}
          >
            <Text style={classStyle("walk-screen__pet-modal-confirm-text")}>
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
