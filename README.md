# gyeol (결, 結)

> Modern TypeScript Result/Option type library — ESM-first, zero dependencies, < 2KB

gyeol is a sister project of [juna](https://github.com/june-lab-hq/juna). The name comes from the Korean word for "result" (결과, gyeolgwa), sharing the same Korean naming convention.

## Why gyeol?

| | neverthrow | Effect-TS | gyeol |
|---|---|---|---|
| Bundle size | ~4KB | ~100KB+ | < 2KB |
| ESM-native | ❌ (CommonJS first) | ⚠️ | ✅ |
| Zero deps | ✅ | ❌ | ✅ |
| FP paradigm required | No | Yes | No |
| TypeScript inference | Good | Excellent | Excellent |

## Installation

```bash
npm install gyeol
```

## Quick Start

```typescript
import { ok, err, fromThrowable, fromPromise } from "gyeol";
import { some, none, fromNullable } from "gyeol";

// Result<T, E>
const result = ok(42);
const failure = err("something went wrong");

// Chaining
const doubled = ok(21)
  .map((x) => x * 2)
  .unwrapOr(0); // 42

// Error transformation
const mapped = err(404)
  .mapErr((code) => `HTTP ${code}`)
  .match(
    (v) => `value: ${v}`,
    (e) => `error: ${e}` // "error: HTTP 404"
  );

// Wrap a throwing function
const parsed = fromThrowable(() => JSON.parse(rawJson));
if (parsed.isOk()) {
  console.log(parsed.value);
} else {
  console.error(parsed.error);
}

// Wrap a Promise
const fetched = await fromPromise(fetch("/api/data").then((r) => r.json()));

// Option<T>
const name = fromNullable(user.name); // Some("Alice") or None
const upper = name
  .map((n) => n.toUpperCase())
  .unwrapOr("anonymous"); // "ALICE" or "anonymous"
```

## API

### Result\<T, E\>

`Result<T, E>` is either `Ok<T>` (success) or `Err<E>` (failure).

#### Factory functions

```typescript
ok<T>(value: T): Ok<T>
err<E>(error: E): Err<E>
fromThrowable<T, E>(fn: () => T, mapError?: (e: unknown) => E): Result<T, E>
fromPromise<T, E>(promise: Promise<T>, mapError?: (e: unknown) => E): Promise<Result<T, E>>
```

#### Methods

| Method | Ok\<T\> | Err\<E\> |
|---|---|---|
| `isOk()` | `true` | `false` |
| `isErr()` | `false` | `true` |
| `map(fn)` | `Ok<U>` (applies fn) | passes through |
| `flatMap(fn)` | `Result<U, E>` (applies fn) | passes through |
| `mapErr(fn)` | passes through | `Err<F>` (applies fn) |
| `unwrapOr(fallback)` | returns value | returns fallback |
| `match(onOk, onErr)` | calls onOk | calls onErr |

### Option\<T\>

`Option<T>` is either `Some<T>` (value present) or `None` (absent).

#### Factory functions

```typescript
some<T>(value: T): Some<T>
none: None                              // singleton
fromNullable<T>(value: T | null | undefined): Option<T>
```

#### Methods

| Method | Some\<T\> | None |
|---|---|---|
| `isSome()` | `true` | `false` |
| `isNone()` | `false` | `true` |
| `map(fn)` | `Some<U>` (applies fn) | passes through |
| `flatMap(fn)` | `Option<U>` (applies fn) | passes through |
| `unwrapOr(fallback)` | returns value | returns fallback |
| `match(onSome, onNone)` | calls onSome | calls onNone |

## Design Principles

- **Zero dependencies** — no runtime dependencies, ever
- **ESM-first** — native ES modules with CJS dual export
- **Tree-shakeable** — unused exports are dropped by bundlers
- **TypeScript-first** — precise inference, no `any` leakage
- **Small bundle** — < 2KB minified + gzipped
- **No FP required** — familiar OOP-style method chaining

## License

MIT © June Lab
