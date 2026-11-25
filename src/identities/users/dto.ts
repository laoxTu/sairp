export interface UserDtoBase {
  email: string;
  name: string | null;
  avatar: string | null;
}

export interface UserListDto extends UserDtoBase {}

export interface UserTokenDto extends UserDtoBase {
  grantedList: string[];
}
