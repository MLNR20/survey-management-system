import type { BaseEntity } from "./base-entity.js";

export interface User extends BaseEntity {
  firstName: string;
  lastName: string;
  email: string;
  /** Password hash, never the plain text password. */
  password: string;
}

export interface NewUser {
  firstName: string;
  lastName: string;
  email: string;
  /** Already hashed. */
  password: string;
}

export interface RefreshToken extends BaseEntity {
  userId: number;
  /** SHA-256 hash of the token; the raw token is only ever sent to the client. */
  tokenHash: string;
  expiresAt: Date;
  revokedAt: Date | null;
  replacedBy: string | null;
  userAgent: string | null;
  ipAddress: string | null;
}

export interface NewRefreshToken {
  userId: number;
  tokenHash: string;
  expiresAt: Date;
  userAgent?: string | null;
  ipAddress?: string | null;
}
