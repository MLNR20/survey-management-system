import type { RequestHandler } from "express";
import { personNameValidator } from "../../../domain/validation/string-validator.js";
import { RequestValidationError, type RequestIssue } from "./validate.js";

const NAME_FIELDS = [
  { field: "firstName", validator: personNameValidator("First name") },
  { field: "lastName", validator: personNameValidator("Last name") },
];

/**
 * Checks `body.firstName` and `body.lastName`: letters and digits only, at least 2 characters.
 * Both fields are trimmed and every failure is reported at once, as `validate` does. Put it
 * before `validate` on any route that accepts a person's name.
 */
export const validatePersonNames: RequestHandler = (req, _res, next) => {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const issues: RequestIssue[] = [];

  for (const { field, validator } of NAME_FIELDS) {
    const raw = body[field];
    const value = typeof raw === "string" ? raw.trim() : "";
    const message = validator.validate(value);
    if (message) issues.push({ location: "body", path: [field], message });
    else body[field] = value;
  }

  if (issues.length > 0) throw new RequestValidationError(issues);
  next();
};
