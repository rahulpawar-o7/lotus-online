import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { slugify, parseDates, datesToText, kindLabel } from "../src/lib/cms.ts";

describe("slugify", () => {
  it("converts titles into clean URL slugs", () => {
    assert.equal(slugify("MPESB Police Constable 2026!"), "mpesb-police-constable-2026");
    assert.equal(slugify("  GST & ITR Filing  "), "gst-itr-filing");
  });

  it("falls back to update for non-Latin only strings", () => {
    assert.equal(slugify("मध्यप्रदेश योजना"), "update");
  });

  it("truncates long slugs to 70 chars", () => {
    assert.ok(slugify("a".repeat(120)).length <= 70);
  });
});

describe("parseDates / datesToText", () => {
  it("parses label: date lines and serializes back", () => {
    const parsed = parseDates("Exam date: 2026-07-01\nAdmit card: 2026-06-20\n\nNo colon line");
    assert.deepEqual(parsed, [
      { label: "Exam date", date: "2026-07-01" },
      { label: "Admit card", date: "2026-06-20" },
      { label: "No colon line", date: "" },
    ]);
    assert.equal(
      datesToText([{ label: "Exam date", date: "2026-07-01" }, { label: "Result", date: "TBA" }]),
      "Exam date: 2026-07-01\nResult: TBA"
    );
    assert.equal(datesToText(null), "");
  });
});

describe("kindLabel", () => {
  it("returns readable labels and falls back to raw value", () => {
    assert.equal(kindLabel("scheme"), "Government Scheme");
    assert.equal(kindLabel("vacancy"), "Job Vacancy");
    assert.equal(kindLabel("custom_kind"), "custom_kind");
  });
});
