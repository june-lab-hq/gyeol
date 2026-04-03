import { describe, it, expect, vi } from "vitest";
import {
  some,
  none,
  Some,
  None,
  fromNullable,
  type Option,
} from "../src/option.js";

describe("some()", () => {
  it("creates a Some instance with the given value", () => {
    const o = some(42);
    expect(o).toBeInstanceOf(Some);
    expect(o.value).toBe(42);
    expect(o._tag).toBe("Some");
  });

  it("works with various value types", () => {
    expect(some("hello").value).toBe("hello");
    expect(some(false).value).toBe(false);
    expect(some({ a: 1 }).value).toEqual({ a: 1 });
  });
});

describe("none", () => {
  it("is a None singleton", () => {
    expect(none).toBeInstanceOf(None);
    expect(none._tag).toBe("None");
  });

  it("is always the same instance", () => {
    expect(none).toBe(none);
  });
});

describe("Some#isSome / isNone", () => {
  it("isSome returns true for Some", () => {
    expect(some(1).isSome()).toBe(true);
  });

  it("isNone returns false for Some", () => {
    expect(some(1).isNone()).toBe(false);
  });
});

describe("None#isSome / isNone", () => {
  it("isSome returns false for None", () => {
    expect(none.isSome()).toBe(false);
  });

  it("isNone returns true for None", () => {
    expect(none.isNone()).toBe(true);
  });
});

describe("Some#map", () => {
  it("transforms the value", () => {
    const o = some(2).map((x) => x * 5);
    expect(o).toBeInstanceOf(Some);
    expect(o.value).toBe(10);
  });

  it("inference works correctly", () => {
    const o: Some<string> = some(42).map((x) => x.toString());
    expect(o.value).toBe("42");
  });
});

describe("None#map", () => {
  it("passes through without calling the function", () => {
    const fn = vi.fn();
    const o = none.map(fn);
    expect(fn).not.toHaveBeenCalled();
    expect(o).toBeInstanceOf(None);
  });
});

describe("Some#flatMap", () => {
  it("chains into a Some", () => {
    const o = some(3).flatMap((x) => some(x + 1));
    expect(o).toBeInstanceOf(Some);
    expect((o as Some<number>).value).toBe(4);
  });

  it("chains into None", () => {
    const o = some(3).flatMap(() => none);
    expect(o).toBeInstanceOf(None);
  });
});

describe("None#flatMap", () => {
  it("passes through without calling the function", () => {
    const fn = vi.fn();
    const o = none.flatMap(fn);
    expect(fn).not.toHaveBeenCalled();
    expect(o).toBeInstanceOf(None);
  });
});

describe("Some#unwrapOr", () => {
  it("returns the contained value", () => {
    expect(some(7).unwrapOr(0)).toBe(7);
  });
});

describe("None#unwrapOr", () => {
  it("returns the fallback value", () => {
    expect(none.unwrapOr(99)).toBe(99);
  });

  it("returns the fallback for any type", () => {
    expect(none.unwrapOr("default")).toBe("default");
  });
});

describe("Some#match", () => {
  it("calls onSome and returns its result", () => {
    const result = some(4).match(
      (v) => v * 2,
      () => 0
    );
    expect(result).toBe(8);
  });
});

describe("None#match", () => {
  it("calls onNone and returns its result", () => {
    const result = none.match(
      (v) => `some: ${v}`,
      () => "nothing"
    );
    expect(result).toBe("nothing");
  });
});

describe("fromNullable", () => {
  it("returns Some for a truthy value", () => {
    const o = fromNullable(42);
    expect(o).toBeInstanceOf(Some);
    expect((o as Some<number>).value).toBe(42);
  });

  it("returns Some for 0 (falsy but not nullish)", () => {
    const o = fromNullable(0);
    expect(o).toBeInstanceOf(Some);
    expect((o as Some<number>).value).toBe(0);
  });

  it("returns Some for empty string (falsy but not nullish)", () => {
    const o = fromNullable("");
    expect(o).toBeInstanceOf(Some);
    expect((o as Some<string>).value).toBe("");
  });

  it("returns Some for false (falsy but not nullish)", () => {
    const o = fromNullable(false);
    expect(o).toBeInstanceOf(Some);
    expect((o as Some<boolean>).value).toBe(false);
  });

  it("returns None for null", () => {
    expect(fromNullable(null)).toBeInstanceOf(None);
  });

  it("returns None for undefined", () => {
    expect(fromNullable(undefined)).toBeInstanceOf(None);
  });
});

describe("Option type guard narrowing", () => {
  function describe(o: Option<number>): string {
    if (o.isSome()) {
      return `some: ${o.value}`;
    } else {
      return "none";
    }
  }

  it("narrows to Some inside isSome() branch", () => {
    expect(describe(some(5))).toBe("some: 5");
  });

  it("narrows to None inside isNone() branch", () => {
    expect(describe(none)).toBe("none");
  });
});
