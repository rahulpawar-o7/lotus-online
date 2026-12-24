import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { statusOf, isStale, kindPath } from "../src/lib/status.ts";

describe("statusOf", () => {
  const now = new Date("2026-06-15T10:00:00Z");

  it("returns upcoming when start date is in the future", () => {
    assert.equal(statusOf("2026-07-30", "2026-06-20", now), "upcoming");
  });

  it("returns open when there is no last date", () => {
    assert.equal(statusOf(null, null, now), "open");
    assert.equal(statusOf(null, "2026-06-01", now), "open");
  });

  it("returns closing when last date is today or within 7 days", () => {
    assert.equal(statusOf("2026-06-15", "2026-06-01", now), "closing");
    assert.equal(statusOf("2026-06-22", "2026-06-01", now), "closing");
  });

  it("returns open when last date is more than 7 days away", () => {
    assert.equal(statusOf("2026-06-30", "2026-06-01", now), "open");
  });

  it("returns closed when last date has passed", () => {
    assert.equal(statusOf("2026-06-14", "2026-05-01", now), "closed");
  });
});

describe("isStale", () => {
  const now = new Date("2026-06-15T00:00:00Z");

  it("treats null verified date as stale", () => {
    assert.equal(isStale(null, now), true);
  });

  it("treats dates within 30 days as fresh", () => {
    assert.equal(isStale("2026-06-10", now), false);
    assert.equal(isStale("2026-05-16", now), false);
  });

  it("treats dates older than 30 days as stale", () => {
    assert.equal(isStale("2026-05-10", now), true);
  });
});

describe("kindPath", () => {
  it("routes scheme, vacancy, and other kinds correctly", () => {
    assert.equal(kindPath("scheme"), "/schemes");
    assert.equal(kindPath("vacancy"), "/vacancies");
    assert.equal(kindPath("scholarship"), "/updates");
    assert.equal(kindPath("result"), "/updates");
  });
});
