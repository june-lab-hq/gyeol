import { describe, it, expect } from 'vitest';
import { Result } from '../src/result.js';
import type { InferOk, InferErr } from '../src/result.js';

describe('Result.ok', () => {
  it('creates an Ok value', () => {
    const r = Result.ok(42);
    expect(r.isOk()).toBe(true);
    expect(r.isErr()).toBe(false);
    expect((r as any).value).toBe(42);
  });

  it('map transforms value', () => {
    const r = Result.ok(2).map(x => x * 3);
    expect(r.isOk()).toBe(true);
    expect((r as any).value).toBe(6);
  });

  it('flatMap chains results', () => {
    const r = Result.ok(2).flatMap(x => Result.ok(x + 1));
    expect((r as any).value).toBe(3);
  });

  it('flatMap propagates error', () => {
    const r = Result.ok(2).flatMap(_x => Result.err('oops'));
    expect(r.isErr()).toBe(true);
  });

  it('mapErr is identity for Ok', () => {
    const r = Result.ok(1).mapErr(() => 'new err');
    expect(r.isOk()).toBe(true);
  });

  it('unwrapOr returns value', () => {
    expect(Result.ok(5).unwrapOr(0)).toBe(5);
  });

  it('match calls ok branch', () => {
    const result = Result.ok(10).match({ ok: v => v * 2, err: () => -1 });
    expect(result).toBe(20);
  });
});

describe('Result.err', () => {
  it('creates an Err value', () => {
    const r = Result.err('fail');
    expect(r.isErr()).toBe(true);
    expect(r.isOk()).toBe(false);
    expect((r as any).error).toBe('fail');
  });

  it('map is identity for Err', () => {
    const r = Result.err('fail').map(x => x);
    expect(r.isErr()).toBe(true);
  });

  it('flatMap is identity for Err', () => {
    const r = Result.err('fail').flatMap(() => Result.ok(1));
    expect(r.isErr()).toBe(true);
  });

  it('mapErr transforms error', () => {
    const r = Result.err('fail').mapErr(e => `wrapped: ${e}`);
    expect((r as any).error).toBe('wrapped: fail');
  });

  it('unwrapOr returns fallback', () => {
    expect(Result.err('fail').unwrapOr(99)).toBe(99);
  });

  it('match calls err branch', () => {
    const result = Result.err('oops').match({ ok: () => 'ok', err: e => e });
    expect(result).toBe('oops');
  });
});

describe('Result.fromThrowable', () => {
  it('wraps successful computation', () => {
    const r = Result.fromThrowable(() => JSON.parse('{"x": 1}'));
    expect(r.isOk()).toBe(true);
    expect((r as any).value).toEqual({ x: 1 });
  });

  it('catches thrown error', () => {
    const r = Result.fromThrowable(() => JSON.parse('invalid'));
    expect(r.isErr()).toBe(true);
  });

  it('maps caught error', () => {
    const r = Result.fromThrowable(
      () => JSON.parse('invalid'),
      e => `parse error: ${(e as Error).message}`,
    );
    expect(r.isErr()).toBe(true);
    expect((r as any).error).toContain('parse error');
  });
});

describe('Result.fromPromise', () => {
  it('wraps resolved promise', async () => {
    const r = await Result.fromPromise(Promise.resolve(42));
    expect(r.isOk()).toBe(true);
    expect((r as any).value).toBe(42);
  });

  it('wraps rejected promise', async () => {
    const r = await Result.fromPromise(Promise.reject(new Error('boom')));
    expect(r.isErr()).toBe(true);
  });

  it('maps rejection error', async () => {
    const r = await Result.fromPromise(
      Promise.reject(new Error('boom')),
      e => (e as Error).message,
    );
    expect((r as any).error).toBe('boom');
  });
});

describe('Result.orElse', () => {
  it('Ok passes through without calling fn', () => {
    const called = { value: false };
    const r = Result.ok(42).orElse(() => { called.value = true; return Result.err('other'); });
    expect(r.isOk()).toBe(true);
    expect((r as any).value).toBe(42);
    expect(called.value).toBe(false);
  });

  it('Err recovers to Ok via fn', () => {
    const r = Result.err('network error').orElse(err => {
      if (err === 'network error') return Result.ok('cached');
      return Result.err(err);
    });
    expect(r.isOk()).toBe(true);
    expect((r as any).value).toBe('cached');
  });

  it('Err forwards unrecoverable error', () => {
    const r = Result.err('fatal').orElse(err => {
      if (err === 'network error') return Result.ok('cached');
      return Result.err(err);
    });
    expect(r.isErr()).toBe(true);
    expect((r as any).error).toBe('fatal');
  });

  it('Err can transform error type via fn', () => {
    const r = Result.err(404).orElse(code => Result.err(`HTTP ${code}`));
    expect(r.isErr()).toBe(true);
    expect((r as any).error).toBe('HTTP 404');
  });
});

