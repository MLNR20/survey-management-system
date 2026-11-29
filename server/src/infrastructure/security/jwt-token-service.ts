import { createHash, randomBytes } from "node:crypto";
import { jwtVerify, SignJWT } from "jose";
import type {
  AccessToken,
  GeneratedRefreshToken,
  TokenService,
} from "../../application/ports/token-service.js";
import { UnauthorizedError } from "../../domain/errors.js";

export interface JwtTokenServiceOptions {
  secret: string;
  accessTtlSeconds: number;
  refreshTtlDays: number;
}

const ISSUER = "survey-management-system";

/** Short-lived HS256 JWT access tokens + opaque random refresh tokens (stored hashed). */
export class JwtTokenService implements TokenService {
  private readonly key: Uint8Array;

  constructor(private readonly options: JwtTokenServiceOptions) {
    this.key = new TextEncoder().encode(options.secret);
  }

  async signAccessToken(user: { id: number; email: string }): Promise<AccessToken> {
    const token = await new SignJWT({ email: user.email })
      .setProtectedHeader({ alg: "HS256" })
      .setSubject(String(user.id))
      .setIssuer(ISSUER)
      .setIssuedAt()
      .setExpirationTime(`${this.options.accessTtlSeconds}s`)
      .sign(this.key);
    return { token, expiresIn: this.options.accessTtlSeconds };
  }

  async verifyAccessToken(token: string): Promise<{ userId: number }> {
    try {
      const { payload } = await jwtVerify(token, this.key, { issuer: ISSUER, algorithms: ["HS256"] });
      const userId = Number(payload.sub);
      if (!Number.isInteger(userId)) throw new Error("bad subject");
      return { userId };
    } catch {
      throw new UnauthorizedError("Invalid or expired access token");
    }
  }

  generateRefreshToken(): GeneratedRefreshToken {
    const token = randomBytes(48).toString("base64url");
    const expiresAt = new Date(Date.now() + this.options.refreshTtlDays * 24 * 60 * 60 * 1000);
    return { token, hash: this.hashRefreshToken(token), expiresAt };
  }

  hashRefreshToken(token: string): string {
    return createHash("sha256").update(token).digest("hex");
  }
}
