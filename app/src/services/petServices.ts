import client from "./api/client";

export interface PetCreateDTO {
  userId: number;
  petName: string;
  petBirth?: string | null;
  petWeight?: number | null;
  petImage?: string | null;
  petAllergy?: string | null;
}

export interface PetUpdateDTO {
  petName: string;
  petBirth?: string | null;
  petWeight?: number | null;
  petImage?: string | null;
  petAllergy?: string | null;
}

export interface PetDTO {
  id: number;
  userId: number;
  petName: string;
  petBirth?: string | null;
  petWeight?: number | null;
  petImage?: string | null;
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