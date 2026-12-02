import type { ErrorRequestHandler } from "express";
import { ConflictError, NotFoundError, UnauthorizedError, ValidationError } from "../../../domain/errors.js";
import { RequestValidationError } from "./validate.js";

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof RequestValidationError) {
    res.status(400).json({ error: err.message, issues: err.issues });
  } else if (err instanceof UnauthorizedError) {
    res.status(401).json({ error: err.message });
  } else if (err instanceof ValidationError) {
    res.status(422).json({ error: err.message });
  } else if (err instanceof NotFoundError) {
    res.status(404).json({ error: err.message });
  } else if (err instanceof ConflictError) {
    res.status(409).json({ error: err.message });
  } else {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
};
