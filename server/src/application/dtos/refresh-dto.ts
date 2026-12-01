import type { AccessTokenDto } from "./access-token-dto.js";

export interface RefreshRequestDto {
  refreshToken: string;
}

/** A new access token plus the refresh token that replaces the one just used. */
export interface RefreshResponseDto extends AccessTokenDto {
  refreshToken: string;
}
