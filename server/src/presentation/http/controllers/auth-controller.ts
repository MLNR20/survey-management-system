import type { Request, Response } from "express";
import type { AuthService, ClientContext } from "../../../application/services/auth-service.js";
import { loginSchema, refreshTokenSchema, registerSchema } from "../schemas/auth-schemas.js";

const clientContext = (req: Request): ClientContext => ({
  userAgent: req.get("user-agent") ?? null,
  ipAddress: req.ip ?? null,
});

export class AuthController {
  constructor(private readonly auth: AuthService) {}

  register = async (req: Request, res: Response) => {
    const input = registerSchema.parse(req.body);
    res.status(201).json(await this.auth.register(input, clientContext(req)));
  };

  login = async (req: Request, res: Response) => {
    const input = loginSchema.parse(req.body);
    res.json(await this.auth.login(input, clientContext(req)));
  };

  refresh = async (req: Request, res: Response) => {
    const { refreshToken } = refreshTokenSchema.parse(req.body);
    res.json(await this.auth.refresh(refreshToken, clientContext(req)));
  };

  logout = async (req: Request, res: Response) => {
    const { refreshToken } = refreshTokenSchema.parse(req.body);
    await this.auth.logout(refreshToken);
    res.status(204).end();
  };

  me = async (_req: Request, res: Response) => {
    res.json(await this.auth.me(res.locals.userId as number));
  };
}
