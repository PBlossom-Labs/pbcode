'use strict'
const assert = require('assert').strict
const pbc = require('..')
const at = '2026-12-10T14:03:27+08:00'
const base = { method: 'meihua', at, numbers: [6,1,3] }
assert.equal(pbc.pack(base), 'PB1000G2085VV2DBC8D0C1GC083MPMJQP')
for (const {record,code} of require('./replay.json')) {
  assert.equal(pbc.pack(record), code)
  assert.deepEqual(pbc.unpack(pbc.format(code).toLowerCase()), record)
  const full = {...pbc.decode(code).cast, question: 'private', tags: ['test'], accuracy: '符合'}
  assert.deepEqual(pbc.unpack(pbc.encode(full)), record)
  assert.equal(pbc.identityOf(pbc.encode(full)), code)
  assert.deepEqual(pbc.fromScene(pbc.toScene(full)), pbc.decode(code).cast)
}
const bazi = {method:'bazi',at}
const liuren = {method:'liuren',at}
const lines = [9,7,9,6,7,6]
for (const bad of [
  null, [], {}, {...liuren,overrides:new Date()}, {...base, question:'private'}, {...base, tags:[]}, {...base, offset:0},
  {...base,numbers:[1,2,'3']}, {...base,numbers:new Array(3)}, {...base,numbers:null},
  {...base,numbers:[1,2,2**53]}, {...base,method:'constructor'}, {...base, lines},
  {...bazi,gender:'unknown'}, {...bazi,gender:null}, {...bazi,dayBoundary:'22:00'},
  {...bazi,method:'ziwei'}, {...bazi,method:'qimen',gender:'male'},
  {...bazi,method:'liuyao'}, {...bazi,method:'liuyao',lines:[6,7,8,9,6,10]},
  {...bazi,method:'liuyao',lines:new Array(6)}, {...bazi,method:'liuyao',lines:[6]},
  {...liuren,sheHai:'other'}, {...liuren,longitude:1.005}, {...liuren,longitude:'12'},
  {...liuren,overrides:{sheHai:'pb'}}, {...liuren,overrides:{monthGeneral:''}},
  {...liuren,overrides:{hourBranch:'子丑'}}, {...liuren,overrides:{nobleMode:false}},
  {...liuren,overrides:[]}, {...liuren,overrides:null}, {...base,method:'bazi'},
  ...['', '0000-01-01T00:00:00Z','2026-02-29T00:00:00Z','2026-01-01T00:00:00',
    ...['-00:00','+18:01','-01:60','Z ','+08','Z\n'].map(z=>at.slice(0,19)+z)].map(at=>({...base,at}))
]) assert.throws(()=>pbc.pack(bad),pbc.CastCodeError,JSON.stringify(bad))
assert.equal(pbc.pack({...liuren,sheHai:'pb'}),pbc.pack(liuren))
assert.equal(pbc.pack({...bazi,dayBoundary:'23:00'}),pbc.pack(bazi))
assert.notEqual(pbc.pack({...liuren,sheHai:'tanyuan'}),pbc.pack(liuren))
assert.notEqual(pbc.pack({...bazi,dayBoundary:'00:00'}),pbc.pack(bazi))
assert.equal(pbc.unpack(pbc.pack({...base,at:'0001-01-01T00:00:00Z'})).at,'0001-01-01T00:00:00+00:00')
const {fieldsToBytes,bytesToText}=pbc._internal
for(const [method,num,bytes] of [[4,7,[0]],[4,7,[3]],[5,7,[1,2]],[7,8,[6,7,8,9,6,5]],
  [7,8,[6,7]],[3,9,[0]],[3,9,[2]],[4,10,[0]],[4,10,[9]],[6,7,[1]],[6,10,[1]],[4,9,[1]]]){
  const text=bytesToText(fieldsToBytes([{num:0,bytes:[method]},{num:1,bytes:[0]},{num,bytes}]))
  assert.throws(()=>pbc.decode(text),pbc.CastCodeError)
}
assert.throws(()=>pbc.toInput(pbc.decode(pbc.pack(bazi)).cast),pbc.CastCodeError)
assert.throws(()=>pbc.fromRecord({type:'liuren',liurenInput:{sheHai:'tanyuan'}}),/pack/)
// The same file must be usable as a browser script, without a module loader.
const scope = {}
require('vm').runInNewContext(require('fs').readFileSync(require.resolve('..'),'utf8'),scope)
for(const {code} of require('./replay.json')) {
  assert.equal(scope.PBCode.pack(scope.PBCode.unpack(code)), code)
}
console.log('PB1 replay records and boundary cases passed')
