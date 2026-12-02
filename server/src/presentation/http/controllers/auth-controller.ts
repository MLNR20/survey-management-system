import type { Request, Response } from "express";
import type { LoginRequestDto } from "../../../application/dtos/login-dto.js";
import type { RefreshRequestDto } from "../../../application/dtos/refresh-dto.js";
import type { AuthService, ClientContext } from "../../../application/services/auth-service.js";
import { validated } from "../middleware/validate.js";
import type { RegisterInput } from "../schemas/auth-schemas.js";

const clientContext = (req: Request): ClientContext => ({
  userAgent: req.get("user-agent") ?? null,
  ipAddress: req.ip ?? null,
});

/** Handlers rely on the `validate` middleware in the routes; they never parse the raw request. */
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  register = async (req: Request, res: Response) => {
    const { body } = validated<{ body: RegisterInput }>(res);
    res.status(201).json(await this.auth.register(body, clientContext(req)));
  };

  login = async (req: Request, res: Response) => {
    const { body } = validated<{ body: LoginRequestDto }>(res);
    res.json(await this.auth.login(body, clientContext(req)));
  };

  refresh = async (req: Request, res: Response) => {
    const { body } = validated<{ body: RefreshRequestDto }>(res);
    res.json(await this.auth.refresh(body, clientContext(req)));
  };

  logout = async (_req: Request, res: Response) => {
    const { body } = validated<{ body: RefreshRequestDto }>(res);
    await this.auth.logout(body.refreshToken);
    res.status(204).end();
  };

  me = async (_req: Request, res: Response) => {
    res.json(await this.auth.me(res.locals.userId as number));
  };
}
