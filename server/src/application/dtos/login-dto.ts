import type { User } from "../../domain/entities/user.js";
import type { RefreshResponseDto } from "./refresh-dto.js";

export type PublicUser = Omit<User, "password">;

export interface LoginRequestDto {
  email: string;
  password: string;
}

/** The same token pair a refresh returns, plus the signed-in user. */
export interface LoginResponseDto extends RefreshResponseDto {
  user: PublicUser;
}
