import type { User } from "../../domain/entities/user.js";
import { ConflictError, UnauthorizedError } from "../../domain/errors.js";
import type { RefreshTokenRepository } from "../../domain/repositories/refresh-token-repository.js";
import type { UserRepository } from "../../domain/repositories/user-repository.js";
import type { PasswordHasher } from "../ports/password-hasher.js";
import type { TokenService } from "../ports/token-service.js";

export type PublicUser = Omit<User, "password">;

export interface RegisterInput {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

/** Request metadata stored with a refresh token for auditing. */
export interface ClientContext {
  userAgent?: string | null;
  ipAddress?: string | null;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  tokenType: "Bearer";
  /** Access token lifetime in seconds. */
  expiresIn: number;
}

export interface AuthResult extends AuthTokens {
  user: PublicUser;
}

export interface AuthService {
  register(input: RegisterInput, ctx: ClientContext): Promise<AuthResult>;
  login(input: LoginInput, ctx: ClientContext): Promise<AuthResult>;
  /** Rotates the refresh token: the old one is revoked and a new pair is issued. */
  refresh(refreshToken: string, ctx: ClientContext): Promise<AuthTokens>;
  logout(refreshToken: string): Promise<void>;
  me(userId: number): Promise<PublicUser>;
}

const INVALID_CREDENTIALS = "Invalid email or password";
const INVALID_REFRESH = "Invalid or expired refresh token";

const toPublicUser = ({ password: _password, ...user }: User): PublicUser => user;

export class AuthServiceImpl implements AuthService {
  private dummyHash?: Promise<string>;

  constructor(
    private readonly users: UserRepository,
    private readonly refreshTokens: RefreshTokenRepository,
    private readonly hasher: PasswordHasher,
    private readonly tokens: TokenService,
  ) {}

  async register(input: RegisterInput, ctx: ClientContext): Promise<AuthResult> {
    if (await this.users.findByEmail(input.email)) {
      throw new ConflictError("Email is already registered");
    }
    const user = await this.users.create({
      firstName: input.firstName,
      lastName: input.lastName,
      email: input.email,
      password: await this.hasher.hash(input.password),
    });
    return { user: toPublicUser(user), ...(await this.issueTokens(user, ctx)) };
  }

  async login(input: LoginInput, ctx: ClientContext): Promise<AuthResult> {
    const user = await this.users.findByEmail(input.email);
    // Always run a hash comparison so response time doesn't reveal whether the email exists.
    const hash = user?.password ?? (await (this.dummyHash ??= this.hasher.hash("not-a-real-password")));
    const passwordOk = await this.hasher.verify(input.password, hash);
    if (!user || !passwordOk || !user.isActive) throw new UnauthorizedError(INVALID_CREDENTIALS);

    return { user: toPublicUser(user), ...(await this.issueTokens(user, ctx)) };
  }

  async refresh(refreshToken: string, ctx: ClientContext): Promise<AuthTokens> {
    const stored = await this.refreshTokens.findByHash(this.tokens.hashRefreshToken(refreshToken));
    if (!stored) throw new UnauthorizedError(INVALID_REFRESH);

    if (stored.revokedAt) {
      // A rotated-out token being replayed means it may have been stolen: kill every session.
      await this.refreshTokens.revokeAllForUser(stored.userId);
      throw new UnauthorizedError(INVALID_REFRESH);
    }
    if (!stored.isActive || stored.expiresAt.getTime() <= Date.now()) {
      throw new UnauthorizedError(INVALID_REFRESH);
    }

    const user = await this.users.findById(stored.userId);
    if (!user || !user.isActive) throw new UnauthorizedError(INVALID_REFRESH);

    const next = this.tokens.generateRefreshToken();
    if (!(await this.refreshTokens.revokeIfActive(stored.id, next.hash))) {
      await this.refreshTokens.revokeAllForUser(stored.userId);
      throw new UnauthorizedError(INVALID_REFRESH);
    }
    return this.persistAndSign(user, next, ctx);
  }

  async logout(refreshToken: string): Promise<void> {
    const stored = await this.refreshTokens.findByHash(this.tokens.hashRefreshToken(refreshToken));
    if (stored && !stored.revokedAt) await this.refreshTokens.revokeIfActive(stored.id);
  }

  async me(userId: number): Promise<PublicUser> {
    const user = await this.users.findById(userId);
    if (!user || !user.isActive) throw new UnauthorizedError("Account not found or disabled");
    return toPublicUser(user);
  }

  private issueTokens(user: User, ctx: ClientContext): Promise<AuthTokens> {
    return this.persistAndSign(user, this.tokens.generateRefreshToken(), ctx);
  }

  private async persistAndSign(
    user: User,
    refresh: ReturnType<TokenService["generateRefreshToken"]>,
    ctx: ClientContext,
  ): Promise<AuthTokens> {
    await this.refreshTokens.create({
      userId: user.id,
      tokenHash: refresh.hash,
      expiresAt: refresh.expiresAt,
      userAgent: ctx.userAgent ?? null,
      ipAddress: ctx.ipAddress ?? null,
    });
    const access = await this.tokens.signAccessToken(user);
    return {
      accessToken: access.token,
      refreshToken: refresh.token,
      tokenType: "Bearer",
      expiresIn: access.expiresIn,
    };
  }
}
