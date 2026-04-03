import { describe, it, expect } from 'vitest';
import { Option, none } from '../src/option.js';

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
