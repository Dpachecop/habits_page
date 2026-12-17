import type { CSSProperties } from 'react'
import { Sprout } from './Sprout'

const glints = [
  [56, 82, 0.55],
  [105, 132, 0.94],
  [135, 38, 0.6],
  [293, 87, 0.83],
  [336, 119, 1.15],
  [374, 65, 0.51],
  [72, 157, 0.42],
  [314, 43, 0.37],
  [121, 92, 0.37],
  [361, 163, 0.46],
  [85, 48, 0.32],
  [178, 25, 0.33],
]
const petals = ['#fff8ca', '#ffba45', '#ff8966', '#32b880', '#ffdc61']

function Burst() {
  return (
    <g>
      <circle
        className="seed-ripple"
        cx="220"
        cy="142"
        r="103"
        fill="none"
        stroke="#fff6bd"
        strokeWidth="3"
      />
      {Array.from({ length: 30 }, (_, i) => {
        // Separate horizontal travel from the upward impulse and fall, so each petal
        // follows its own arc. The same pattern is used on replay.
        const side = i % 2 ? 1 : -1
        const style = {
          '--drift': side * (95 + ((i * 53) % 155)) + 'px',
          '--lift': -(73 + ((i * 47) % 110)) + 'px',
          '--delay': 440 + ((i * 29) % 260) + 'ms',
          '--duration': 1150 + ((i * 57) % 700) + 'ms',
          '--spin': side * (320 + i * 13) + 'deg',
        } as CSSProperties
        return (
          <g key={i} transform={`translate(${220 + 13 * side} 145)`}>
            <g className="petal" style={style}>
              <g className="petal-arc">
                <path
                  fill={petals[i % petals.length]}
                  d={i % 3 ? 'M-3 5Q-5-5 4-6Q5 4-3 5' : 'M-2-5H2V5H-2Z'}
                />
              </g>
            </g>
          </g>
        )
      })}
      {glints.map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
          <path
            className="glint"
            style={{ animationDelay: 460 + i * 52 + 'ms' }}
            d="M0-16Q2-2 12 0Q2 2 0 16Q-2 2-12 0Q-2-2 0-16"
          />
        </g>
      ))}
    </g>
  )
}

export function Meadow({ bloom }: { bloom: boolean }) {
  return (
    <svg className="meadow" viewBox="0 0 440 256" aria-hidden="true">
      <defs>
        <linearGradient id="sky" x2="0" y2="1">
          <stop stopColor="var(--sky)" />
          <stop offset=".72" stopColor="var(--horizon)" />
        </linearGradient>
        <radialGradient id="sunlight">
          <stop stopColor="var(--glow)" />
          <stop offset="1" stopColor="var(--glow)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="grass" x2="0" y2="1">
          <stop stopColor="var(--hill)" />
          <stop offset="1" stopColor="var(--meadow)" />
        </linearGradient>
        <g id="cypress">
          <path d="M-1 2V-18H1V2" fill="var(--pine)" />
          <path d="M0-57Q-18-4 0-7Q17-5 0-57" fill="var(--pine)" />
          <path d="M0-57Q-18-4 0-7" fill="var(--hill)" opacity=".48" />
        </g>
        <g id="blossom">
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cy="-4" rx="2.6" ry="4.8" transform={`rotate(${a})`} fill="#fffad9" />
          ))}
          <circle r="3.4" fill="#ffbf45" />
        </g>
      </defs>

      <rect width="440" height="256" fill="url(#sky)" />
      <ellipse className="seed-glow" cx="220" cy="139" rx="190" ry="185" fill="url(#sunlight)" />
      <g className="seed-rays" fill="var(--glow)">
        {Array.from({ length: 14 }, (_, i) => (
          <path key={i} d="M220 144L202-117H238Z" transform={`rotate(${(i * 360) / 14} 220 144)`} />
        ))}
      </g>
      <g className="clouds" fill="white">
        <path d="M-26 113Q-10 86 17 94C23 74 64 76 72 98Q92 91 110 108Z" />
        <path d="M325 96Q331 86 352 85C368 56 399 66 408 78Q437 59 473 97Z" />
        <path d="M68 68Q76 60 86 62Q95 47 106 60Q119 58 125 67Z" />
      </g>
      <g className="far-hills">
        <path fill="var(--far)" d="M0 121C77 104 133 165 188 154S341 88 440 116V247H0Z" />
        <path fill="var(--middle)" d="M0 140Q72 119 164 153T359 152L440 141V251H0Z" />
        <g transform="translate(377 161)">
          <use href="#cypress" transform="scale(.83)" />
          <use href="#cypress" transform="translate(16 -3) scale(1.15)" />
          <use href="#cypress" transform="translate(31 0) scale(.65)" />
        </g>
        <path fill="var(--slope)" d="M440 149Q318 137 179 201L0 202V253H440Z" />
        <use href="#cypress" transform="translate(60 173) scale(1.25)" />
        <use href="#cypress" transform="translate(79 180) scale(.86)" />
        <use href="#cypress" transform="translate(100 186) scale(.6)" />
      </g>
      <path fill="url(#grass)" d="M0 147C85 151 134 210 251 189S409 170 440 174V256H0Z" />
      <g fill="#ffed93">
        {Array.from({ length: 40 }, (_, i) => (
          <circle key={i} cx={(i * 67) % 440} cy={197 + ((i * 19) % 45)} r={0.7 + (i % 4) * 0.37} />
        ))}
      </g>
      <Burst />
      <Sprout bloom={bloom} />
      <g className="garden">
        <g fill="var(--pine)">
          <path d="M0 180Q27 174 40 206Q58 191 72 218Q110 204 121 249H0Z" />
          <path d="M440 162Q401 173 400 207Q382 187 361 217Q332 202 314 238H440Z" />
        </g>
        <path
          fill="var(--slope)"
          d="M32 229Q9 225 9 205Q24 205 32 229Q30 202 46 191Q52 209 32 229 M404 233Q390 210 371 210Q374 231 404 233Q417 195 435 195Q430 220 404 233"
        />
        <use href="#blossom" transform="translate(62 213) scale(1.22)" />
        <use href="#blossom" transform="translate(84 225) scale(.8)" />
        <use href="#blossom" transform="translate(120 201) scale(.52)" />
        <use href="#blossom" transform="translate(337 222) scale(.9)" />
        <use href="#blossom" transform="translate(376 203) scale(.63)" />
        <use href="#blossom" transform="translate(409 209) scale(1.37)" />
      </g>
      <path fill="var(--paper)" d="M0 231Q70 240 220 240T440 231V257H0Z" />
    </svg>
  )
}
