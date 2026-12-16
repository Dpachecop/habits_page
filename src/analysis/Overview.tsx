import { useState, type CSSProperties } from 'react'
import {
  Target,
  CircleCheckBig,
  CircleX,
  Trophy,
  TrendingUp,
  TrendingDown,
  Clock3,
  RotateCcw,
  Sparkles,
  Activity,
  ArrowUpRight,
} from 'lucide-react'
import { days, percent, shortDate } from '../domain/model'
import type { Report } from '../domain/analysis'

export const rateText = (rate: number | null) => (rate === null ? '—' : rate + '%')
export const hourLabel = (h: number) => String(h).padStart(2, '0') + ':00'
const signed = (n: number) => (n > 0 ? '+' : '') + n
const tone = (name: string) => ({ '--tone': 'var(--' + name + ')' }) as CSSProperties
const tones = ['lime', 'cyan', 'coral', 'amber']
const icons = [Target, CircleCheckBig, CircleX, Trophy]
export function Metrics({ report: r }: { report: Report }) {
  const { current: c, delta } = r
  const metrics = [
    [
      'Cumplimiento',
      rateText(c.rate),
      delta === null ? 'Sin período anterior' : signed(delta) + ' pp vs. período anterior',
    ],
    ['Metas cumplidas', c.done, 'de ' + c.total + (c.total === 1 ? ' programada' : ' programadas')],
    [
      'Sin completar',
      c.failed,
      c.pending +
        (c.pending === 1 ? ' pendiente' : ' pendientes') +
        (r.list.some((e) => !e.closed) ? ' de hoy' : ''),
    ],
    [
      'Días perfectos',
      c.perfect,
      'de ' + c.days + (c.days === 1 ? ' día con metas' : ' días con metas'),
    ],
  ]
  const points = c.series.filter((d) => d.total).slice(-30)
  return (
    <div className="a-metrics">
      {metrics.map(([name, value, detail], i) => {
        const Icon = icons[i]
        const series = points.map((p) => [p.rate!, p.done, p.failed, Number(p.done === p.total)][i])
        const high = Math.max(1, ...series)
        return (
          <article key={name} style={tone(tones[i])}>
            <h3>
              <Icon size={17} />
              {name}
            </h3>
            <strong>{value}</strong>
            <small
              className={i === 0 && delta !== null ? (delta < 0 ? 'a-negative' : 'a-positive') : ''}
            >
              {detail}
            </small>
            {series.length > 1 && (
              <div className="mini-bars" aria-hidden="true">
                {series.map((v, j) => (
                  <i
                    key={j}
                    style={{
                      height: Math.max(5, (100 * v) / high) + '%',
                      opacity: v ? 0.86 : 0.16,
                    }}
                  />
                ))}
              </div>
            )}
          </article>
        )
      })}
    </div>
  )
}

export function Insights({ report: r }: { report: Report }) {
  const { best, worst, recovery, peaks, peak } = r
  const tied = (day: NonNullable<Report['best']>) =>
    r.weekdays.filter((d) => d.samples >= 2 && day.rate === d.rate)
  const dayName = (day: NonNullable<Report['best']>) => {
    const group = tied(day)
    return group.length <= 2 ? group.map((d) => days[d.dow]).join(' / ') : group.length + ' días'
  }
  const weekHint = 'Faltan días comparables o hay empate.'
  const lines = [
    {
      label: 'Mejor día',
      icon: TrendingUp,
      value: best ? dayName(best) + ' · ' + best.rate + '%' : '—',
      hint: best
        ? tied(best).length > 1
          ? 'Mayor tasa de metas cumplidas'
          : best.done + ' de ' + best.total + ' metas cumplidas'
        : weekHint,
    },
    {
      label: 'Día más difícil',
      icon: TrendingDown,
      value: worst ? dayName(worst) + ' · ' + percent(worst.failed, worst.total) + '%' : '—',
      hint: worst
        ? tied(worst).length > 1
          ? 'Mayor tasa de metas sin completar'
          : worst.failed + ' de ' + worst.total + ' sin completar'
        : 'Todavía no hay diferencias claras.',
    },
    {
      label: 'Hora más frecuente',
      icon: Clock3,
      value: !peak ? '—' : peaks.length === 1 ? hourLabel(peaks[0].hour) : 'Empate',
      hint: peak
        ? peak + ' de ' + r.timed + ' marcas con hora' + (peaks.length > 1 ? ' por franja' : '')
        : 'Sin cumplimientos con hora.',
    },
    {
      label: 'Recuperación',
      icon: RotateCcw,
      value: recovery.total ? percent(recovery.done, recovery.total) + '%' : '—',
      hint: recovery.total
        ? recovery.done + ' de ' + recovery.total + ' metas tras un fallo'
        : 'Sin ocasiones posteriores a un fallo.',
    },
  ]
  return (
    <article className="a-insights">
      <h2>
        <Sparkles />
        Patrones destacados
      </h2>
      {lines.map(({ label, icon: Icon, value, hint }, i) => (
        <div className="a-insight" style={tone(['lime', 'coral', 'amber', 'cyan'][i])} key={label}>
          <i>
            <Icon size={17} />
          </i>
          <div>
            <b>{label}</b>
            <small>{hint}</small>
          </div>
          <strong>{value}</strong>
        </div>
      ))}
    </article>
  )
}

