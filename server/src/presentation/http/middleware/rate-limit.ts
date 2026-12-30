import type { RequestHandler } from "express";
import { rateLimit, type Options } from "express-rate-limit";

const MINUTE = 60_000;

export interface RateLimiters {
  /** Baseline cap on all API traffic from one client. */
  api: RequestHandler;
  /** Slows down password guessing: only failed attempts count. */
  login: RequestHandler;
  /** Slows down bulk account creation. */
  register: RequestHandler;
  /** Slows down flooding a survey with responses. */
  submitResponse: RequestHandler;
}

function limiter(error: string, options: Pick<Options, "windowMs" | "limit"> & Partial<Options>): RequestHandler {
  return rateLimit({
    standardHeaders: "draft-8",
    legacyHeaders: false,
    // Same `{ error }` shape as the error handler, so clients can show it as is.
    message: { error },
    ...options,
  });
}

/**
 * Clients are identified by IP address. Counters live in memory, so they reset on restart and are
 * not shared between server instances. Call once per app: each call starts with fresh counters.
 */
export function createRateLimiters(): RateLimiters {
  return {
    api: limiter("Too many requests, please try again shortly", {
      windowMs: MINUTE,
      limit: 100,
    }),
    login: limiter("Too many failed login attempts, please try again in 15 minutes", {
      windowMs: 15 * MINUTE,
      limit: 5,
      skipSuccessfulRequests: true,
    }),
    register: limiter("Too many registration attempts, please try again in an hour", {
      windowMs: 60 * MINUTE,
      limit: 5,
    }),
    submitResponse: limiter("Too many responses sent, please try again in a few minutes", {
      windowMs: 10 * MINUTE,
      limit: 30,
    }),
  };
}
