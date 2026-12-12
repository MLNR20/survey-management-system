import type { Request, Response } from "express";
import type { CountService } from "../../../application/services/count-service.js";
import { validated } from "../middleware/validate.js";
import type { CountParams } from "../schemas/count-schemas.js";

export class CountController {
  constructor(private readonly service: CountService) {}

  count = async (_req: Request, res: Response) => {
    const { params } = validated<{ params: CountParams }>(res);
    res.json({ count: await this.service.count(params.model) });
  };
}
