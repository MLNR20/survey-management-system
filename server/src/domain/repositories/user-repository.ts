import type { NewUser, User } from "../entities/user.js";

export interface UserRepository {
  findById(id: number): Promise<User | null>;
  /** Email must already be normalised (trimmed, lower-case). */
  findByEmail(email: string): Promise<User | null>;
  /** Throws ConflictError when the email is already registered. */
  create(data: NewUser): Promise<User>;
}
