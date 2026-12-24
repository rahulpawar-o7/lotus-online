import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { pickLang, pickLangRequired } from "../src/lib/bilingual.ts";
import { T } from "../src/lib/i18n.ts";

describe("bilingual helpers", () => {
  it("picks Hindi when lang is hi and Hindi text is non-empty", () => {
    assert.equal(pickLang("hi", "English", "हिंदी"), "हिंदी");
    assert.equal(pickLangRequired("hi", "English", "हिंदी"), "हिंदी");
  });

  it("falls back to English when Hindi text is missing or whitespace", () => {
    assert.equal(pickLang("hi", "English", ""), "English");
    assert.equal(pickLang("hi", "English", "   "), "English");
    assert.equal(pickLang("hi", "English", null), "English");
  });

  it("returns English when lang is en and falls back to Hindi if English empty", () => {
    assert.equal(pickLang("en", "English", "हिंदी"), "English");
    assert.equal(pickLang("en", "", "हिंदी"), "हिंदी");
    assert.equal(pickLang("en", null, null), null);
  });
});

describe("i18n dictionary parity", () => {
  it("has matching top-level and nav keys in EN and HI", () => {
    assert.deepEqual(Object.keys(T.en).sort(), Object.keys(T.hi).sort());
    assert.deepEqual(Object.keys(T.en.nav).sort(), Object.keys(T.hi.nav).sort());
    assert.equal(T.en.trust.length, T.hi.trust.length);
  });
});
