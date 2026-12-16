import test from 'node:test'
import assert from 'node:assert/strict'
import { analyze } from '../src/domain/analysis.ts'
import { encodeLog, decodeLog } from '../src/infrastructure/logCodec.ts'
import {
  add,
  initial,
  measure,
  toggle,
  parseJournal,
  setTime,
  changeRule,
  daily,
  range,
} from '../src/domain/model.ts'

const start = '2026-03-02',
  today = add(start, 14)
const h = initial(start).habits[0]

test('hora local, corrección y borrado, sin adjudicar hora a registros anteriores', () => {
  const backfill = toggle(h, start, today, '17:00')
  assert.equal(backfill.times, undefined)
  const now = toggle(backfill, today, today, '09:05')
  assert.equal(now.times?.[today], '09:05')
  const corrected = setTime(now, start, '06:30')
  assert.equal(corrected.times?.[start], '06:30')
  assert.equal(setTime(now, start, '24:00'), now)
  assert.deepEqual(toggle(now, today, today), backfill)
  assert.deepEqual(parseJournal(JSON.stringify({ version: 1, habits: [corrected] })).habits, [
    corrected,
  ])
  assert.throws(() =>
    parseJournal(JSON.stringify({ version: 1, habits: [{ ...h, times: { [start]: '11:05' } }] })),
  )
})
test('las copias anteriores siguen siendo válidas y se mantiene la hora en el formato remoto', () => {
  const a = toggle(h, start, today)
  const b = toggle(a, today, today, '00:15')
  assert.deepEqual(parseJournal(JSON.stringify({ version: 1, habits: [a] })).habits[0], a)
  assert.deepEqual(decodeLog(encodeLog(b)), { done: b.done, times: b.times })
  assert.deepEqual(decodeLog(a.done), { done: a.done })
})
test('hora de cruce de una meta, parciales y corrección por debajo del umbral', () => {
  const goal = changeRule(h, start, daily, { unit: 'páginas', target: 20 })
  const partial = measure(goal, today, today, 12, '09:00')
  assert.equal(analyze([partial], today, today, 7).timed, 0)
  const logged = measure(partial, today, today, 20, '10:15')
  const more = measure(logged, today, today, 25, '22:00')
  assert.equal(more.times?.[today], '10:15')
  assert.equal(measure(more, today, today, 7, '22:01').times?.[today], '22:01')
  assert.deepEqual(measure(more, today, today, 0), goal)
})
test('riesgo por horario y día excluye pendientes, descansos y días sin datos', () => {
  let a = changeRule(h, start, [0, 1], null, '08:30')
  for (const d of [start, add(start, 7)]) a = toggle(a, d, d, '09:12')
  a = changeRule(a, add(start, 8), [0, 1], null, '13:00')
  const r = analyze([a], today, today, 30)
  assert.equal(r.current.total, 5)
  assert.equal(r.current.done, 2)
  assert.equal(r.current.pending, 1)
  assert.equal(r.current.failed, 2)
  assert.equal(r.best?.dow, 0)
  assert.equal(r.worst?.dow, 1)
  assert.equal(r.hours[8].expected.failed, 1)
  assert.equal(r.hours[13].expected.total, 1)
  assert.equal(r.hours[9].days[0], 2)
  assert.deepEqual(r.recovery, { done: 1, total: 1 })
  assert.equal(r.delta, null)
})
test('avance, comparación y rachas respetan el período y la fecha de alta', () => {
  let a = h
  for (const d of range(add(start, 7), 7)) a = toggle(a, d, d, '13:01')
  const r = analyze([a], today, add(today, -1), 7)
  assert.equal(r.delta, 100)
  assert.equal(r.byHabit[0].best, 7)
  assert.equal(r.current.perfect, 7)
  assert.equal(r.best, null)
  assert.equal(analyze([], today, today, 30).current.rate, null)
})
