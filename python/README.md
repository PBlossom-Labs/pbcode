# PBCode for Python

在 Python 里读写七种排盘记录，保留原始时间和取法。只依赖标准库。<br>
Encode and decode chart inputs offline with the Python standard library.

[中文指南](https://github.com/PBlossom-Labs/pbcode/blob/main/README.zh.md) · [PB1 specification](https://github.com/PBlossom-Labs/pbcode/blob/main/SPEC.md)

## 安装 · Install

Python 3.8+。在包含本文件的 `python` 目录，用虚拟环境安装这份 1.1 开发版源码。<br>
In an active virtual environment, run the following from the directory containing this file. This installs the local development build.

```sh
python -m pip install .
```

使用 uv 时运行 `uv pip install .`。<br>
With uv, use `uv pip install .`.

## 跨应用复盘 · Read a record

```python
import pbcode

code = "PB1000G2085VV2DBC8D0C1GC083MPMJQP"
record = pbcode.unpack(code)
print(record["method"], record["numbers"])
print(record["at"])
assert pbcode.pack(record) == code
```

```text
meihua [6, 1, 3]
2026-12-10T14:03:27+08:00
```

把字典交给自己的排盘函数。可选的 PBEngine 开发版也能用 `pbengine.replay(record)` 复算。<br>
Pass the dictionary to your own calculator or to the optional PBEngine development build.

## 生成记录 · Create a code

```python
import pbcode

code = pbcode.pack({
    "method": "bazi",
    "at": "2026-02-10T23:30:00+08:00",
    "dayBoundary": "00:00",
    "gender": "female",
})
print(code)  # PB1000G8085Y3YXV60D0W0G42G10400M0ZM
```

这个例子明确使用零点换日。接收方只支持 23 点换日时，应保留原码并提示。码中仍含出生信息。<br>
This record requires a midnight rollover. Readers that only support 23:00 should keep the code and flag the difference. Birth details remain readable.

## API

- `pack(record)` · `unpack(code)`
- `encode(cast, identity=False)` · `decode(text)`
- `identity_of` · `read_collection`
- `format` · `normalize_input`
- `to_scene` · `from_scene`

`pack` 仅接受排盘条件。保留问事、标签、反馈请用 `encode` 和 `decode`。出错时看 `CastCodeError.code`。<br>
Use `encode` and `decode` for records with annotations. Handle errors by `CastCodeError.code`. Messages are in Chinese.

从完整仓库的本目录运行测试。装有 Node.js 时还会做跨语言比对。<br>
Run the shared tests from this directory in a full checkout. Node.js enables the randomized comparison.

```sh
uv run --with pytest --with-editable . pytest
```

MIT License
