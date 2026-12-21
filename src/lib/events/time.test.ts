import { describe, expect, it } from "vitest";
import { romeLocalToIso } from "./time";

describe("romeLocalToIso", () => {
  it("converts a Rome winter local time to UTC", () => {
    expect(romeLocalToIso("2026-01-15T10:00")).toBe("2026-01-15T09:00:00.000Z");
  });

  it("converts a Rome summer local time to UTC", () => {
    expect(romeLocalToIso("2026-07-15T10:00")).toBe("2026-07-15T08:00:00.000Z");
  });
});
