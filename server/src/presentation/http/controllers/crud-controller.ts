import type { Request, Response } from "express";
import type { CrudService } from "../../../application/services/crud-service.js";
import { validated } from "../middleware/validate.js";
import type { IdParams } from "../schemas/common-schemas.js";

/** Contract consumed by the generic router. */
export interface CrudHandlers {
  list(req: Request, res: Response): Promise<void>;
  get(req: Request, res: Response): Promise<void>;
  create(req: Request, res: Response): Promise<void>;
  update(req: Request, res: Response): Promise<void>;
  remove(req: Request, res: Response): Promise<void>;
}

/**
 * Generic controller. It trusts that the `validate` middleware in front of each route already
 * checked the params and body, and only delegates to the service.
 */
export class CrudController<TEntity extends { id: number }, TInput> implements CrudHandlers {
  constructor(private readonly service: CrudService<TEntity, TInput>) {}

  list = async (_req: Request, res: Response) => {
    res.json(await this.service.list());
  };

  get = async (_req: Request, res: Response) => {
    const { params } = validated<{ params: IdParams }>(res);
    res.json(await this.service.get(params.id));
  };

  create = async (_req: Request, res: Response) => {
    const { body } = validated<{ body: TInput }>(res);
    res.status(201).json(await this.service.create(body));
  };

  update = async (_req: Request, res: Response) => {
    const { params, body } = validated<{ params: IdParams; body: TInput }>(res);
    res.json(await this.service.update(params.id, body));
  };

  remove = async (_req: Request, res: Response) => {
    const { params } = validated<{ params: IdParams }>(res);
    await this.service.remove(params.id);
    res.status(204).end();
  };
}
