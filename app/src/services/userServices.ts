import client from "./api/client";
import type { UserDTO, UserLoginDTO } from "@/types/user";

/** 로그인 (POST /api/users/login) */
export const login = (body: UserLoginDTO) =>
  client.post<UserDTO>("/api/users/login", body);

export const deleteUser = (id: number) => {
  return client.delete(`/api/users/${id}`);
}