import { describe, expect, test } from "vitest";
import { AutoAvatar } from "../index";

describe("AutoAvatar", () => {
  test("uses a provided OpenAvatar hash as a generated image source", () => {
    const source = AutoAvatar("user-123", "op-custom-hash");

    expect(source.type).toBe("openavatar");
    if (source.type !== "openavatar") {
      throw new Error("Expected an OpenAvatar source.");
    }
    expect(source.hash).toBe("op-custom-hash");
    expect(source.src).toContain("data:image/svg+xml;charset=UTF-8,");
  });

  test("uses a provided URL as an external image source", () => {
    expect(AutoAvatar("user-123", "https://example.com/avatar.png")).toEqual({
      type: "image",
      src: "https://example.com/avatar.png"
    });
  });

  test("uses the user id or name as a stable fallback hash when avatar is blank", () => {
    const first = AutoAvatar("user-123", "");
    const second = AutoAvatar("user-123");
    const other = AutoAvatar("user-456");

    expect(first.type).toBe("openavatar");
    if (first.type !== "openavatar") {
      throw new Error("Expected an OpenAvatar source.");
    }
    expect(first.hash).toBe("user-123");
    expect(first.src).toBe(second.src);
    expect(other.src).not.toBe(first.src);
  });
});
