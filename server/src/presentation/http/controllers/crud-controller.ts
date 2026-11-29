import type { Request, Response } from "express";
import type { ZodType } from "zod";
import type { CrudService } from "../../../application/services/crud-service.js";
import { idParamSchema } from "../schemas/common-schemas.js";

/** Contract consumed by the generic router. */
export interface CrudHandlers {
  list(req: Request, res: Response): Promise<void>;
  get(req: Request, res: Response): Promise<void>;
  create(req: Request, res: Response): Promise<void>;
  update(req: Request, res: Response): Promise<void>;
  remove(req: Request, res: Response): Promise<void>;
}

/** Generic controller: validates the body with the supplied zod schema, then delegates to the service. */
export class CrudController<TEntity extends { id: number }, TInput> implements CrudHandlers {
  constructor(
    private readonly service: CrudService<TEntity, TInput>,
    private readonly bodySchema: ZodType<TInput>,
  ) {}

  list = async (_req: Request, res: Response) => {
    res.json(await this.service.list());
  };

  get = async (req: Request, res: Response) => {
    const { id } = idParamSchema.parse(req.params);
    res.json(await this.service.get(id));
  };

  create = async (req: Request, res: Response) => {
    const input = this.bodySchema.parse(req.body);
    res.status(201).json(await this.service.create(input));
  };

  update = async (req: Request, res: Response) => {
    const { id } = idParamSchema.parse(req.params);
    const input = this.bodySchema.parse(req.body);
    res.json(await this.service.update(id, input));
  };

  remove = async (req: Request, res: Response) => {
    const { id } = idParamSchema.parse(req.params);
    await this.service.remove(id);
    res.status(204).end();
  };
}
