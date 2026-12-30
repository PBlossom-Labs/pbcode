'use strict'
const assert = require('assert').strict
const { encode } = require('../index.js')
const { replay } = require('../examples/meihua.cjs')
const { vectors } = require('./vectors.json')
const basic = vectors.find(v => v.id === 'meihua-basic').input
const code = numbers => encode({ ...basic, numbers })

assert.deepEqual(replay('PB1000G2085VV2DBC8D0C1GC083MPMJQP'),
  { original: '水天需', moving: 3, changed: '水泽节' })
for (const id of ['meihua-basic', 'meihua-annotated']) {
  assert.deepEqual(replay(vectors.find(v => v.id === id).code),
    { original: '火地晋', moving: 5, changed: '天地否' })
}

// Reverse the trigrams, flip the bottom/top line and cross the lower/upper boundary.
const max = Number.MAX_SAFE_INTEGER
for (const [numbers, original, moving, changed] of [
  [[1, 8, 1], '天地否', 1, '天雷无妄'],
  [[8, 1, 6], '地天泰', 6, '山天大畜'],
  [[1, 1, 2], '乾为天', 2, '天火同人'],
  [[9, 16, 10], '天地否', 4, '风地观'],
  [[16, 16, 12], '坤为地', 6, '山地剥'],
  [[max, max, max], '艮为山', 1, '山火贲']
]) assert.deepEqual(replay(code(numbers)), { original, moving, changed }, numbers.join(','))

assert.throws(() => replay(encode({ ...basic, method: 'xiaoliuren' })), /梅花/)
for (const numbers of [[0, 1, 3], [1, 0, 3], [1, 2, 0]]) {
  assert.throws(() => replay(code(numbers)), /正整数/)
}
assert.throws(() => replay('PB1000G2085VV2DBC8D0C1GC083MPMJQA'), e => e.code === 'checksum')
console.log('Independent Meihua replay passed')
