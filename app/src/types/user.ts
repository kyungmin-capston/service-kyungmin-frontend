/** UserController → UserDTO */
export interface UserDTO {
  id: number;
  userName: string;
  userNickname: string;
  profileImage?: string | null;
  userEmail: string | null;
  userPermission: string;
  region: string | null;
  regionDetail: string | null;
  createdAt: string; // LocalDateTime
  updatedAt: string | null; // LocalDateTime
  deletedAt: string | null;
}

/** UserController → UserLoginDTO */
export interface UserLoginDTO {
  userName: string;
  userPassword: string;
}


/** UserController → UserCreateDTO */
export interface UserCreateDTO {
  userName: string;
  userPassword: string;
  userNickname: string;
  userEmail?: string | null;
  region?: string | null;
  regionDetail?: string | null;
}

/** UserController → UserUpdateDTO */
export interface UserUpdateDTO {
  userPassword?: string | null;
  userNickname?: string | null;
  profileImage?: string | null;
  region?: string | null;
  regionDetail?: string | null;
}

/** UserController → UserFindIdRequestDTO */
export interface UserFindIdRequestDTO {
  userEmail: string;
}

/** UserController → UserFindIdResponseDTO */
export interface UserFindIdResponseDTO {
  userName: string;
  createdAt: string; // LocalDateTime
}

/** UserController → UserResetPasswordDTO */
export interface UserResetPasswordRequestDTO {
  userName: string;
  userEmail: string;
  newPassword: string;
}

/** UserController → UserSearchCriteriaDTO */
export interface UserSearchCriteriaDTO {
  userName?: string | null;
  userNickname?: string | null;
  userEmail?: string | null;
  region?: string | null;
  regionDetail?: string | null;
  searchValue?: string | null;
  limit?: number | null;
  offset?: number | null;
}

/** UserController → UserSearchResultDTO */
export interface UserSearchResultDTO {
  users: UserDTO[];
  totalCount: number;
}
