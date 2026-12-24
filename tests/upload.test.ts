import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { sniff } from "../src/lib/upload.ts";

describe("sniff magic bytes", () => {
  it("detects JPEG, PNG, WebP, and PDF", () => {
    assert.equal(sniff(new Uint8Array([0xff, 0xd8, 0xff, 0xe0])), "image/jpeg");
    assert.equal(sniff(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a])), "image/png");
    assert.equal(sniff(new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50])), "image/webp");
    assert.equal(sniff(new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d])), "application/pdf");
  });

  it("rejects unknown or spoofed files", () => {
    assert.equal(sniff(new Uint8Array([0x3c, 0x73, 0x76, 0x67])), null); // <svg
    assert.equal(sniff(new Uint8Array([0x4d, 0x5a, 0x90, 0x00])), null); // PE/exe
    assert.equal(sniff(new Uint8Array([])), null);
  });
});
