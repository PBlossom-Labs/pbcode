# pbcode for Python

Encode and decode Meihua Yishu, Xiao Liuren and Da Liuren casts using the [PBC format](https://github.com/PBlossom-Labs/pbcode/blob/main/SPEC.md). The package stores chart inputs in a single checksummed string. The receiving app calculates the chart.

## Quick start

Python 3.8 or later. No runtime dependencies. The example uses local time with the default UTC offset of +8 hours.

```sh
pip install pbcode
```

```python
import pbcode

code = pbcode.encode({
    "method": "meihua",
    "time": {"y": 2026, "mo": 12, "d": 10, "h": 14, "mi": 3, "s": 27},
    "numbers": [3, 8, 5],
})
pbcode.format(code)   # 'PB100-0G208-5VV2D-BC8D0-C1G62-0510Q-D68'

r = pbcode.decode("pb100-0g208-5vv2d-bc8d0-c1g62-0510q-d68")
r["cast"]       # {'method': 'meihua', 'time': {...}, 'numbers': [3, 8, 5]}
r["code"]       # canonical code
r["identity"]   # identity code: the cast without question, tags or feedback

try:
    pbcode.decode("PB1000G2085VV2DBC8D0C1G620510QD69")
except pbcode.CastCodeError as e:
    print(e.code, e.position, e)   # checksum 32 PBC 校验不通过，……
```

## API

Use `pbcode.identity_of(code)` before sharing. Full codes can include the question, tags and feedback.

Casts are plain dictionaries with the same keys as the JavaScript API (`method`, `time`, `offset`, `numbers`, `longitude`, `overrides`, `question`, `tags`, `accuracy`), so JSON maps 1:1.

| Python | JavaScript |
| --- | --- |
| `encode(cast, identity=False)` | `encode(cast, { identity })` |
| `decode(text)` | `decode(text)` |
| `identity_of(text)` | `identityOf(text)` |
| `read_collection(text)` | `readCollection(text)` (SPEC §13) |
| `format(code, group=5)` | `format(code, group)` |
| `normalize_input(text)` | `normalizeInput(text)` (SPEC §8) |
| `to_scene(cast)` / `from_scene(scene)` | `toScene` / `fromScene` (SPEC §7.3) |
| `CastCodeError` (`.code`, `.position`, `.field`, `.limit`) | `CastCodeError` |

Handle errors by `.code`. Messages are in Chinese.

## Tests

Run the shared [test vectors](https://github.com/PBlossom-Labs/pbcode/tree/main/test) from the `python/` directory of a repository checkout.

```sh
uv run --with pytest --with-editable . pytest
```

The randomized cross-check runs only when `node` is available.

MIT License.