function bucket(series: Report['current']['series'], width: number) {
  return Array.from({ length: Math.ceil(series.length / width) }, (_, i) => {
    const group = series.slice(i * width, (i + 1) * width)
    const done = group.reduce((sum, d) => sum + d.done, 0)
    const total = group.reduce((sum, d) => sum + d.total, 0)
    const from = group[0].date,
      to = group.at(-1)!.date
    return {
      from,
      to,
      label: shortDate(from) + (to === from ? '' : ' – ' + shortDate(to)),
      done,
      total,
      rate: total ? percent(done, total) : null,
    }
  })
}
type Series = ReturnType<typeof bucket>
const x = (i: number, n: number) => (1000 * i) / (n - 1)
const y = (n: number) => 200 - 2 * n
function Curve({ series, previous = false }: { series: Series; previous?: boolean }) {
  const runs: number[][] = []
  series.forEach((d, i) => {
    if (d.rate === null) return
    if (!i || series[i - 1].rate === null) runs.push([])
    runs.at(-1)!.push(i)
  })
  return (
    <>
      {runs.map((run) => {
        const points = run.map((i) => x(i, series.length) + ',' + y(series[i].rate!)).join(' ')
        return (
          <g key={run[0]}>
            {!previous && (
              <polygon
                points={
                  x(run[0], series.length) +
                  ',200 ' +
                  points +
                  ' ' +
                  x(run.at(-1)!, series.length) +
                  ',200'
                }
                fill="url(#glow)"
              />
            )}
            <polyline
              vectorEffect="non-scaling-stroke"
              points={points}
              stroke={previous ? 'var(--cyan)' : 'var(--lime)'}
              strokeWidth={previous ? 1.5 : 2.6}
              opacity={previous ? 0.7 : 1}
              strokeDasharray={previous ? '5 6' : undefined}
              strokeLinejoin="round"
              fill="none"
            />
            {run.map(
              (i) =>
                (!previous || run.length === 1) && (
                  <line
                    key={i}
                    x1={x(i, series.length)}
                    x2={x(i, series.length)}
                    y1={y(series[i].rate!)}
                    y2={y(series[i].rate!) + 0.01}
                    stroke={previous ? 'var(--cyan)' : 'var(--lime)'}
                    strokeWidth={run.length === 1 ? 9 : series.length > 40 ? 3 : 5}
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                  />
                ),
            )}
          </g>
        )
      })}
    </>
  )
}
export function Trend({
  report: r,
  inspect,
}: {
  report: Report
  inspect: (from: string, to: string) => void
}) {
  const [compare, setCompare] = useState(true)
  const [hover, setHover] = useState<number | null>(null)
  const size = r.dates.length
  const width = size > 90 ? 7 : size > 30 ? 3 : 1
  const series = bucket(r.current.series, width),
    prior = bucket(r.prior.series, width)
  const n = series.length,
    index = hover ?? series.length - 1,
    selected = series[index]
  const hasPrevious = !!r.prior.total
  return (
    <article className="a-trend">
      <div className="a-title">
        <h2>
          <Activity />
          Evolución
        </h2>
        <div className="a-key">
          <b>Actual</b>
          <button
            aria-pressed={compare && hasPrevious}
            disabled={!hasPrevious}
            onClick={() => setCompare((v) => !v)}
          >
            {hasPrevious ? 'Anterior' : 'Sin comparativa'}
          </button>
        </div>
      </div>
      <div className="a-readout">
        <strong>{rateText(selected.rate)}</strong>
        <span>
          {selected.label} · {selected.done}/{selected.total} metas
        </span>
        {compare && prior[index].total > 0 && (
          <span>
            {prior[index].label} · {prior[index].rate}%
          </span>
        )}
      </div>
      <div className="a-plot" onMouseLeave={() => setHover(null)}>
        {[0, 25, 50, 75, 100].map((p) => (
          <div className="gridline" key={p} style={{ bottom: p + '%' }}>
            <span>{p}%</span>
          </div>
        ))}
        <svg viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="glow" x1="0" x2="0" y1="0" y2="1">
              <stop stopColor="var(--lime)" stopOpacity=".27" />
              <stop offset="100%" stopColor="var(--lime)" stopOpacity=".015" />
            </linearGradient>
          </defs>
          {compare && <Curve previous series={prior} />}
          <Curve series={series} />
        </svg>
        {r.current.days < 2 && (
          <div className="a-wait">La curva se dibuja desde el segundo día con metas.</div>
        )}
        {series.map((d, i) => (
          <button
            key={d.from}
            style={{ left: x(i, n) / 10 + '%', width: 100 / (n - 1) + '%' }}
            aria-label={d.label + ' · ' + rateText(d.rate)}
            onMouseEnter={() => setHover(i)}
            onFocus={() => setHover(i)}
            onClick={() => {
              setHover(i)
              inspect(d.from, d.to)
            }}
          >
            {hover === i && <i />}
          </button>
        ))}
        {Array.from({ length: 6 }, (_, i) => Math.round((i * (n - 1)) / 5)).map((i) => (
          <small key={i} style={{ left: x(i, n) / 10 + '%' }}>
            {shortDate(series[i].from)}
          </small>
        ))}
      </div>
      <button className="a-detail" onClick={() => inspect(selected.from, selected.to)}>
        {width === 1 ? 'Detalle del día' : 'Detalle de ' + width + ' días'}{' '}
        <ArrowUpRight size={14} />
      </button>
    </article>
  )
}
