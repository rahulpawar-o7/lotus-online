import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { SERVICES, CATEGORIES } from "../src/data/services.ts";
import { waLink } from "../src/lib/site.ts";

describe("services catalogue", () => {
  it("has 35 unique services belonging to valid categories", () => {
    assert.equal(SERVICES.length, 35);
    const slugs = new Set(SERVICES.map((s) => s.slug));
    assert.equal(slugs.size, 35);
    const catSlugs = new Set(CATEGORIES.map((c) => c.slug));
    for (const s of SERVICES) {
      assert.ok(catSlugs.has(s.cat), `Invalid category ${s.cat} on ${s.slug}`);
      assert.ok(s.en.trim().length > 0, `Missing en title on ${s.slug}`);
      assert.ok(s.hi.trim().length > 0, `Missing hi title on ${s.slug}`);
      assert.ok(s.desc.trim().length > 0, `Missing desc on ${s.slug}`);
    }
  });
});

describe("waLink", () => {
  it("encodes WhatsApp messages safely", () => {
    const link = waLink("Hello & Namaste", "919977061492");
    assert.equal(link, "https://wa.me/919977061492?text=Hello%20%26%20Namaste");
  });
});
