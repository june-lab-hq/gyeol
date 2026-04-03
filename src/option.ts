/**
 * Represents an Option containing a value of type T.
 */
export class Some<T> {
  readonly _tag = "Some" as const;

  constructor(readonly value: T) {}

  /** Returns true if this is a Some variant. */
  isSome(): this is Some<T> {
    return true;
  }

  /** Returns false since this is not None. */
  isNone(): false {
    return false;
  }

  /** Transforms the contained value using the provided function. */
  map<U>(fn: (value: T) => U): Some<U> {
    return new Some(fn(this.value));
  }

  /** Chains a computation that returns an Option. */
  flatMap<U>(fn: (value: T) => Option<U>): Option<U> {
    return fn(this.value);
  }

  /** Returns the contained value since this is Some. */
  unwrapOr(_fallback: T): T {
    return this.value;
  }

  /** Pattern-matches on the variant; calls onSome with the value. */
  match<U>(onSome: (value: T) => U, _onNone: () => U): U {
    return onSome(this.value);
  }
}

/**
 * Represents the absence of a value.
 */
export class None {
  readonly _tag = "None" as const;

  /** Returns false since this is None. */
  isSome(): false {
    return false;
  }

  /** Returns true if this is None. */
  isNone(): this is None {
    return true;
  }

  /** No-op for None: passes through unchanged. */
  map<U>(_fn: (value: never) => U): None {
    return this;
  }

  /** No-op for None: passes through unchanged. */
  flatMap<U>(_fn: (value: never) => Option<U>): None {
    return this;
  }

  /** Returns the fallback value since this is None. */
  unwrapOr<T>(fallback: T): T {
    return fallback;
  }

  /** Pattern-matches on the variant; calls onNone. */
  match<U>(_onSome: (value: never) => U, onNone: () => U): U {
    return onNone();
  }
}

/**
 * A discriminated union representing either a present value (Some<T>) or absence (None).
 */
export type Option<T> = Some<T> | None;

/** Singleton None instance — reuse instead of constructing. */
export const none: None = new None();

/**
 * Constructs a Some variant wrapping the given value.
 */
export function some<T>(value: T): Some<T> {
  return new Some(value);
}

/**
 * Converts a nullable value to an Option.
 * Returns None for null or undefined, Some(value) otherwise.
 */
export function fromNullable<T>(value: T | null | undefined): Option<T> {
  return value != null ? some(value) : none;
}
