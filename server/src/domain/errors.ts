export class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

export class NotFoundError extends DomainError {}

export class ValidationError extends DomainError {}

/** Missing, invalid or expired credentials/tokens. */
export class UnauthorizedError extends DomainError {}

/** The request conflicts with existing state (e.g. duplicate email). */
export class ConflictError extends DomainError {}
