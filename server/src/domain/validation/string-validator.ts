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

export class AlphanumericValidator extends StringValidator {
  private static readonly LETTERS_AND_DIGITS = /^[A-Za-z0-9]+$/;

  constructor(private readonly label: string) {
    super();
  }

  protected check(value: string): string | null {
    return AlphanumericValidator.LETTERS_AND_DIGITS.test(value)
      ? null
      : `${this.label} can only contain letters (A-Z) and digits (0-9)`;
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

/** Required -> letters and digits only (no special characters) -> `min` to `max` characters. */
export const alphanumericValidator = (label: string, max = 255, min = 2): StringValidator =>
  chainValidators(
    new RequiredValidator(label),
    new AlphanumericValidator(label),
    new MinLengthValidator(label, min),
    new MaxLengthValidator(label, max),
  );

/** First/last name: letters and digits only, 2 to 255 characters. */
export const personNameValidator = (label: string): StringValidator => alphanumericValidator(label);
