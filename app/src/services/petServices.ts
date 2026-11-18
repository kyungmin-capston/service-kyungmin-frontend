import client from "./api/client";
import type { ImageCrop } from "@/types/storage";

export interface PetCreateDTO {
  userId: number;
  petName: string;
  petBirth?: string | null;
  petWeight?: number | null;
  petBreed?: string | null;
  petImage?: string | null;
  petImageCrop?: ImageCrop | null;
  petAllergy?: string | null;
}

export const getDogBreeds = () =>
  client.get<string[]>("/api/dog-breeds");

export interface PetUpdateDTO {
  petName: string;
  petBirth?: string | null;
  petWeight?: number | null;
  petBreed?: string | null;
  petImage?: string | null;
  petImageCrop?: ImageCrop | null;
  petAllergy?: string | null;
}

export interface PetDTO {
  id: number;
  userId: number;
  petName: string;
  petBirth?: string | null;
  petWeight?: number | null;
  petBreed?: string | null;
  petImage?: string | null;
  petImageCrop?: ImageCrop | null;
  petAllergy?: string | null;
}

export const createPet = (body: PetCreateDTO) =>
  client.post<PetDTO>("/api/pets", body);

export const updatePet = (petId: number, body: PetUpdateDTO) =>
  client.put<PetDTO>(`/api/pets/${petId}`, body);

export const getUserPets = (userId: number) =>
  client.get<PetDTO[]>(`/api/pets/user/${userId}`);

export const deletePet = (petId: number) =>
  client.delete(`/api/pets/${petId}`);