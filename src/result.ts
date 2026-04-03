/**
 * gyeol - Result<T, E> type
 * Represents a computation that may succeed (Ok) or fail (Err).
 */

export type Result<T, E> = Ok<T> | Err<E>;

export interface Ok<T> {
  readonly _tag: 'Ok';
  readonly value: T;
  isOk(): boolean;
  isErr(): boolean;
  map<U>(fn: (value: T) => U): Ok<U>;
  flatMap<U, F>(fn: (value: T) => Result<U, F>): Result<U, F>;
  mapErr<F>(fn: (error: never) => F): Ok<T>;
  orElse<U, F>(fn: (error: never) => Result<U, F>): Ok<T>;
  andTee(fn: (value: T) => void): Ok<T>;
  orTee(fn: (error: never) => void): Ok<T>;
  unwrap(): T;
  expect(message: string): T;
  unwrapErr(): never;
  unwrapOr(_fallback: T): T;
  match<U>(cases: { ok: (value: T) => U; err: (error: never) => U }): U;
}

export interface Err<E> {
  readonly _tag: 'Err';
  readonly error: E;
  isOk(): boolean;
  isErr(): boolean;
  map<U>(fn: (value: never) => U): Err<E>;
  flatMap<U, F>(fn: (value: never) => Result<U, F>): Err<E>;
  mapErr<F>(fn: (error: E) => F): Err<F>;
  orElse<T, F>(fn: (error: E) => Result<T, F>): Result<T, F>;
  andTee(fn: (value: never) => void): Err<E>;
  orTee(fn: (error: E) => void): Err<E>;
  unwrap(): never;
  expect(message: string): never;
  unwrapErr(): E;
  unwrapOr<T>(fallback: T): T;
  match<U>(cases: { ok: (value: never) => U; err: (error: E) => U }): U;
}

/** Type guard: narrows Result to Ok */
export function isOk<T, E>(result: Result<T, E>): result is Ok<T> {
  return result._tag === 'Ok';
}

/** Type guard: narrows Result to Err */
export function isErr<T, E>(result: Result<T, E>): result is Err<E> {
  return result._tag === 'Err';
}

function ok<T>(value: T): Ok<T> {
  const self: Ok<T> = {
    _tag: 'Ok',
    value,
    isOk() { return true; },
    isErr() { return false; },
    map<U>(fn: (value: T) => U): Ok<U> { return ok(fn(value)); },
    flatMap<U, F>(fn: (value: T) => Result<U, F>): Result<U, F> { return fn(value); },
    mapErr<F>(_fn: (error: never) => F): Ok<T> { return self; },
    orElse<U, F>(_fn: (error: never) => Result<U, F>): Ok<T> { return self; },
    andTee(fn: (value: T) => void): Ok<T> { fn(value); return self; },
    orTee(_fn: (error: never) => void): Ok<T> { return self; },
    unwrap(): T { return value; },
    expect(_message: string): T { return value; },
    unwrapErr(): never { throw new Error(`Called unwrapErr() on an Ok value: ${String(value)}`); },
    unwrapOr(_fallback: T): T { return value; },
    match<U>(cases: { ok: (value: T) => U; err: (error: never) => U }): U { return cases.ok(value); },
  };
  return self;
}

function err<E>(error: E): Err<E> {
  const self: Err<E> = {
    _tag: 'Err',
    error,
    isOk() { return false; },
    isErr() { return true; },
    map<U>(_fn: (value: never) => U): Err<E> { return self; },
    flatMap<U, F>(_fn: (value: never) => Result<U, F>): Err<E> { return self; },
    mapErr<F>(fn: (error: E) => F): Err<F> { return err(fn(error)); },
    orElse<T, F>(fn: (error: E) => Result<T, F>): Result<T, F> { return fn(error); },
    andTee(_fn: (value: never) => void): Err<E> { return self; },
    orTee(fn: (error: E) => void): Err<E> { fn(error); return self; },
    unwrap(): never { throw new Error(`Called unwrap() on an Err value: ${String(error)}`); },
    expect(message: string): never { throw new Error(message); },
    unwrapErr(): E { return error; },
    unwrapOr<T>(fallback: T): T { return fallback; },
    match<U>(cases: { ok: (value: never) => U; err: (error: E) => U }): U { return cases.err(error); },
  };
  return self;
}

/**
 * Wraps a throwing function into a Result.
 */
function fromThrowable<T, E = unknown>(
  fn: () => T,
  mapError?: (error: unknown) => E,
): Result<T, E> {
  try {
    return ok(fn());
  } catch (e) {
    return err(mapError ? mapError(e) : e as E);
  }
}

/**
 * Wraps a Promise into a Promise<Result<T, E>>.
 */
async function fromPromise<T, E = unknown>(
  promise: Promise<T>,
  mapError?: (error: unknown) => E,
): Promise<Result<T, E>> {
  try {
    return ok(await promise);
  } catch (e) {
    return err(mapError ? mapError(e) : e as E);
  }
}

/**
 * Collects an array of Results into a single Result.
 * Returns Ok with all values if every Result is Ok,
 * or Err with the first encountered error.
 */
function all<T, E>(results: readonly Result<T, E>[]): Result<T[], E> {
  const values: T[] = [];
  for (const result of results) {
    if (result._tag === 'Err') {
      return result as unknown as Err<E>;
    }
    values.push((result as Ok<T>).value);
  }
  return ok(values);
}

/**
 * Collects an array of Results, gathering all errors.
 * Returns Ok with all values if every Result is Ok,
 * or Err with an array of all encountered errors.
 */
function allSettled<T, E>(results: readonly Result<T, E>[]): Result<T[], E[]> {
  const values: T[] = [];
  const errors: E[] = [];
  for (const result of results) {
    if (result._tag === 'Err') {
      errors.push((result as Err<E>).error);
    } else {
      values.push((result as Ok<T>).value);
    }
  }
  return errors.length > 0 ? err(errors) : ok(values);
}

export const Result = { ok, err, fromThrowable, fromPromise, all, allSettled };
