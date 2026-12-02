import type { RequestHandler, Response } from "express";
import type { ZodType } from "zod";

/** The parts of a request a route can validate, checked in this order. */
const LOCATIONS = ["params", "query", "body"] as const;
type Location = (typeof LOCATIONS)[number];

export type RequestSchemas = Partial<Record<Location, ZodType>>;

export interface RequestIssue {
  location: Location;
  /** Field path inside the location, e.g. ["questions", "0", "title"]. */
  path: string[];
  message: string;
}

/** Thrown when any part of the request fails its schema; the error handler answers 400. */
export class RequestValidationError extends Error {
  constructor(readonly issues: RequestIssue[]) {
    super("Invalid request");
    this.name = "RequestValidationError";
  }
}

/** The parsed (trimmed, coerced, defaulted) request parts, as left by `validate`. */
export interface Validated<TParams = unknown, TQuery = unknown, TBody = unknown> {
  params: TParams;
  query: TQuery;
  body: TBody;
}

/**
 * Validation chain for a route: checks params, then query, then body against their zod schemas.
 * Every failing issue is reported at once; on success the parsed values are available through
 * `validated(res)`, so handlers never touch (or re-parse) the raw request.
 *
 *   router.put("/:id", validate({ params: idParamSchema, body: bodySchema }), controller.update);
 */
export function validate(schemas: RequestSchemas): RequestHandler {
  return (req, res, next) => {
    const parsed: Partial<Validated> = {};
    const issues: RequestIssue[] = [];

    for (const location of LOCATIONS) {
      const schema = schemas[location];
      if (!schema) continue;

      const result = schema.safeParse(req[location]);
      if (result.success) {
        parsed[location] = result.data;
      } else {
        for (const issue of result.error.issues) {
          issues.push({ location, path: issue.path.map(String), message: issue.message });
        }
      }
    }

    if (issues.length > 0) throw new RequestValidationError(issues);

    res.locals.validated = parsed;
    next();
  };
}

/**
 * Typed access to what `validate` parsed. The type argument must match the route's schemas
 * (use `z.output<typeof schema>`); parts the route did not validate are `undefined`.
 */
export function validated<T extends Partial<Validated>>(res: Response): T {
  return res.locals.validated as T;
}
