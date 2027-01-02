import type { NewUser, User } from "../entities/user.js";
import type { FindRepository } from "./crud-repository.js";

export interface UserRepository extends FindRepository<User, NewUser> {
  /** Email must already be normalised (trimmed, lower-case). */
  findByEmail(email: string): Promise<User | null>;
  listActiveEmails(): Promise<string[]>;
  /** Throws ConflictError when the email is already registered. */
  create(data: NewUser): Promise<User>;
}
