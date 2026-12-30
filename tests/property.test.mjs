import { test } from "node:test";
import assert from "node:assert/strict";
import * as fc from "fast-check";
import {
  generatePin,
  generatePassphrase,
  generatePassword,
  validatePassword,
} from "../dist/index.js";
import { spawnSync } from "node:child_process";
test("generated passwords satisfy feasible rules", () => {
  fc.assert(
    fc.property(
      fc.integer({ min: 10, max: 128 }),
      fc.integer({ min: 0, max: 5 }),
      fc.boolean(),
      (length, min, excludeSimilar) => {
        const o = {
          length,
          minNumbers: min,
          minSymbols: min,
          excludeSimilar,
          exclude: "a@",
        };
        const p = generatePassword(o);
        assert.equal(p.length, length);
        assert.ok(validatePassword(p, o).valid);
        assert.ok((p.match(/[0-9]/g) ?? []).length >= min);
        assert.doesNotMatch(p, /[a@]/);
      },
    ),
    { numRuns: 500 },
  );
});
test("pins and bilingual phrases", () => {
  assert.match(generatePin(), /^\d{6}$/);
  for (const language of ["fr", "en"])
    assert.match(
      generatePassphrase({
        language,
        capitalize: true,
        separator: " ",
        words: 4,
      }),
      /^(\p{Lu}\p{Ll}+ ){3}\p{Lu}\p{Ll}+$/u,
    );
  assert.throws(() => generatePassphrase({ language: "xx" }));
});
const cli = (...a) =>
  spawnSync(process.execPath, ["dist/cli.js", ...a], { encoding: "utf8" });

test("CLI help prints examples and defaults without generating a secret", () => {
  const help = cli("--help");
  assert.equal(help.status, 0);
  assert.equal(help.stderr, "");
  assert.match(help.stdout, /password:.*20 characters/);
  assert.match(help.stdout, /passphrase:.*8 words/);
  assert.match(help.stdout, /pin:.*6 digits/);
  assert.deepEqual(help.stdout.trimEnd().split("\n").slice(5), [
    "Examples:",
    "  random-pwd-gen password --count 5",
    "  random-pwd-gen passphrase --lang fr",
    "  random-pwd-gen pin",
  ]);
  assert.equal(cli("pin", "--count", "2", "--help").stdout, help.stdout);
});

test("CLI validates modes and flags", () => {
  assert.match(cli("pin", "--count", "2").stdout, /^\d{6}\n\d{6}\n$/);
  assert.equal(cli("pin", "--words", "2").status, 1);
  assert.equal(
    cli("passphrase", "--lang", "fr").stdout.trim().split("-").length,
    8,
  );
  assert.match(cli("--no-symbols").stdout, /^[A-Za-z0-9]{20}\n$/);
});
