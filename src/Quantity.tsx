import { useState } from 'react'
import { goalAt, longDate, maxAmount, validAmount, type Habit } from './domain/model'
import { Modal } from './ui'
export function Quantity({
  habit,
  day,
  close,
  save,
}: {
  habit: Habit
  day: string
  close: () => void
  save: (n: number) => void
}) {
  const goal = goalAt(habit, day)!
  const recorded = Number(habit.done[day] || 0)
  const [input, setInput] = useState(recorded ? String(recorded) : '')
  const amount = Number(input)
  const valid = input !== '' && (validAmount(amount) || amount === 0)
  const inc = goal.target >= 1000 ? 1000 : goal.target >= 10 ? 5 : 1
  return (
    <Modal title={habit.name} close={close}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (valid) save(amount)
        }}
      >
        <div>
          <p>{longDate(day)}</p>
          <h3>
            Meta de {goal.target.toLocaleString('es-CO')} {goal.unit}
          </h3>
          <div className="meter">
            <i style={{ width: (valid ? Math.min((amount / goal.target) * 100, 100) : 0) + '%' }} />
          </div>
        </div>
        <label className="field">
          Total del día en {goal.unit}
          <input
            autoFocus
            onFocus={(e) => e.target.select()}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            type="number"
            step="0.001"
            inputMode="decimal"
            min="0"
            max={maxAmount}
            placeholder="0"
            required
          />
        </label>
        <div className="quick">
          {[inc, inc * 2].map((n) => (
            <button
              type="button"
              key={n}
              onClick={() => setInput(String(Number((amount + n).toFixed(3))))}
            >
              +{n}
            </button>
          ))}
          <button type="button" onClick={() => setInput(String(goal.target))}>
            Completar meta
          </button>
        </div>
        <button className="primary" disabled={!valid}>
          Guardar progreso
        </button>
        {recorded > 0 && (
          <button className="link red" type="button" onClick={() => save(0)}>
            Borrar registro del día
          </button>
        )}
      </form>
    </Modal>
  )
}
