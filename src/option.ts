/**
 * gyeol - Option<T> type
 * Represents a value that may or may not be present (Some or None).
 */

export type Option<T> = Some<T> | None;

/** Infer the Some value type from an Option. */
export type InferSome<O> = O extends Option<infer T> ? T : never;

export interface Some<T> {
  readonly _tag: 'Some';
  readonly value: T;
  isSome(): boolean;
  isNone(): boolean;
  map<U>(fn: (value: T) => U): Some<U>;
  flatMap<U>(fn: (value: T) => Option<U>): Option<U>;
  andTee(fn: (value: T) => void): Some<T>;
  orTee(fn: () => void): Some<T>;
  unwrap(): T;
  expect(message: string): T;
  unwrapOr(_fallback: T): T;
  match<U>(cases: { some: (value: T) => U; none: () => U }): U;
  flatten(): T extends Option<infer U> ? Option<U> : never;
}

export interface None {
  readonly _tag: 'None';
  isSome(): boolean;
  isNone(): boolean;
  map<U>(fn: (value: never) => U): None;
  flatMap<U>(fn: (value: never) => Option<U>): None;
  andTee(fn: (value: never) => void): None;
  orTee(fn: () => void): None;
  unwrap(): never;
  expect(message: string): never;
  unwrapOr<T>(fallback: T): T;
  match<U>(cases: { some: (value: never) => U; none: () => U }): U;
  flatten(): None;
}

/** Type guard: narrows Option to Some */
export function isSome<T>(option: Option<T>): option is Some<T> {
  return option._tag === 'Some';
}

/** Type guard: narrows Option to None */
export function isNone<T>(option: Option<T>): option is None {
  return option._tag === 'None';
}

function some<T>(value: T): Some<T> {
  const self: Some<T> = {
    _tag: 'Some',
    value,
    isSome() { return true; },
    isNone() { return false; },
    map<U>(fn: (value: T) => U): Some<U> { return some(fn(value)); },
    flatMap<U>(fn: (value: T) => Option<U>): Option<U> { return fn(value); },
    andTee(fn: (value: T) => void): Some<T> { fn(value); return self; },
    orTee(_fn: () => void): Some<T> { return self; },
    unwrap(): T { return value; },
    expect(_message: string): T { return value; },
    unwrapOr(_fallback: T): T { return value; },
    match<U>(cases: { some: (value: T) => U; none: () => U }): U { return cases.some(value); },
    flatten() { return value as ReturnType<Some<T>['flatten']>; },
  };
  return self;
}

const noneInstance: None = {
  _tag: 'None',
  isSome() { return false; },
  isNone() { return true; },
  map<U>(_fn: (value: never) => U): None { return noneInstance; },
  flatMap<U>(_fn: (value: never) => Option<U>): None { return noneInstance; },
  andTee(_fn: (value: never) => void): None { return noneInstance; },
  orTee(fn: () => void): None { fn(); return noneInstance; },
  unwrap(): never { throw new Error('Called unwrap() on a None value'); },
  expect(message: string): never { throw new Error(message); },
  unwrapOr<T>(fallback: T): T { return fallback; },
  match<U>(cases: { some: (value: never) => U; none: () => U }): U { return cases.none(); },
  flatten(): None { return noneInstance; },
};

/** Singleton None value */
export const none: None = noneInstance;

/**
 * Converts a nullable value to an Option.
 */
function fromNullable<T>(value: T | null | undefined): Option<NonNullable<T>> {
  return value == null ? none : some(value as NonNullable<T>);
}

/**
 * Collects an array of Options into a single Option.
 * Returns Some with all values if every Option is Some,
 * or None if any Option is None.
 */
function all<T>(options: readonly Option<T>[]): Option<T[]> {
  const values: T[] = [];
  for (const option of options) {
    if (option._tag === 'None') {
      return none;
    }
    values.push((option as Some<T>).value);
  }
  return some(values);
}

export const Option = { some, none, fromNullable, all };
