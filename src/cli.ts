#!/usr/bin/env node
import { parseArgs } from "node:util";
import { generatePassword, generatePin, generatePassphrase } from "./index.js";
try {
  const { values: v, positionals: p } = parseArgs({
    allowPositionals: true,
    options: {
      help: { type: "boolean" },
      length: { type: "string" },
      count: { type: "string" },
      "no-symbols": { type: "boolean" },
      lang: { type: "string" },
      words: { type: "string" },
    },
  });
  const mode = p[0] ?? "password";
  if (v.help)
    console.log(
      `random-pwd-gen [password|pin|passphrase] [--count N]
password: --length N --no-symbols (default: 20 characters)
pin: --length N (default: 6 digits)
passphrase: --lang en|fr --words N (default: 8 words)

Examples:
  random-pwd-gen password --count 5
  random-pwd-gen passphrase --lang fr
  random-pwd-gen pin`,
    );
  else {
    const allowed: Record<string, string[]> = {
      password: ["length", "no-symbols"],
      pin: ["length"],
      passphrase: ["lang", "words"],
    };
    if (
      p.length > 1 ||
      !Object.hasOwn(allowed, mode) ||
      Object.keys(v).some((k) => k !== "count" && !allowed[mode].includes(k))
    )
      throw Error("Invalid arguments. See --help");
    for (const n of [v.count, v.length, v.words])
      if (n !== undefined && !/^\d+$/.test(n))
        throw Error("Expected decimal integers");
    const count = Number(v.count ?? 1);
    if (!Number.isInteger(count) || count < 1 || count > 1000)
      throw Error("Count must be 1–1000");
    const length = v.length === undefined ? undefined : Number(v.length);
    for (let i = 0; i < count; i++)
      console.log(
        mode === "pin"
          ? generatePin({ length })
          : mode === "passphrase"
            ? generatePassphrase({
                language: v.lang as "en" | "fr" | undefined,
                words: Number(v.words ?? 8),
              })
            : generatePassword({ length, symbols: !v["no-symbols"] }),
      );
  }
} catch (e) {
  console.error((e as Error).message);
  process.exitCode = 1;
}
