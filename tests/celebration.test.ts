import { test } from 'node:test'
import assert from 'node:assert/strict'
import { dailyStreak, finishesToday } from '../src/domain/celebration.ts'
import {
  add,
  archive,
  changeRule,
  daily,
  initial,
  measure,
  toggle,
  type Habit,
} from '../src/domain/model.ts'

const today = '2026-01-05' // Monday
const friday = add(today, -3)
const [water, book] = initial(friday).habits
const drink = toggle(water, today, today)
const read = changeRule(book, friday, daily, { target: 20, unit: 'páginas' })
const pages = (n: number) => measure(read, today, today, n)

test('solo dispara al completar el último hábito de hoy, de cantidad o de casilla', () => {
  const partial = [drink, pages(19)]
  const complete = [drink, pages(20)]
  assert.equal(finishesToday([water, read], partial, today, today), false)
  assert.equal(finishesToday(partial, complete, today, today), true)
  assert.equal(finishesToday([water, pages(20)], complete, today, today), true)
  assert.equal(finishesToday(complete, [drink, pages(25)], today, today), false)
  assert.equal(finishesToday(complete, partial, today, today), false)
  assert.equal(finishesToday(partial, complete, friday, today), false)
  assert.equal(finishesToday([], [], today, today), false)
  assert.equal(dailyStreak(complete, today).count, 1)
})

test('un porcentaje redondeado a 100 no cierra el día', () => {
  const many = Array.from({ length: 200 }, (_, i) => ({ ...drink, id: 'test-' + i }))
  assert.equal(finishesToday([...many, water, read], [...many, drink, read], today, today), false)
})

test('la racha de días completos salta los descansos y cruza de año', () => {
  const h: Habit = {
    ...water,
    rules: [{ from: '2025-12-30', days: [0, 1, 2, 3, 4] }],
    done: { '2025-12-31': true, '2026-01-01': true, [friday]: true, [today]: true },
  }
  const result = dailyStreak([h], today)
  assert.equal(result.count, 4)
  assert.equal(result.total, 1)
  assert.deepEqual(
    result.week.map((d) => d.state),
    ['incomplete', 'complete', 'complete', 'complete', 'rest', 'rest', 'complete'],
  )
  assert.equal(result.week[6].day, today)
})

test('respeta los cambios de meta, los registros previos y los hábitos archivados', () => {
  const yesterday = add(today, -1)
  const tracked = changeRule(read, today, daily, { target: 10, unit: 'páginas' })
  const h = measure(measure(tracked, yesterday, today, 19), today, today, 10)
  assert.equal(dailyStreak([h], today).count, 1)
  const both = measure(h, yesterday, today, 20)
  assert.equal(dailyStreak([both], today).count, 2)
  assert.equal(dailyStreak([both, archive(water, today)], today).count, 1)
  const fresh = initial(today).habits[0]
  const backdated = toggle(toggle(fresh, yesterday, today), today, today)
  assert.equal(dailyStreak([backdated], today).count, 2)
})
