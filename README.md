<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/code-dark.png">
    <img src="docs/code.png" width="100%" alt="PBCode">
  </picture>
</p>

<p align="center"><strong>Portable inputs for Chinese charts</strong></p>
<p align="center">
  <a href="README.zh.md">中文</a> · <a href="#integration">Usage</a> · <a href="python/README.md">Python</a> · <a href="SPEC.md">Spec</a>
</p>

PBCode encodes a chart’s original inputs in a single line. A second app can read the time, numbers and calculation options, then use its own engine. Both steps work offline. No account or PBEngine installation is required.

## Try the example

The curve above was drawn from this code. It holds a Meihua reading with the numbers **6, 1 and 3**.

```text
PB1000G2085VV2DBC8D0C1GC083MPMJQP
```

From the root of this checkout, run the [standalone example](examples/meihua.cjs) with Node.js 12 or later. There are no packages to install.

```sh
node examples/meihua.cjs PB1000G2085VV2DBC8D0C1GC083MPMJQP
```

The third line changes **水天需 (Waiting)** into **水泽节 (Limitation)**. PBCode recovers the inputs. The example computes both hexagrams independently.

## Integration

For the **1.1 development build**, copy [index.js](index.js) into your project. Include [index.d.ts](index.d.ts) for TypeScript. If you installed 1.0 from npm, use the [original API](#original-api).

```js
const { pack, unpack } = require('./index.js')

const code = pack({
  method: 'meihua',
  at: '2026-12-10T14:03:27+08:00',
  numbers: [6, 1, 3]
})

const record = unpack(code)
console.log(record.numbers) // [6, 1, 3]
```

In a browser, load `<script src="./index.js"></script>` and call `PBCode.unpack(code)`. You can host the link yourself and read a `pbc` parameter with `URLSearchParams`. The development build of [PBEngine](https://github.com/PBlossom-Labs/pbengine) also accepts the result through `replay(record)`.

### Supported inputs

All records include `method` and `at`, a local time with seconds and an explicit UTC offset. The [test cases](test/replay.json) pair each input with its canonical code.

| Method | Additional inputs |
| --- | --- |
| Meihua · `meihua` | Three `numbers` for the upper trigram, lower trigram and moving line |
| Xiao Liu Ren · `xiaoliuren` | Three `numbers`, omitted for the calendar method |
| Da Liu Ren · `liuren` | Optional `longitude`, `overrides` and `sheHai` |
| BaZi · `bazi` | Optional `gender`. For midnight rollover use `dayBoundary: '00:00'`. Default 23:00 |
| Zi Wei Dou Shu · `ziwei` | Required `gender`, either `male` or `female` |
| Qimen · `qimen` | Time alone for the hourly rotating Chai Bu method |
| Liu Yao · `liuyao` | Six `lines` from bottom to top, each an integer from 6 to 9 |

Two readers may use different calendar tables or conventions. Keep the original code and report any unsupported option. Older clients may reject the new methods. For archival fidelity, save the chart, software version and calculation rules alongside the code.

### Original API

Run `npm install @pblossom/code` to install the published package. Version 1.0 can read the original Meihua, Xiao Liu Ren and Da Liu Ren fields.

```js
const pbc = require('@pblossom/code')
const result = pbc.decode('PB1000G2085VV2DBC8D0C1GC083MPMJQP')
console.log(result.cast.numbers) // [6, 1, 3]
```

## Sharing and storage

- **Share inputs** with `pack` or strip annotations from an existing code with `identityOf`. A recipient can still read any birth time, gender or longitude in the record.
- **Keep notes** with `encode` and `decode`. The narrower `unpack` interface omits questions, tags and feedback.
- **Import a collection** with `readCollection`. Each [line](test/collection.pbc) yields a record or an error with a line number.

## Implement a reader

Use the [PB1 specification](SPEC.md) for the methods you support. Verify the [original vectors](test/vectors.json), [extended cases](test/replay.json), [invalid codes](test/invalid.json) and [unknown annotations](test/skip.json). Stop on unknown identity fields. Run `npm test` to check the JavaScript reference implementation.

[Issues and new methods](https://github.com/PBlossom-Labs/pbcode/issues) · [MIT](LICENSE)
