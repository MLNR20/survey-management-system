import type { Request, Response } from "express";
import type { PageRequestDto } from "../../../application/dtos/page-dto.js";
import type { PaginationService } from "../../../application/services/pagination-service.js";
import { validated } from "../middleware/validate.js";
import type { PageParams } from "../schemas/page-schemas.js";

export class PageController {
  constructor(private readonly service: PaginationService) {}

  page = async (_req: Request, res: Response) => {
    const { params, query } = validated<{ params: PageParams; query: PageRequestDto }>(res);
    res.json(await this.service.paginate(params.model, query));
  };
}
