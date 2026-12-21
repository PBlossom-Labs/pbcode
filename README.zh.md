# PBCode

[English](README.md) · [格式规范](SPEC.zh.md) · [Python](python/README.md)

PBC 是一种开放的卦码格式。它把排盘参数编码成一行文本，方便在不同应用间分享、归档和复算。支持梅花易数、小六壬和大六壬。

[在 PBlossom 中打开示例](https://pblossom.art/?pbc=PB1000G2085VV2DBC8D0C1G620510QD68) · 梅花易数，2026 年 12 月 10 日 14:03:27（UTC+8），报数 3、8、5。

## 快速开始

使用 Node.js 12 或更高版本。时间按当地钟表时间填写，默认时区偏移为 UTC+8。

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

也可以直接复制 [CommonJS 模块](index.js) 和 [TypeScript 类型声明](index.d.ts)，无需安装运行时依赖。

## 分享与归档

- **分享与去重**　用 `pbc.identityOf(code)` 生成只含排盘参数的标识码。问事、标签和反馈不同的记录仍可按标识码查重。
- **个人备份**　完整码可包含问事、最多三个标签和反馈。编码可逆，分享前请移除私人附注。
- **批量保存**　[卦例集](SPEC.zh.md#13-卦例集)是纯文本文件，每行一条卦码，注释行以 `#` 开头。

PBC 使用 Crockford Base32 和 Bech32m 校验。校验失败时，请核对原码。排盘结果由接收方按自己的计算规则生成。

## 开发

在仓库根目录运行 `npm test`。实现其他语言版本时，请按[规范](SPEC.zh.md)核对[测试样例](test/)，包括有效编码、无效编码和可跳过的附注。Python 与 JavaScript 共用这组样例。

参考实现 `index.js` 从 PBlossom 同步。新增占法、字段或登记兼容应用，请[提交议题](https://github.com/PBlossom-Labs/pbcode/issues)。

[MIT](LICENSE)
