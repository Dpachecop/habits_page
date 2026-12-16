import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  add,
  measure,
  measuredTotals,
  goalAt,
  daily,
  reached,
  archive,
  restore,
  canLog,
  changeRule,
  initial,
  monday,
  parseJournal,
  range,
  scheduled,
  shiftMonth,
  streaks,
  summary,
  toggle,
} from '../src/domain/model.ts'

const start = '2026-01-05'
const habit = initial(start).habits[0]
const week = range(start, 7)
const [mon, tue, wed, thu, fri, sat, sun] = week

test('semanas, años bisiestos y cambios de mes', () => {
  assert.equal(monday('2026-01-02'), '2025-12-29')
  assert.equal(add('2024-02-28', 1), '2024-02-29')
  assert.equal(add('2026-12-31', 1), '2027-01-01')
  assert.equal(shiftMonth('2026-01-31', 1), '2026-02-01')
})

test('inicio sin datos ficticios y marcas reversibles', () => {
  assert.deepEqual(summary(initial(start).habits, [start]), {
    done: 0,
    total: 6,
    perfect: 0,
    rate: 0,
  })
  const checked = toggle(habit, mon, mon)
  assert.deepEqual(summary([checked], [mon]), { done: 1, total: 1, perfect: 1, rate: 100 })
  assert.deepEqual(toggle(checked, mon, mon), habit)
  assert.equal(toggle(habit, tue, mon), habit)
})

test('los descansos no rompen la racha y hoy no vence antes de medianoche', () => {
  let h = changeRule(habit, mon, [0, 2, 4])
  assert.equal(toggle(h, tue, tue), h)
  h = toggle(toggle(h, mon, wed), wed, wed)
  assert.deepEqual(streaks(h, fri), { current: 2, best: 2 })
  assert.deepEqual(streaks(h, sat), { current: 0, best: 2 })
  assert.deepEqual(summary([h], week), { total: 3, done: 2, perfect: 2, rate: 67 })
})

test('cambiar días, archivar y restaurar no cambia el pasado', () => {
  let h = changeRule(habit, wed, [3, 4, 5])
  assert.ok(scheduled(h, tue))
  assert.ok(!scheduled(h, wed))
  h = toggle(h, thu, thu)
  h = changeRule(h, fri, [])
  assert.ok(!scheduled(h, sat))
  h = changeRule(h, sun, [6])
  assert.deepEqual(summary([h], week), { total: 4, done: 1, perfect: 1, rate: 25 })
})

test('marcar antes de crear no inventa metas previas', () => {
  const before = add(mon, -1)
  assert.ok(canLog(habit, before))
  const h = toggle(habit, before, mon)
  assert.deepEqual(summary([h], range(add(mon, -7), 7)), {
    done: 1,
    total: 1,
    perfect: 1,
    rate: 100,
  })
  assert.deepEqual(toggle(h, before, mon), habit)
})

test('copia válida, fechas imposibles, ids repetidos y datos corruptos', () => {
  const data = initial(start)
  assert.deepEqual(parseJournal(JSON.stringify(data)), data)
  const bad = [
    null,
    {},
    { version: 2, habits: [] },
    { ...data, habits: [habit, habit] },
    { ...data, habits: [{ ...habit, done: { '2026-02-29': true } }] },
    { ...data, habits: [{ ...habit, rules: [{ from: start, days: [7] }] }] },
  ]
  for (const example of bad) assert.throws(() => parseJournal(JSON.stringify(example)))
})

test('restaurar el mismo día conserva la frecuencia personalizada', () => {
  const h = changeRule(habit, mon, [0, 5])
  assert.deepEqual(restore(archive(h, mon), mon), h)
})

test('no hay racha si hay días programados sin marcar entre registros previos', () => {
  let h = toggle(habit, add(mon, -5), mon)
  h = toggle(h, mon, mon)
  assert.deepEqual(streaks(h, mon), { current: 1, best: 1 })
})

test('el avance parcial no completa el día y al superarlo solo suma una marca', () => {
  let h = changeRule(habit, mon, daily, { target: 20, unit: 'páginas' })
  h = measure(h, mon, mon, 12)
  assert.equal(summary([h], [mon]).done, 0)
  assert.equal(streaks(h, mon).best, 0)
  h = measure(h, mon, mon, 24)
  assert.equal(streaks(h, mon).best, 1)
  h = measure(h, tue, tue, 3)
  assert.equal(measuredTotals(h, week), '27 páginas')
  assert.deepEqual(summary([h], [mon, tue]), { total: 2, done: 1, rate: 50, perfect: 1 })
  h = measure(h, tue, tue, 0)
  assert.equal(h.done[tue], undefined)
})
test('metas por fecha y unidad, cambios de tipo y restauración de copia', () => {
  let h = toggle(habit, add(mon, -1), mon)
  h = changeRule(h, mon, daily, { target: 10, unit: 'pasos' })
  h = measure(h, mon, mon, 12)
  h = changeRule(h, tue, daily, { target: 20, unit: 'km' })
  h = measure(h, tue, tue, 0.75)
  assert.ok(reached(h, mon))
  assert.equal(goalAt(h, mon)?.target, 10)
  assert.equal(measuredTotals(h, week), '12 pasos · 0,75 km')
  assert.equal(goalAt(restore(archive(h, wed), fri), fri)?.unit, 'km')
  assert.deepEqual(parseJournal(JSON.stringify({ version: 1, habits: [h] })).habits[0], h)
})
test('se rechazan cantidades fuera de rango, futuras o en descanso', () => {
  const h = changeRule(habit, mon, [0], { target: 10, unit: 'páginas' })
  for (const n of [-2, Infinity, NaN, 0.0001, 1000000000]) assert.equal(measure(h, mon, mon, n), h)
  assert.equal(measure(h, tue, tue, 2), h)
  assert.equal(measure(h, add(mon, 7), mon, 2), h)
  assert.equal(toggle(h, mon, mon), h)
})
