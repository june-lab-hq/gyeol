/**
 * Represents a successful computation containing a value of type T.
 */
export class Ok<T> {
  readonly _tag = "Ok" as const;

  constructor(readonly value: T) {}

  /** Returns true if this is an Ok variant. */
  isOk(): this is Ok<T> {
    return true;
  }

  /** Returns false since this is not an Err variant. */
  isErr(): false {
    return false;
  }

  /** Transforms the contained value using the provided function. */
  map<U>(fn: (value: T) => U): Ok<U> {
    return new Ok(fn(this.value));
  }

  /** Chains a computation that returns a Result. */
  flatMap<U, E>(fn: (value: T) => Result<U, E>): Result<U, E> {
    return fn(this.value);
  }

  /** No-op for Ok: passes through unchanged. */
  mapErr<F>(_fn: (error: never) => F): Ok<T> {
    return this;
  }

  /** Returns the contained value since this is Ok. */
  unwrapOr(_fallback: T): T {
    return this.value;
  }

  /** Pattern-matches on the variant; calls onOk with the value. */
  match<U>(onOk: (value: T) => U, _onErr: (error: never) => U): U {
    return onOk(this.value);
  }
}

/**
 * Represents a failed computation containing an error of type E.
 */
export class Err<E> {
  readonly _tag = "Err" as const;

  constructor(readonly error: E) {}

  /** Returns false since this is not an Ok variant. */
  isOk(): false {
    return false;
  }

  /** Returns true if this is an Err variant. */
  isErr(): this is Err<E> {
    return true;
  }

  /** No-op for Err: passes through unchanged. */
  map<U>(_fn: (value: never) => U): Err<E> {
    return this;
  }

  /** No-op for Err: passes through unchanged. */
  flatMap<U>(_fn: (value: never) => Result<U, E>): Err<E> {
    return this;
  }

  /** Transforms the contained error using the provided function. */
  mapErr<F>(fn: (error: E) => F): Err<F> {
    return new Err(fn(this.error));
  }

  /** Returns the fallback value since this is Err. */
  unwrapOr<T>(fallback: T): T {
    return fallback;
  }

  /** Pattern-matches on the variant; calls onErr with the error. */
  match<U>(_onOk: (value: never) => U, onErr: (error: E) => U): U {
    return onErr(this.error);
  }
}

/**
 * A discriminated union representing either a success (Ok<T>) or failure (Err<E>).
 */
export type Result<T, E> = Ok<T> | Err<E>;

/**
 * Constructs an Ok variant wrapping the given value.
 */
export function ok<T>(value: T): Ok<T> {
  return new Ok(value);
}

/**
 * Constructs an Err variant wrapping the given error.
 */
export function err<E>(error: E): Err<E> {
  return new Err(error);
}

/**
 * Wraps a potentially throwing function in a Result.
 * @param fn - The function to execute
 * @param mapError - Optional function to transform the caught error
 */
export function fromThrowable<T, E = unknown>(
  fn: () => T,
  mapError?: (error: unknown) => E
): Result<T, E> {
  try {
    return ok(fn());
  } catch (e) {
    return err(mapError ? mapError(e) : (e as E));
  }
}

/**
 * Wraps a Promise in a Result, catching any rejection.
 * @param promise - The Promise to await
 * @param mapError - Optional function to transform the caught error
 */
export async function fromPromise<T, E = unknown>(
  promise: Promise<T>,
  mapError?: (error: unknown) => E
): Promise<Result<T, E>> {
  try {
    return ok(await promise);
  } catch (e) {
    return err(mapError ? mapError(e) : (e as E));
  }
}
