import type { NewResponse } from "../entities/response.js";

/** Port: stores submitted responses. */
export interface ResponseRepository {
  /** Saves the response and its answers together, or neither. */
  create(response: NewResponse): Promise<void>;
}