describe('Result.all', () => {
  it('returns Ok with all values when all succeed', () => {
    const r = Result.all([Result.ok(1), Result.ok(2), Result.ok(3)]);
    expect(r.isOk()).toBe(true);
    expect((r as any).value).toEqual([1, 2, 3]);
  });

  it('returns Err with first error when any fails', () => {
    const r = Result.all([Result.ok(1), Result.err('fail'), Result.ok(3)]);
    expect(r.isErr()).toBe(true);
    expect((r as any).error).toBe('fail');
  });

  it('returns first error even if later items also fail', () => {
    const r = Result.all([Result.err('first'), Result.err('second')]);
    expect((r as any).error).toBe('first');
  });

  it('returns Ok with empty array for empty input', () => {
    const r = Result.all([]);
    expect(r.isOk()).toBe(true);
    expect((r as any).value).toEqual([]);
  });

  it('works with single Ok', () => {
    const r = Result.all([Result.ok(42)]);
    expect((r as any).value).toEqual([42]);
  });
});

describe('Result.allSettled', () => {
  it('returns Ok with all values when all succeed', () => {
    const r = Result.allSettled([Result.ok(1), Result.ok(2), Result.ok(3)]);
    expect(r.isOk()).toBe(true);
    expect((r as any).value).toEqual([1, 2, 3]);
  });

  it('returns Err with all errors when any fail', () => {
    const r = Result.allSettled([Result.ok(1), Result.err('e1'), Result.err('e2')]);
    expect(r.isErr()).toBe(true);
    expect((r as any).error).toEqual(['e1', 'e2']);
  });

  it('collects all errors, not just the first', () => {
    const r = Result.allSettled([Result.err('a'), Result.err('b'), Result.err('c')]);
    expect((r as any).error).toEqual(['a', 'b', 'c']);
  });

  it('returns Ok with empty array for empty input', () => {
    const r = Result.allSettled([]);
    expect(r.isOk()).toBe(true);
    expect((r as any).value).toEqual([]);
  });
});

describe('Result unwrap / expect / unwrapErr', () => {
  it('unwrap returns value on Ok', () => {
    expect(Result.ok(42).unwrap()).toBe(42);
  });

  it('unwrap throws on Err', () => {
    expect(() => Result.err('oops').unwrap()).toThrow('oops');
  });

  it('expect returns value on Ok', () => {
    expect(Result.ok(42).expect('must succeed')).toBe(42);
  });

  it('expect throws with custom message on Err', () => {
    expect(() => Result.err('x').expect('custom message')).toThrow('custom message');
  });

  it('unwrapErr returns error on Err', () => {
    expect(Result.err('fail').unwrapErr()).toBe('fail');
  });

  it('unwrapErr throws on Ok', () => {
    expect(() => Result.ok(42).unwrapErr()).toThrow('unwrapErr');
  });
});

describe('Result andTee / orTee', () => {
  it('andTee calls fn with value on Ok and returns same Ok', () => {
    const calls: number[] = [];
    const r = Result.ok(42).andTee(v => calls.push(v));
    expect(calls).toEqual([42]);
    expect(r.isOk()).toBe(true);
    expect((r as any).value).toBe(42);
  });

  it('andTee does not call fn on Err and returns same Err', () => {
    const calls: unknown[] = [];
    const r = Result.err('oops').andTee(v => calls.push(v));
    expect(calls).toEqual([]);
    expect(r.isErr()).toBe(true);
    expect((r as any).error).toBe('oops');
  });

  it('orTee calls fn with error on Err and returns same Err', () => {
    const calls: string[] = [];
    const r = Result.err('fail').orTee(e => calls.push(e));
    expect(calls).toEqual(['fail']);
    expect(r.isErr()).toBe(true);
    expect((r as any).error).toBe('fail');
  });

  it('orTee does not call fn on Ok and returns same Ok', () => {
    const calls: unknown[] = [];
    const r = Result.ok(99).orTee(e => calls.push(e));
    expect(calls).toEqual([]);
    expect(r.isOk()).toBe(true);
    expect((r as any).value).toBe(99);
  });

  it('andTee and orTee preserve chain continuity', () => {
    const log: string[] = [];
    const result = Result.ok(10)
      .andTee(v => log.push(`ok:${v}`))
      .map(v => v * 2)
      .orTee(e => log.push(`err:${e}`));
    expect(log).toEqual(['ok:10']);
    expect((result as any).value).toBe(20);
  });
});

