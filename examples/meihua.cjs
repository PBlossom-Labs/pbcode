'use strict'
// PB 三数法。只用 PBCode 读出原数，不依赖排盘引擎、网络或本机时间。
const { unpack } = require('../index.js')

// 行为上卦，列为下卦，均按乾兑离震巽坎艮坤排列。
const names = [
  '乾为天 天泽履 天火同人 天雷无妄 天风姤 天水讼 天山遁 天地否',
  '泽天夬 兑为泽 泽火革 泽雷随 泽风大过 泽水困 泽山咸 泽地萃',
  '火天大有 火泽睽 离为火 火雷噬嗑 火风鼎 火水未济 火山旅 火地晋',
  '雷天大壮 雷泽归妹 雷火丰 震为雷 雷风恒 雷水解 雷山小过 雷地豫',
  '风天小畜 风泽中孚 风火家人 风雷益 巽为风 风水涣 风山渐 风地观',
  '水天需 水泽节 水火既济 水雷屯 水风井 坎为水 水山蹇 水地比',
  '山天大畜 山泽损 山火贲 山雷颐 山风蛊 山水蒙 艮为山 山地剥',
  '地天泰 地泽临 地火明夷 地雷复 地风升 地水师 地山谦 坤为地'
].map(row => row.split(' '))

function replay(code) {
  const { method, numbers } = unpack(code)
  if (method !== 'meihua') throw new Error('本例只支持梅花三数法')
  if (!numbers.every(n => Number.isSafeInteger(n) && n > 0)) {
    throw new RangeError('本例需要三个安全范围内的正整数')
  }
  const [a, b, c] = numbers
  const upper = (a - 1) % 8
  const lower = (b - 1) % 8
  const moving = (c - 1) % 6 + 1
  // 下标 0…7 用三位二进制表示，从高位到低位依次为初、中、上爻，0 阳 1 阴。
  const flip = [4, 2, 1][(moving - 1) % 3]
  const changed = moving <= 3 ? names[upper][lower ^ flip] : names[upper ^ flip][lower]
  return { original: names[upper][lower], moving, changed }
}

module.exports = { replay }
if (require.main === module) {
  try {
    if (process.argv.length !== 3) throw new Error('用法：node examples/meihua.cjs <卦码>')
    console.log(JSON.stringify(replay(process.argv[2])))
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
