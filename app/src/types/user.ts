/** UserController → UserDTO */
export interface UserDTO {
  id: number;
  userName: string;
  userNickname: string;
  userEmail: string;
  userPermission: string;
  region: string;
  regionDetail: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

/** UserController → UserLoginDTO */
export interface UserLoginDTO {
  userName: string;
  userPassword: string;
}
