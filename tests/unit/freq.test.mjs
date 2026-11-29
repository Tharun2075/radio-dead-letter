// freq.test.mjs: the no-JS server render and the browser show the same dead frequency per address.
import test from "node:test";
import assert from "node:assert/strict";
import { normalise, deadFrequency } from "../../public/js/guess.js";

globalThis.HTMLRewriter ??= class {};
const { serverFreq } = await import("../../functions/_middleware.js");
const browserFreq = (path) => deadFrequency(normalise(path)); // what strip.js rdlFreq computes

const PATHS = ["/weather/mooon", "/cats/are/liquid", "/abuot", "/scheduel", "/archive/old-show.html", "/OPERATORS/", "/%E0%A4%B0%E0%A5%87%E0%A4%A1%E0%A4%BF%E0%A4%AF%E0%A5%8B", "/a//b///c", "/about/index", "/xyzzy?q=1"];

test("server frequency equals browser frequency for 10 paths", () => {
  for (const p of PATHS) assert.equal(serverFreq(p), browserFreq(p), p);
});

test("three nonsense addresses tune to three different frequencies", () => {
  const f = ["/weather/mooon", "/cats/are/liquid", "/abuot"].map(serverFreq);
  assert.equal(new Set(f).size, 3, f.join(","));
  for (const k of f) assert.match(k, /^4\d\d\.\d$/);
});
