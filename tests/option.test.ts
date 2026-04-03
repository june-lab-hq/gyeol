import { describe, it, expect } from 'vitest';
import { Option, none } from '../src/option.js';
import type { InferSome } from '../src/option.js';

describe('Option.some', () => {
  it('creates a Some value', () => {
    const o = Option.some(42);
    expect(o.isSome()).toBe(true);
    expect(o.isNone()).toBe(false);
    expect((o as any).value).toBe(42);
  });

  it('map transforms value', () => {
    const o = Option.some(3).map(x => x * 2);
    expect((o as any).value).toBe(6);
  });

  it('flatMap chains', () => {
    const o = Option.some(1).flatMap(x => Option.some(x + 9));
    expect((o as any).value).toBe(10);
  });

  it('flatMap returns none when fn returns none', () => {
    const o = Option.some(1).flatMap(() => none);
    expect(o.isNone()).toBe(true);
  });

  it('unwrapOr returns value', () => {
    expect(Option.some(5).unwrapOr(0)).toBe(5);
  });

  it('match calls some branch', () => {
    const result = Option.some(7).match({ some: v => v + 1, none: () => 0 });
    expect(result).toBe(8);
  });
});

describe('none', () => {
  it('is a None value', () => {
    expect(none.isSome()).toBe(false);
    expect(none.isNone()).toBe(true);
  });

  it('map is identity for none', () => {
    expect(none.map(x => x).isNone()).toBe(true);
  });

  it('flatMap is identity for none', () => {
    expect(none.flatMap(() => Option.some(1)).isNone()).toBe(true);
  });

  it('unwrapOr returns fallback', () => {
    expect(none.unwrapOr(99)).toBe(99);
  });

  it('match calls none branch', () => {
    const result = none.match({ some: () => 'yes', none: () => 'no' });
    expect(result).toBe('no');
  });

  it('is a singleton', () => {
    expect(none).toBe(Option.none);
  });
});

describe('Option.fromNullable', () => {
  it('returns some for non-null value', () => {
    const o = Option.fromNullable('hello');
    expect(o.isSome()).toBe(true);
    expect((o as any).value).toBe('hello');
  });

  it('returns none for null', () => {
    expect(Option.fromNullable(null).isNone()).toBe(true);
  });

  it('returns none for undefined', () => {
    expect(Option.fromNullable(undefined).isNone()).toBe(true);
  });

  it('returns some for 0', () => {
    expect(Option.fromNullable(0).isSome()).toBe(true);
  });

  it('returns some for empty string', () => {
    expect(Option.fromNullable('').isSome()).toBe(true);
  });
});

describe('Option.all', () => {
  it('returns Some with all values when all are Some', () => {
    const o = Option.all([Option.some(1), Option.some(2), Option.some(3)]);
    expect(o.isSome()).toBe(true);
    expect((o as any).value).toEqual([1, 2, 3]);
  });

  it('returns None when any option is None', () => {
    const o = Option.all([Option.some(1), none, Option.some(3)]);
    expect(o.isNone()).toBe(true);
  });

  it('returns None immediately on first None', () => {
    const o = Option.all([none, Option.some(2)]);
    expect(o.isNone()).toBe(true);
  });

  it('returns Some with empty array for empty input', () => {
    const o = Option.all([]);
    expect(o.isSome()).toBe(true);
    expect((o as any).value).toEqual([]);
  });

  it('works with single Some', () => {
    const o = Option.all([Option.some(42)]);
    expect((o as any).value).toEqual([42]);
  });
});

describe('Option unwrap / expect', () => {
  it('unwrap returns value on Some', () => {
    expect(Option.some(42).unwrap()).toBe(42);
  });

  it('unwrap throws on None', () => {
    expect(() => Option.none.unwrap()).toThrow('None');
  });

  it('expect returns value on Some', () => {
    expect(Option.some(42).expect('must have value')).toBe(42);
  });

  it('expect throws with custom message on None', () => {
    expect(() => Option.none.expect('no value found')).toThrow('no value found');
  });
});

describe('Option andTee / orTee', () => {
  it('andTee calls fn with value on Some and returns same Some', () => {
    const calls: number[] = [];
    const o = Option.some(42).andTee(v => calls.push(v));
    expect(calls).toEqual([42]);
    expect(o.isSome()).toBe(true);
    expect((o as any).value).toBe(42);
  });

  it('andTee does not call fn on None and returns None', () => {
    const calls: unknown[] = [];
    const o = Option.none.andTee(v => calls.push(v));
    expect(calls).toEqual([]);
    expect(o.isNone()).toBe(true);
  });

  it('orTee calls fn on None and returns None', () => {
    let called = false;
    const o = Option.none.orTee(() => { called = true; });
    expect(called).toBe(true);
    expect(o.isNone()).toBe(true);
  });

  it('orTee does not call fn on Some and returns same Some', () => {
    let called = false;
    const o = Option.some(7).orTee(() => { called = true; });
    expect(called).toBe(false);
    expect(o.isSome()).toBe(true);
    expect((o as any).value).toBe(7);
  });

  it('andTee and orTee preserve chain continuity', () => {
    const log: string[] = [];
    const result = Option.some(5)
      .andTee(v => log.push(`some:${v}`))
      .map(v => v * 3)
      .orTee(() => log.push('none'));
    expect(log).toEqual(['some:5']);
    expect((result as any).value).toBe(15);
  });
});

describe('Option flatten', () => {
  it('Some(Some(x)).flatten() returns Some(x)', () => {
    const o = Option.some(Option.some(42)).flatten();
    expect(o.isSome()).toBe(true);
    expect((o as any).value).toBe(42);
  });

  it('Some(none).flatten() returns None', () => {
    const o = Option.some(none).flatten();
    expect(o.isNone()).toBe(true);
  });

  it('none.flatten() returns None', () => {
    const o = none.flatten();
    expect(o.isNone()).toBe(true);
  });
});

describe('InferSome utility type', () => {
  it('InferSome extracts the Some type', () => {
    type O = Option<string>;
    type T = InferSome<O>;
    const val: T = 'hello';
    expect(val).toBe('hello');
  });
});
