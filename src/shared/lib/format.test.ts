import { describe, expect, it } from "vitest";
import { cn } from "./cn";
import { fmt, formatCompact, formatNumber, formatTimeAgo } from "./format";

describe("formatters", () => {
  it("formats numbers with no-break spaces, a decimal comma and a true minus", () => {
    expect(formatNumber(12756)).toBe("12\u00a0756");
    expect(formatNumber(-12)).toBe("−12");
    expect(fmt(2.7255, 3)).toBe("2,726");
    expect(fmt(13.8, 2)).toBe("13,80");
  });

  it("writes large numbers in words", () => {
    expect(formatCompact(149_600_000)).toBe("149,6\u00a0mln");
    expect(formatCompact(27_000)).toBe("27\u00a0000");
  });

  it("tells how long ago something was", () => {
    const now = Date.UTC(2026, 5, 15, 12);
    const minute = 60_000;
    expect(formatTimeAgo(now + minute, now)).toBe("Hozirgina");
    expect(formatTimeAgo(now - 59 * minute, now)).toBe("59 daqiqa oldin");
    expect(formatTimeAgo(now - 60 * minute, now)).toBe("1 soat oldin");
    expect(formatTimeAgo(now - 24 * 60 * minute, now)).toBe("1 kun oldin");
    expect(formatTimeAgo(Date.UTC(2026, 0, 5, 12), now)).toBe("05.01.2026");
  });
});

describe("cn", () => {
  it("merges custom type styles without dropping colours", () => {
    expect(cn("type-h1 text-ink", "type-h2")).toBe("text-ink type-h2");
    expect(cn("duration-fast", "duration-slow")).toBe("duration-slow");
  });
});
