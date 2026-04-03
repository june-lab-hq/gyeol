# gyeol (결, 結)

> Lightweight TypeScript Result/Option library — zero deps, ESM-first, < 2KB

```bash
npm install gyeol
```

Named after the Korean word for "result" (결과, *gyeolgwa*) — first character, same naming line as [juna](https://github.com/june-lab-hq/juna).

## Why

- **Zero dependencies**
- **ESM-first**, dual CJS export
- **< 2KB** minified+gzipped
- **TypeScript-first** — full inference, no `any`
- Simpler API than neverthrow, lower barrier than Effect-TS

## Usage

```typescript
import { Result, Option, isOk, isErr, isSome, isNone } from 'gyeol';

// Result: Ok or Err
const parsed = Result.fromThrowable(() => JSON.parse(input));

if (isOk(parsed)) {
  console.log(parsed.value);  // narrowed to Ok<T>
} else {
  console.error(parsed.error);  // narrowed to Err<E>
}

// Chaining
const result = Result.ok(2)
  .map(x => x * 3)           // Ok(6)
  .flatMap(x => x > 5 ? Result.ok(x) : Result.err('too small'))
  .match({
    ok: v => `value: ${v}`,
    err: e => `error: ${e}`,
  });

// fromPromise
const r = await Result.fromPromise(fetch('/api/data'), e => new NetworkError(e));

// Option: Some or None
const maybeUser = Option.fromNullable(users.find(u => u.id === id));

const name = maybeUser
  .map(u => u.name)
  .unwrapOr('Anonymous');

if (isSome(maybeUser)) {
  console.log(maybeUser.value);  // narrowed to Some<User>
}
```

## API

### Result

| Function | Description |
|---|---|
| `Result.ok(value)` | Create an Ok result |
| `Result.err(error)` | Create an Err result |
| `Result.fromThrowable(fn, mapErr?)` | Wrap a throwing function |
| `Result.fromPromise(promise, mapErr?)` | Wrap a Promise |
| `isOk(result)` | Type guard — narrows to Ok |
| `isErr(result)` | Type guard — narrows to Err |

**Methods on Ok/Err:** `map`, `flatMap`, `mapErr`, `unwrapOr`, `match`, `isOk`, `isErr`

### Option

| Function | Description |
|---|---|
| `Option.some(value)` | Create a Some option |
| `Option.none` | The singleton None value |
| `Option.fromNullable(value)` | Wrap a nullable value |
| `isSome(option)` | Type guard — narrows to Some |
| `isNone(option)` | Type guard — narrows to None |

**Methods on Some/None:** `map`, `flatMap`, `unwrapOr`, `match`, `isSome`, `isNone`

## License

MIT
