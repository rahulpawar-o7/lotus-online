import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { extractMapsEmbedUrl, buildFallbackMapsEmbedUrl, isValidMapsEmbedInput } from "../src/lib/maps.ts";

describe("maps helpers", () => {
  it("accepts valid Google Maps embed URLs", () => {
    const url = "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3";
    assert.equal(extractMapsEmbedUrl(url), url);
    assert.equal(isValidMapsEmbedInput(url), true);
  });

  it("extracts src from pasted iframe snippet and decodes &amp;", () => {
    const snippet = `<iframe src="https://www.google.com/maps/embed?pb=abc&amp;hl=en" width="600" height="450"></iframe>`;
    assert.equal(extractMapsEmbedUrl(snippet), "https://www.google.com/maps/embed?pb=abc&hl=en");
    assert.equal(isValidMapsEmbedInput(snippet), true);
  });

  it("accepts output=embed URLs on maps.google.com", () => {
    const u = buildFallbackMapsEmbedUrl("LOTUS ONLINE SERVICES Khandwa");
    assert.equal(extractMapsEmbedUrl(u), u);
  });

  it("rejects non-Google, http, or javascript URLs", () => {
    assert.equal(extractMapsEmbedUrl("https://evil.example/maps/embed?pb=1"), null);
    assert.equal(extractMapsEmbedUrl("http://www.google.com/maps/embed?pb=1"), null);
    assert.equal(extractMapsEmbedUrl("javascript:alert(1)"), null);
    assert.equal(extractMapsEmbedUrl("https://www.google.com/search?q=khandwa"), null);
    assert.equal(isValidMapsEmbedInput("https://evil.example/foo"), false);
  });

  it("allows empty input in optional form validation", () => {
    assert.equal(extractMapsEmbedUrl(""), null);
    assert.equal(isValidMapsEmbedInput(""), true);
    assert.equal(isValidMapsEmbedInput("   "), true);
  });
});
