// What each version changed (docs/specs/updates.md R6).
import { test } from "node:test";
import assert from "node:assert/strict";
import { CHANGES, changesSeen, changesUnseen } from "../src/lib/changes.ts";
import { version } from "../src/lib/version.ts";

// spec: updates R6
test("the version the program is built with says what it changed, before the older ones", () => {
  assert.equal(CHANGES[0].version, version);
  for (const { lines } of CHANGES) {
    assert.ok(lines.length > 0 && lines.every((line) => line() !== ""));
  }
});

// spec: updates R6
test("what a version changed is offered until it is seen, and never to a first install", () => {
  const kept = new Map<string, string>();
  const storage = {
    getItem: (key: string) => kept.get(key) ?? null,
    setItem: (key: string, value: string) => void kept.set(key, value),
  } as Storage;
  assert.equal(changesUnseen("0.7.0", true, storage), true);
  changesSeen("0.7.0", storage);
  assert.equal(changesUnseen("0.7.0", true, storage), false);
  assert.equal(changesUnseen("0.8.0", true, storage), true);
  kept.clear();
  assert.equal(changesUnseen("0.7.0", false, storage), false);
  // The next launch of the same version, set up by now, offers nothing either.
  assert.equal(changesUnseen("0.7.0", true, storage), false);
});
