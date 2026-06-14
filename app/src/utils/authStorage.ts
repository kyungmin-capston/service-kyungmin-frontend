import constants from "@/constants";
import type { UserDTO } from "@/types/user";

const STORAGE_KEY = "kyungmin_user";

export function getStoredUser(): UserDTO | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as UserDTO;
  } catch {
    return null;
  }
}

export function setStoredUser(user: UserDTO): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
}

export function clearStoredUser(): void {
  localStorage.removeItem(STORAGE_KEY);
}

/** 로그인한 사용자 id, 없으면 .env 기본값 */
export function getCurrentUserId(): number {
  const id = getStoredUser()?.id;
  if (id != null) return id;
  return constants.DEV.USER_ID;
}

export function isAdminUser(): boolean {
  return getStoredUser()?.userPermission?.toUpperCase() === "ADMIN";
}
