export interface AccessToken {
  token: string;
  /** Lifetime in seconds. */
  expiresIn: number;
}

export interface GeneratedRefreshToken {
  /** Opaque value sent to the client; never stored. */
  token: string;
  /** SHA-256 of the token; this is what gets persisted. */
  hash: string;
  expiresAt: Date;
}

export interface TokenService {
  signAccessToken(user: { id: number; email: string }): Promise<AccessToken>;
  /** Returns the user id; throws UnauthorizedError when invalid or expired. */
  verifyAccessToken(token: string): Promise<{ userId: number }>;
  generateRefreshToken(): GeneratedRefreshToken;
  hashRefreshToken(token: string): string;
}
