import client from "./api/client";
import type {
  UserCreateDTO,
  UserDTO,
  UserFindIdRequestDTO,
  UserFindIdResponseDTO,
  UserLoginDTO,
  UserResetPasswordRequestDTO,
  UserSearchCriteriaDTO,
  UserSearchResultDTO,
  UserUpdateDTO,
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

/** 비밀번호 재설정 (POST /api/users/reset-password) */
export const resetPassword = (body: UserResetPasswordRequestDTO) =>
  client.post<UserDTO>("/api/users/reset-password", body);

/** 유저 목록 검색 (GET /api/users) */
export const getUsers = (params?: UserSearchCriteriaDTO) =>
  client.get<UserSearchResultDTO>("/api/users", { params });

/** 유저 단건 (GET /api/users/:id) */
export const getUser = (id: number) => client.get<UserDTO>(`/api/users/${id}`);

/** 유저 수정 (PATCH /api/users/{id}) */
export const updateUser = (id: number, body: UserUpdateDTO) =>
  client.patch<UserDTO>(`/api/users/${id}`, body);

/** 회원 탈퇴 (DELETE /api/users/:id) */
export const deleteUser = (id: number) => client.delete(`/api/users/${id}`);