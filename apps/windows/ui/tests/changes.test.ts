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

function windowStorage(): Storage {
  const kept = new Map<string, string>();
  return {
    getItem: (key: string) => kept.get(key) ?? null,
    setItem: (key: string, value: string) => void kept.set(key, value),
  } as Storage;
}

// spec: updates R6
test("a first install stays quiet after completing Setup and restarting the same version", () => {
  const storage = windowStorage();
  assert.equal(changesUnseen("0.7.0", false, storage), false);
  assert.equal(changesUnseen("0.7.0", false, storage), false);
  assert.equal(changesUnseen("0.7.0", true, storage), false);
  assert.equal(changesUnseen("0.8.0", true, storage), true);
});

// spec: updates R6
test("an existing setup without a seen marker offers news until Settings is opened", () => {
  const storage = windowStorage();
  assert.equal(changesUnseen("0.7.0", true, storage), true);
  assert.equal(changesUnseen("0.7.0", true, storage), true);
  changesSeen("0.7.0", storage);
  assert.equal(changesUnseen("0.7.0", true, storage), false);
  assert.equal(changesUnseen("0.8.0", true, storage), true);
  changesSeen("0.8.0", storage);
  assert.equal(changesUnseen("0.8.0", true, storage), false);
});

// spec: updates R6
test("unfinished Setup does not consume an update when a previous version was seen", () => {
  const storage = windowStorage();
  changesSeen("0.6.0", storage);
  assert.equal(changesUnseen("0.7.0", false, storage), false);
  assert.equal(changesUnseen("0.7.0", true, storage), true);
  changesSeen("0.7.0", storage);
  assert.equal(changesUnseen("0.7.0", false, storage), false);
  assert.equal(changesUnseen("0.7.0", true, storage), false);
});

// spec: updates R6
test("upgrading during unfinished first Setup does not replace the initial version marker", () => {
  const storage = windowStorage();
  assert.equal(changesUnseen("0.7.0", false, storage), false);
  assert.equal(changesUnseen("0.8.0", false, storage), false);
  assert.equal(changesUnseen("0.8.0", true, storage), true);
});

// spec: updates R6
test("unavailable window storage does not prevent Setup or Settings from opening", () => {
  const deniedRead = {
    getItem: () => { throw new Error("storage denied"); },
    setItem: () => { throw new Error("storage denied"); },
  } as unknown as Storage;
  const deniedWrite = {
    getItem: () => null,
    setItem: () => { throw new Error("storage denied"); },
  } as unknown as Storage;
  assert.equal(changesUnseen("0.7.0", false, deniedRead), false);
  assert.equal(changesUnseen("0.7.0", true, deniedRead), false);
  assert.equal(changesUnseen("0.7.0", false, deniedWrite), false);
  assert.doesNotThrow(() => changesSeen("0.7.0", deniedWrite));
});

// spec: updates R6
test("a denied localStorage getter is nonfatal at launch and when Settings opens", () => {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    get: () => { throw new Error("storage denied"); },
  });
  try {
    assert.equal(changesUnseen("0.7.0", false), false);
    assert.equal(changesUnseen("0.7.0", true), false);
    assert.doesNotThrow(() => changesSeen("0.7.0"));
  } finally {
    if (descriptor) Object.defineProperty(globalThis, "localStorage", descriptor);
    else Reflect.deleteProperty(globalThis, "localStorage");
  }
});