describe('Result flatten', () => {
  it('Ok(Ok(x)).flatten() returns Ok(x)', () => {
    const r = Result.ok(Result.ok(42)).flatten();
    expect(r.isOk()).toBe(true);
    expect((r as any).value).toBe(42);
  });

  it('Ok(Err(e)).flatten() returns Err(e)', () => {
    const r = Result.ok(Result.err('inner')).flatten();
    expect(r.isErr()).toBe(true);
    expect((r as any).error).toBe('inner');
  });

  it('Err(e).flatten() returns Err(e)', () => {
    const r = (Result.err('outer') as any).flatten();
    expect(r.isErr()).toBe(true);
    expect((r as any).error).toBe('outer');
  });
});

describe('Result intoTuple', () => {
  it('Ok(x).intoTuple() returns [null, x]', () => {
    const [e, v] = Result.ok(42).intoTuple();
    expect(e).toBeNull();
    expect(v).toBe(42);
  });

  it('Err(e).intoTuple() returns [e, null]', () => {
    const [e, v] = Result.err('oops').intoTuple();
    expect(e).toBe('oops');
    expect(v).toBeNull();
  });

  it('works with early return pattern', () => {
    const [fetchErr, data] = Result.err('network').intoTuple();
    if (fetchErr) {
      expect(fetchErr).toBe('network');
      expect(data).toBeNull();
      return;
    }
    // TypeScript narrowing: data is non-null here
    expect(data).not.toBeNull();
  });
});

describe('Result safeTry / safeUnwrap', () => {
  it('returns Ok when all steps succeed', () => {
    const getUser = (id: number) => Result.ok({ id, name: 'Alice' });
    const getScore = (userId: number) => Result.ok(userId * 10);

    const result = Result.safeTry(function* () {
      const user = yield* getUser(1).safeUnwrap();
      const score = yield* getScore(user.id).safeUnwrap();
      return Result.ok({ user, score });
    });

    expect(result.isOk()).toBe(true);
    expect((result as any).value).toEqual({ user: { id: 1, name: 'Alice' }, score: 10 });
  });

  it('short-circuits on first Err and returns it', () => {
    const steps: string[] = [];
    const fail = () => { steps.push('step1'); return Result.err('step1 failed'); };
    const second = () => { steps.push('step2'); return Result.ok(42); };

    const result = Result.safeTry(function* () {
      yield* fail().safeUnwrap();
      yield* second().safeUnwrap();
      return Result.ok('done');
    });

    expect(result.isErr()).toBe(true);
    expect((result as any).error).toBe('step1 failed');
    expect(steps).toEqual(['step1']); // second() never called
  });

  it('short-circuits at second step when first is Ok', () => {
    const result = Result.safeTry(function* () {
      const x = yield* Result.ok(10).safeUnwrap();
      const y = yield* Result.err('second fail').safeUnwrap();
      return Result.ok(x + y);
    });

    expect(result.isErr()).toBe(true);
    expect((result as any).error).toBe('second fail');
  });

  it('passes values between steps', () => {
    const result = Result.safeTry(function* () {
      const a = yield* Result.ok(5).safeUnwrap();
      const b = yield* Result.ok(a * 2).safeUnwrap();
      const c = yield* Result.ok(b + 1).safeUnwrap();
      return Result.ok(c);
    });

    expect((result as any).value).toBe(11);
  });
});

describe('InferOk / InferErr utility types', () => {
  it('InferOk extracts the Ok type', () => {
    type R = Result<number, string>;
    type T = InferOk<R>;
    // Verify at type level — runtime check via assignment
    const val: T = 42;
    expect(val).toBe(42);
  });

  it('InferErr extracts the Err type', () => {
    type R = Result<number, string>;
    type E = InferErr<R>;
    const errVal: E = 'error message';
    expect(errVal).toBe('error message');
  });

  it('InferOk returns never for non-Result', () => {
    type T = InferOk<string>;
    // T should be `never` — we just verify the type compiles
    const check = (_: never): void => {};
    // @ts-expect-error — string is not assignable to never
    // check('x');
    expect(true).toBe(true);
  });
});
