/**
 * Validation chain (chain of responsibility): each link checks one rule and,
 * when it passes, hands the value to the next link.
 */
export abstract class StringValidator {
  private next?: StringValidator;

  /** Appends the following link and returns it. */
  setNext(next: StringValidator): StringValidator {
    this.next = next;
    return next;
  }

  /** Returns the first failing link's message, or null when every link passes. */
  validate(value: string): string | null {
    return this.check(value) ?? this.next?.validate(value) ?? null;
  }

  /** This link's rule only: an error message, or null when it passes. */
  protected abstract check(value: string): string | null;
}

export class RequiredValidator extends StringValidator {
  constructor(private readonly label: string) {
    super();
  }

  protected check(value: string): string | null {
    return value.length === 0 ? `${this.label} is required` : null;
  }
}

export class AlphabeticValidator extends StringValidator {
  /** Words of A-Z, joined by single spaces or hyphens (e.g. "Mary Jane", "Smith-Jones"). */
  private static readonly WORDS = /^[A-Za-z]+(?:[ -][A-Za-z]+)*$/;

  constructor(private readonly label: string) {
    super();
  }

  protected check(value: string): string | null {
    return AlphabeticValidator.WORDS.test(value)
      ? null
      : `${this.label} can only contain letters (A-Z), with single spaces or hyphens between them`;
  }
}

export class MinLengthValidator extends StringValidator {
  constructor(
    private readonly label: string,
    private readonly min: number,
  ) {
    super();
  }

  protected check(value: string): string | null {
    return value.length < this.min ? `${this.label} must be at least ${this.min} characters` : null;
  }
}

export class MaxLengthValidator extends StringValidator {
  constructor(
    private readonly label: string,
    private readonly max: number,
  ) {
    super();
  }

  protected check(value: string): string | null {
    return value.length > this.max ? `${this.label} must be at most ${this.max} characters` : null;
  }
}

/** Links the validators in the given order and returns the head of the chain. */
export function chainValidators(head: StringValidator, ...rest: StringValidator[]): StringValidator {
  rest.reduce((previous, next) => previous.setNext(next), head);
  return head;
}

/** First/last name: required -> letters, spaces and hyphens -> 2 to 255 characters. */
export const personNameValidator = (label: string): StringValidator =>
  chainValidators(
    new RequiredValidator(label),
    new AlphabeticValidator(label),
    new MinLengthValidator(label, 2),
    new MaxLengthValidator(label, 255),
  );
