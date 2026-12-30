<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/code-dark.png">
    <img src="docs/code.png" width="100%" alt="PBCode">
  </picture>
</p>

<p align="center"><strong>一行记录码，在不同工具间复盘</strong></p>
<p align="center">
  <a href="README.md">English</a> · <a href="#接入">接入</a> · <a href="python/README.md">Python</a> · <a href="SPEC.zh.md">格式规范</a>
</p>

PBCode 把排盘需要的时间、报数和取法写成一行文本。接收方读出原始条件，沿用自己的排盘算法。整个过程可以离线完成，无需账号、服务器或 PBEngine。

## 试读一条记录

下面这条码生成了页首的流纹。它记录了一次梅花起卦，报数为 **6、1、3**。

```text
PB1000G2085VV2DBC8D0C1GC083MPMJQP
```

在这份源码的根目录，用 Node.js 12 或更高版本运行[独立示例](examples/meihua.cjs)。无需安装依赖。

```sh
node examples/meihua.cjs PB1000G2085VV2DBC8D0C1GC083MPMJQP
```

**水天需 → 水泽节，三爻动。** 示例自己计算卦象。PBCode 负责读出三个数和起卦时刻。

## 接入

以下以 **1.1 开发版源码**为准。把 [index.js](index.js) 放进项目，TypeScript 项目一并复制 [index.d.ts](index.d.ts)。若使用已发布的 1.0 包，请看[旧版入口](#旧版入口)。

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

在网页里用 `<script src="./index.js"></script>` 加载同一文件，再调用 `PBCode.unpack(code)`。从链接接收时，可以用 `URLSearchParams` 读取自己网站的 `pbc` 参数。若使用 [PBEngine](https://github.com/PBlossom-Labs/pbengine)，新版的 `replay(record)` 可以直接接收这份数据。

### 七种排盘

每条记录都要有 `method` 和 `at`。时间精确到秒，带 UTC 偏移。点击[对照样例](test/replay.json)查看完整输入和对应的码。

| 方法 | 还要提供什么 |
| --- | --- |
| 梅花 `meihua` | `numbers` 三个原数，依次取上卦、下卦、动爻 |
| 小六壬 `xiaoliuren` | 按时间起盘可省略 `numbers`，报数时填三个数 |
| 大六壬 `liuren` | 可选经度、手动取法和 `sheHai` |
| 八字 `bazi` | 可选 `gender`，默认 23 点换日，零点换日写 `dayBoundary: '00:00'` |
| 紫微斗数 `ziwei` | `gender` 取 `male` 或 `female` |
| 奇门遁甲 `qimen` | 只需时间，按时家转盘拆补法复算 |
| 六爻 `liuyao` | `lines` 从初爻到上爻，六个 6 至 9 的整数 |

两个应用都能读码，仍可能采用不同的历表或排法。对方不支持某项取法时，请保留原码并说明差异。旧版应用可能不认识新增方法。精确存档时另存软件版本、取法和原盘。

### 旧版入口

`npm install @pblossom/code` 安装已发布的包。1.0 版可用下列写法读取梅花、小六壬和大六壬的原有字段。

```js
const pbc = require('@pblossom/code')
const result = pbc.decode('PB1000G2085VV2DBC8D0C1GC083MPMJQP')
console.log(result.cast.numbers) // [6, 1, 3]
```

## 分享与归档

- **只发排盘条件**　用 `pack` 生成记录码或用 `identityOf` 去掉旧码里的附注。出生时刻、性别和经度仍可读出，分享前请确认。
- **连同附注保存**　用 `encode`、`decode` 处理问事、标签和反馈。只用 `unpack` 不会返回这些内容。
- **批量导入**　用 `readCollection` 读取[每行一条码的文本](test/collection.pbc)。单条错误有行号，不影响其他记录。

## 自己实现

按 [PB1 规范](SPEC.zh.md)读写，或只支持需要的方法。先核对[旧码](test/vectors.json)和[七门记录](test/replay.json)，再检查[拒收样例](test/invalid.json)与[可跳过的附注](test/skip.json)。遇到未知排盘字段应停止复算。运行 `npm test` 可复查 JavaScript 版。

[反馈与登记新方法](https://github.com/PBlossom-Labs/pbcode/issues) · [MIT 许可证](LICENSE)
