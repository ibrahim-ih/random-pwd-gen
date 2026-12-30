# random-pwd-gen

[![npm](https://img.shields.io/npm/v/random-pwd-gen)](https://www.npmjs.com/package/random-pwd-gen)
[![Monthly downloads](https://img.shields.io/npm/dm/random-pwd-gen)](https://www.npmjs.com/package/random-pwd-gen)
[![CI](https://img.shields.io/github/actions/workflow/status/ibrahim-ih/random-pwd-gen/main.yml?label=CI)](https://github.com/ibrahim-ih/random-pwd-gen/actions/workflows/main.yml)
[![Publish](https://img.shields.io/github/actions/workflow/status/ibrahim-ih/random-pwd-gen/publish.yml?label=publish)](https://github.com/ibrahim-ih/random-pwd-gen/actions/workflows/publish.yml)
[![Pages](https://img.shields.io/website?url=https%3A%2F%2Fibrahim-ih.github.io%2Frandom-pwd-gen%2F&label=Pages)](https://ibrahim-ih.github.io/random-pwd-gen/)
[![License](https://img.shields.io/npm/l/random-pwd-gen)](LICENSE)
[![Node.js](https://img.shields.io/node/v/random-pwd-gen)](https://nodejs.org/)

Generate passwords, passphrases and PINs in Node.js or a browser. Use one policy to create passwords and validate user input. The library uses Web Crypto and has no runtime dependencies.

**[Quick start](#quick-start) · [Interactive demo](#interactive-demo) · [Policies](#policies) · [CLI](#cli-and-phrases) · [API](#api-reference) · [Contributors](#contributors) · [Development](#development)**

## Interactive demo

[Try the live generator](https://ibrahim-ih.github.io/random-pwd-gen/) · [View the package on npm](https://www.npmjs.com/package/random-pwd-gen)

![French playground with a masked password and matching JavaScript example](docs/playground.png)

Choose **Account** for a 24-character password with all four groups, **Phrase** for eight independent words, or **Code** for a six-digit PIN. Adjust the settings and switch between ESM and CommonJS. **Copy code** copies the recipe. **Copy** under the result copies the current secret.

To preview the page from the checkout, run `npm ci` and `npm run build`, then open `build/index.html`. The downloaded file works offline. Switch between French and English with the language button.

## Quick start

Requirements: Node.js 22+ for the CLI and build, or a modern browser with Web Crypto for bundled applications.

Install the [npm package](https://www.npmjs.com/package/random-pwd-gen) in your project directory.

```sh
npm install random-pwd-gen
```

Use `random-pwd-gen/core` for passwords and PINs without the dictionaries.

```ts
import { generatePassword, generatePasswords } from "random-pwd-gen/core";

const password = generatePassword(); // 20 characters
const readable = generatePassword({ length: 24, preset: "readable" });
const batch = generatePasswords(5, { length: 32, preset: "url-safe" });
```

### CommonJS

```js
const { generatePin, generatePassphrase } = require("random-pwd-gen");

const pin = generatePin({ length: 6 }); // string, preserves leading zeros
const phrase = generatePassphrase({ language: "fr", words: 8, separator: "-" });
```

## Policies

Use an exact length for generated credentials. Use a minimum length when checking user input of different lengths.

```ts
import {
  generatePassword,
  generatePasswords,
  createPolicy,
  validatePassword,
} from "random-pwd-gen";
const rules = createPolicy({
  minLength: 20,
  minNumbers: 2,
  rules: { symbols: { min: 2, allowed: "!@" } },
  exclude: ["0", "O"],
  maxConsecutiveRepeats: 3,
});
const secret = generatePassword(rules);
const result = validatePassword(secret, rules);
const batch = generatePasswords(5, rules);
```

### Password options

| Option                              | Default           | Behavior                                                                                                                                              |
| ----------------------------------- | ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `length`                            | 20 for generation | Exact size, 1–4096. Without an explicit length, generation grows to meet minimums.                                                                    |
| `minLength`                         | 1                 | Validation floor. Specify this explicitly when validating input.                                                                                      |
| `preset`                            | `strong`          | `readable` excludes similar characters, `alphanumeric` omits symbols, `url-safe` uses only `-` and `_` as symbols. Explicit options override presets. |
| `lowercase`, `uppercase`, `numbers` | true              | Allow each ASCII group. Enabling a group does not require it.                                                                                         |
| `symbols`                           | true              | Use false to disable or pass a punctuation string such as `"!@"`.                                                                                     |
| `exclude`, `excludeSimilar`         | empty, false      | Remove individual characters with a string or string array, or skip lookalikes.                                                                       |
| `rules`                             | none              | Set `min` per group. `rules.symbols.allowed` restricts punctuation.                                                                                   |
| `minNumbers`, `minSymbols`          | 0                 | Shorthand. Explicit group minimums take precedence.                                                                                                   |
| `maxConsecutiveRepeats`             | 4096              | Maximum run of identical characters. Set 1 to prevent adjacent duplicates.                                                                            |

### Allow or require

`numbers: true` allows digits, which is already the default. `minNumbers: 1` requires at least one. The same input shows the difference:

```ts
import { validatePassword } from "random-pwd-gen/core";

const sample = "example-only";

validatePassword(sample, { numbers: true });
// { valid: true, errors: [] }

validatePassword(sample, { minNumbers: 1 });
// { valid: false, errors: ["MIN_NUMBERS"] }
```

The other groups work the same way. `minSymbols` is the shorthand for symbols, and `rules` sets a minimum for any group, such as `rules: { uppercase: { min: 1 } }`. Setting a group to `false` forbids its characters, so a policy that also requires them throws a `RangeError`.

### Handling errors

An invalid policy throws. A valid policy applied to a noncompliant string returns error codes.

```ts
import { validatePassword } from "random-pwd-gen/core";

const check = validatePassword("example", { minLength: 16, minNumbers: 2 });
// { valid: false, errors: ["MIN_LENGTH", "MIN_NUMBERS"] }
```

## Migrating from the class API

The default class remains available. In the named API, `numbers: true` keeps the other default groups enabled. To generate only numbers, use `generatePin` or explicitly disable the remaining groups.

```ts
import PasswordGenerator from "random-pwd-gen";
const password = new PasswordGenerator({
  length: 20,
  useNumbers: true,
  useLowercase: true,
  useUppercase: true,
  useSymbols: "!@",
  requireOneCharFromEachPool: true,
}).generate();
```

With no categories specified all four are enabled. Otherwise select each desired category. Default length 12 (1–4096). Use excludeChars or excludeSimilarChars to filter before drawing. Custom symbols must be ASCII punctuation. Invalid configurations throw. Avoid logging secrets.

## CLI and phrases

After installation run npx random-pwd-gen --help. Output goes to stdout, so avoid shared terminals and CI logs.

    npx random-pwd-gen --length 32 --count 3 --no-symbols
    npx random-pwd-gen passphrase --lang fr --words 8
    npx random-pwd-gen pin --length 6

Use generatePin({length:6}) for numeric strings including leading zeros. Rate limits and expiry belong in the application. generatePassphrase({language:'fr',words:8,separator:'-',capitalize:true}) draws independently from 2048 words per language (English default, French optional). See NOTICE.md. These phrases are not wallet recovery phrases.

## Framework examples

See [React](examples/React.tsx), [Vue](examples/Vue.vue), [Angular](examples/Angular.ts) and [Node](examples/node.mjs). These snippets display generated values for demonstration. Avoid displaying secrets on shared screens.

## Release history

Tags 1.2.0 through 2.2.0 have simulated commit and tag dates. For publication dates, see the [npm version history](https://www.npmjs.com/package/random-pwd-gen?activeTab=versions).

## API reference

| Export                                | Contract                                                                                                     |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| generatePassword(policy?)             | Returns a string. Default size 20, raised for minimums and mandatory separators.                             |
| generatePasswords(count, policy?)     | 1–1000 independent draws. Duplicates are possible.                                                           |
| generatePasswordWithMetadata(policy?) | Returns password, length, entropyBits. The estimate uses the effective alphabet after exclusions.            |
| createPolicy(policy?)                 | Checks options and returns an independent copy. Use plain objects.                                           |
| validatePassword(value, policy?)      | Returns valid and errors. The default generation size is not a validation minimum. Set minLength explicitly. |
| generatePassphrase(options?)          | 2–128 words, separator up to 32 UTF-16 units. The site uses a hyphen and 11 bits per word.                   |
| generatePin(options?)                 | 1–128 digits, default 6.                                                                                     |

Lengths must be integers. Validation codes are MIN_LENGTH, MAX_LENGTH (above 4096), LENGTH, INVALID_CHARACTER, MIN_LOWERCASE, MIN_UPPERCASE, MIN_NUMBERS, MIN_SYMBOLS and REPEATS. The supported character sets are ASCII letters, digits and punctuation. Custom punctuation replaces the default set. An enabled group is optional unless its minimum is positive. Presets can be overridden. A PIN or short password can satisfy a policy while remaining easy to guess.

The CLI writes one value per line. Use decimal integers. The browser playground never saves values. Clipboard managers and screenshots can retain a copy.

## Security and privacy

No analytics, remote scripts or password storage are used by the demo. Avoid logging secrets. Clipboard history may retain copied values. Constrained outputs are not necessarily uniform across all compliant strings. Entropy is reported only when supported by the sampling model. A one-character alphabet has zero entropy. See [security reporting](SECURITY.md).

## Contributors

New here? Start with [a good first issue](https://github.com/ibrahim-ih/random-pwd-gen/labels/good%20first%20issue), such as [adding CLI examples](https://github.com/ibrahim-ih/random-pwd-gen/issues/7). For larger tasks, see [help wanted](https://github.com/ibrahim-ih/random-pwd-gen/labels/help%20wanted) and the [public roadmap](ROADMAP.md).

Read the [contribution guide](CONTRIBUTING.md), fork the project and open your pull request against **develop**. Documentation, tests, translations and accessibility improvements are welcome. Thank you to [everyone who has contributed](https://github.com/ibrahim-ih/random-pwd-gen/graphs/contributors).

[Discussions](https://github.com/ibrahim-ih/random-pwd-gen/discussions) · [Support](SUPPORT.md) · [Code of conduct](CODE_OF_CONDUCT.md) · [Governance](GOVERNANCE.md) · [Report a vulnerability privately](SECURITY.md)

## Development

| Command           | Purpose                                                     |
| ----------------- | ----------------------------------------------------------- |
| `npm ci`          | Install locked development tools                            |
| `npm run check`   | Check formatting and TypeScript                             |
| `npm test`        | Build and run unit and property tests                       |
| `npm run smoke`   | Install the packed archive and check imports, types and CLI |
| `npm run browser` | Run offline mobile and desktop checks in Google Chrome      |
| `npm run bench`   | Measure local generation throughput                         |

## Releases and GitHub Pages

Stable version tags trigger tests, npm publication, verification of the public package, deployment of the [live demo](https://ibrahim-ih.github.io/random-pwd-gen/) and a [GitHub Release](https://github.com/ibrahim-ih/random-pwd-gen/releases) with checksums. Branch pushes run checks only. See the [release and recovery guide](RELEASING.md).

## License

[MIT](LICENSE) · [Dictionary notices](NOTICE.md) · [Changelog](CHANGELOG.md)
