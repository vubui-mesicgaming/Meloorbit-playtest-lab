const assert = require("node:assert/strict");
const { createHash } = require("node:crypto");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { test } = require("node:test");

test("ZF-06F uses the pinned Zen Flow mix and no browser-local music route", () => {
  const folder = join(__dirname, "../games/zen-flow/zf-06f");
  const html = readFileSync(join(folder, "index.html"), "utf8");
  const audio = readFileSync(join(folder, "touch-zen-flow-preview.wav"));
  assert.match(html, /const touchExcerpt="\.\/touch-zen-flow-preview\.wav"/);
  assert.doesNotMatch(html, /melody-echo|localhost|127\.0\.0\.1|type="file"/);
  assert.equal(createHash("sha256").update(audio).digest("hex"), "20c02844be7b364c2e26f4a0f71e487d8be0a38d095ffd3c8fbbe98f0959cf7e");
  assert.equal(audio.readUInt16LE(22), 2);
  assert.equal(audio.readUInt32LE(24), 48000);
  assert.equal(audio.readUInt32LE(40) / 4, 1212632);
});
