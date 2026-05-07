import client from "./api/client";
import type {
  UserCreateDTO,
  UserDTO,
  UserFindIdRequestDTO,
  UserFindIdResponseDTO,
  UserLoginDTO,
} from "@/types/user";

/** 로그인 (POST /api/users/login) */
export const login = (body: UserLoginDTO) =>
  client.post<UserDTO>("/api/users/login", body);

/** 회원가입 (POST /api/users/signup) */
export const signup = (body: UserCreateDTO) =>
  client.post<UserDTO>("/api/users/signup", body);

/** 아이디 찾기 (POST /api/users/find-id) */
export const findId = (body: UserFindIdRequestDTO) =>
  client.post<UserFindIdResponseDTO>("/api/users/find-id", body);

export const deleteUser = (id: number) => {
  return client.delete(`/api/users/${id}`);
};