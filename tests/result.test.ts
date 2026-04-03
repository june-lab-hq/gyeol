import { describe, it, expect, vi } from "vitest";
import {
  ok,
  err,
  Ok,
  Err,
  fromThrowable,
  fromPromise,
  type Result,
} from "../src/result.js";

describe("ok()", () => {
  it("creates an Ok instance with the given value", () => {
    const r = ok(42);
    expect(r).toBeInstanceOf(Ok);
    expect(r.value).toBe(42);
    expect(r._tag).toBe("Ok");
  });

  it("works with various value types", () => {
    expect(ok("hello").value).toBe("hello");
    expect(ok(null).value).toBeNull();
    expect(ok({ x: 1 }).value).toEqual({ x: 1 });
  });
});

describe("err()", () => {
  it("creates an Err instance with the given error", () => {
    const r = err("oops");
    expect(r).toBeInstanceOf(Err);
    expect(r.error).toBe("oops");
    expect(r._tag).toBe("Err");
  });

  it("works with Error objects and arbitrary values", () => {
    const e = new Error("fail");
    expect(err(e).error).toBe(e);
    expect(err(404).error).toBe(404);
  });
});

describe("Ok#isOk / isErr", () => {
  it("isOk returns true for Ok", () => {
    expect(ok(1).isOk()).toBe(true);
  });

  it("isErr returns false for Ok", () => {
    expect(ok(1).isErr()).toBe(false);
  });
});

describe("Err#isOk / isErr", () => {
  it("isOk returns false for Err", () => {
    expect(err("x").isOk()).toBe(false);
  });

  it("isErr returns true for Err", () => {
    expect(err("x").isErr()).toBe(true);
  });
});

describe("Ok#map", () => {
  it("transforms the value", () => {
    const r = ok(2).map((x) => x * 3);
    expect(r.value).toBe(6);
    expect(r).toBeInstanceOf(Ok);
  });

  it("inference works correctly", () => {
    const r: Ok<string> = ok(42).map((x) => x.toString());
    expect(r.value).toBe("42");
  });
});

describe("Err#map", () => {
  it("passes through without calling the function", () => {
    const fn = vi.fn();
    const r = err("oops").map(fn);
    expect(fn).not.toHaveBeenCalled();
    expect(r).toBeInstanceOf(Err);
    expect(r.error).toBe("oops");
  });
});

describe("Ok#flatMap", () => {
  it("chains into an Ok", () => {
    const r = ok(5).flatMap((x) => ok(x + 1));
    expect(r).toBeInstanceOf(Ok);
    expect((r as Ok<number>).value).toBe(6);
  });

  it("chains into an Err", () => {
    const r = ok(5).flatMap<number, string>(() => err("bad"));
    expect(r).toBeInstanceOf(Err);
    expect((r as Err<string>).error).toBe("bad");
  });
});

describe("Err#flatMap", () => {
  it("passes through without calling the function", () => {
    const fn = vi.fn();
    const r = err("oops").flatMap(fn);
    expect(fn).not.toHaveBeenCalled();
    expect(r).toBeInstanceOf(Err);
    expect(r.error).toBe("oops");
  });
});

describe("Ok#mapErr", () => {
  it("passes through without transforming (no error)", () => {
    const fn = vi.fn();
    const r = ok(1).mapErr(fn);
    expect(fn).not.toHaveBeenCalled();
    expect(r).toBeInstanceOf(Ok);
    expect(r.value).toBe(1);
  });
});

describe("Err#mapErr", () => {
  it("transforms the error", () => {
    const r = err(404).mapErr((code) => `HTTP ${code}`);
    expect(r).toBeInstanceOf(Err);
    expect(r.error).toBe("HTTP 404");
  });
});

describe("Ok#unwrapOr", () => {
  it("returns the contained value", () => {
    expect(ok(7).unwrapOr(0)).toBe(7);
  });
});

describe("Err#unwrapOr", () => {
  it("returns the fallback value", () => {
    expect(err("x").unwrapOr(99)).toBe(99);
  });
});

describe("Ok#match", () => {
  it("calls onOk and returns its result", () => {
    const result = ok(3).match(
      (v) => v * 2,
      () => -1
    );
    expect(result).toBe(6);
  });
});

describe("Err#match", () => {
  it("calls onErr and returns its result", () => {
    const result = err("fail").match(
      () => "ok",
      (e) => `error: ${e}`
    );
    expect(result).toBe("error: fail");
  });
});

describe("fromThrowable", () => {
  it("returns Ok when function succeeds", () => {
    const r = fromThrowable(() => JSON.parse('{"x":1}'));
    expect(r).toBeInstanceOf(Ok);
    expect((r as Ok<unknown>).value).toEqual({ x: 1 });
  });

  it("returns Err when function throws", () => {
    const r = fromThrowable(() => JSON.parse("invalid json"));
    expect(r).toBeInstanceOf(Err);
    expect((r as Err<unknown>).error).toBeInstanceOf(SyntaxError);
  });

  it("applies mapError when provided", () => {
    const r = fromThrowable(
      () => {
        throw new Error("boom");
      },
      (e) => `mapped: ${(e as Error).message}`
    );
    expect(r).toBeInstanceOf(Err);
    expect((r as Err<string>).error).toBe("mapped: boom");
  });
});

describe("fromPromise", () => {
  it("returns Ok when Promise resolves", async () => {
    const r = await fromPromise(Promise.resolve(42));
    expect(r).toBeInstanceOf(Ok);
    expect((r as Ok<number>).value).toBe(42);
  });

  it("returns Err when Promise rejects", async () => {
    const r = await fromPromise(Promise.reject(new Error("rejected")));
    expect(r).toBeInstanceOf(Err);
    expect((r as Err<unknown>).error).toBeInstanceOf(Error);
  });

  it("applies mapError when provided", async () => {
    const r = await fromPromise(
      Promise.reject(new Error("net")),
      (e) => ({ code: 500, message: (e as Error).message })
    );
    expect(r).toBeInstanceOf(Err);
    expect((r as Err<{ code: number; message: string }>).error).toEqual({
      code: 500,
      message: "net",
    });
  });
});

describe("Result type guard narrowing", () => {
  function process(r: Result<number, string>): string {
    if (r.isOk()) {
      return `value: ${r.value}`;
    } else {
      return `error: ${r.error}`;
    }
  }

  it("narrows to Ok inside isOk() branch", () => {
    expect(process(ok(5))).toBe("value: 5");
  });

  it("narrows to Err inside isErr() branch", () => {
    expect(process(err("boom"))).toBe("error: boom");
  });
});
