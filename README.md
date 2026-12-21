# PBCode

[中文](README.zh.md) · [Specification](SPEC.md) · [Python](python/README.md)

PBC is an open format for sharing and archiving divination casts. A single line of text stores the inputs an app needs to recalculate a chart. It supports Meihua Yishu, Xiao Liuren and Da Liuren.

[Open the example in PBlossom](https://pblossom.art/?pbc=PB1000G2085VV2DBC8D0C1G620510QD68). This Meihua Yishu cast uses the numbers 3, 8 and 5 at 14:03:27 on 10 December 2026 (UTC+8).

## Quick start

Use Node.js 12 or later. Enter local time. The UTC offset defaults to +8 hours.

```bash
npm install @pblossom/code
```

```js
const pbc = require('@pblossom/code')

const code = pbc.encode({
  method: 'meihua',
  time: { y: 2026, mo: 12, d: 10, h: 14, mi: 3, s: 27 },
  numbers: [3, 8, 5],
})
console.log(pbc.format(code)) // PB100-0G208-5VV2D-BC8D0-C1G62-0510Q-D68
console.log(pbc.decode(code).cast.numbers) // [3, 8, 5]
```

You can also copy the [CommonJS module](index.js) and [TypeScript declarations](index.d.ts). There are no runtime dependencies.

## Sharing and archiving

- **Share or deduplicate casts.** Use `pbc.identityOf(code)` to keep only the chart inputs. Records with different annotations can share the same identity code.
- **Back up your records.** A full code can include the question, up to three tags and feedback. Anyone can decode it, so remove private annotations before sharing.
- **Store a collection.** Write one code per line in a [plain text file](SPEC.md#13-collections). Start comment lines with `#`.

PBC uses Crockford Base32 and a Bech32m checksum. If validation fails, check the original code. Each app applies its own calculation rules to the decoded inputs.

## Development

Run `npm test` from the repository root. For a new implementation, follow the [specification](SPEC.md) and check the [test vectors](test/) for valid codes, invalid codes and annotations to skip. Python and JavaScript share the same vectors.

The reference implementation in `index.js` is synced from PBlossom. [Open an issue](https://github.com/PBlossom-Labs/pbcode/issues) to propose a method or field, or to list a compatible app.

[MIT](LICENSE)
