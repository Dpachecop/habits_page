// The pod jumps as a unit. Each smaller motion pivots on a stem, shoulder or foot.
export function Sprout({ bloom }: { bloom: boolean }) {
  return (
    <g>
      <defs>
        <radialGradient id="pod" cx=".38" cy=".23" r=".81">
          <stop stopColor="#fff598" />
          <stop offset=".54" stopColor="#ffdb56" />
          <stop offset=".85" stopColor="#ffb533" />
          <stop offset="1" stopColor="#e78120" />
        </radialGradient>
        <linearGradient id="limb" x2="0" y2="1">
          <stop stopColor="#ffdf64" />
          <stop offset="1" stopColor="#ed8b1d" />
        </linearGradient>
        <linearGradient id="leaf" x2=".35" y2="1">
          <stop stopColor="#cbef64" />
          <stop offset=".55" stopColor="#73ce4c" />
          <stop offset="1" stopColor="#289253" />
        </linearGradient>
        <g id="seed-eye">
          <ellipse rx="7" ry="10" fill="#452c23" />
          <circle cx="-2.1" cy="-3.8" r="2.7" fill="white" />
          <circle cx="1.9" cy="3.5" r="1.3" fill="#ffdeb0" />
        </g>
      </defs>
      <ellipse
        className="pod-shadow"
        cx="220"
        cy="217"
        rx="56"
        ry="8"
        fill="#143c34"
        opacity=".26"
      />
      <g className="pod-jump">
        <g fill="url(#limb)" stroke="#dd8429" strokeWidth="1.3">
          <path
            className="pod-foot-left"
            d="M189 184C169 191 172 214 188 216C203 218 211 200 202 190Z"
          />
          <path
            className="pod-foot-right"
            d="M251 184C271 191 268 214 252 216C237 218 229 200 238 190Z"
          />
          <path
            className="pod-arm-left"
            d="M169 152C149 154 147 129 133 134C119 139 142 185 170 174Z"
          />
          <path
            className="pod-arm-right"
            d="M271 152C291 154 293 129 307 134C321 139 298 185 270 174Z"
          />
        </g>
        <path
          d="M220 88C262 88 281 125 281 152C281 185 257 203 220 203S159 185 159 152C159 125 178 88 220 88Z"
          fill="url(#pod)"
          stroke="#ef9d30"
          strokeWidth="1.6"
        />
        <path
          d="M169 135Q179 101 207 98"
          fill="none"
          stroke="#fff9c6"
          strokeWidth="4"
          strokeLinecap="round"
          opacity=".76"
        />
        <path d="M194 93Q220 99 245 93Q220 115 194 93" fill="#ec9924" opacity=".43" />
        <g className="pod-crown">
          <path
            d="M220 94Q214 76 229 61"
            fill="none"
            stroke="#26784a"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <g className="pod-leaf-left">
            <path
              d="M218 85Q179 101 156 54Q205 40 218 85"
              fill="url(#leaf)"
              stroke="#32974e"
              strokeWidth="1.5"
            />
            <path d="M218 85Q179 101 156 54Q193 62 218 85" fill="#167e44" opacity=".33" />
            <path
              d="M218 85Q199 68 173 60"
              fill="none"
              stroke="#e1fa93"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </g>
          <g className="pod-leaf-right">
            <path
              d="M222 76Q220 35 285 31Q274 85 222 76"
              fill="url(#leaf)"
              stroke="#32974e"
              strokeWidth="1.6"
            />
            <path d="M222 76Q242 59 285 31Q274 85 222 76" fill="#147e49" opacity=".28" />
            <path
              d="M222 76Q242 55 266 42"
              fill="none"
              stroke="#ecffa0"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </g>
          {bloom && (
            <g className="pod-bloom">
              <use href="#blossom" transform="translate(216 77) scale(2.25)" />
              <use href="#blossom" transform="translate(188 66) scale(1.15)" />
              <use href="#blossom" transform="translate(242 60) scale(1.42)" />
            </g>
          )}
        </g>
        <g>
          <g fill="#fa7952" opacity=".8">
            <ellipse cx="181" cy="159" rx="10" ry="5.5" />
            <ellipse cx="259" cy="159" rx="10" ry="5.5" />
          </g>
          <g className="pod-blink">
            <use href="#seed-eye" x="193" y="143" />
            <use href="#seed-eye" x="247" y="143" />
          </g>
          <g className="pod-smile">
            <path
              d="M208 154Q220 158 232 154C231 177 209 177 208 154"
              fill="#582926"
              stroke="#582926"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <path d="M212 165Q220 158 228 165Q220 176 212 165" fill="#ff8980" />
          </g>
        </g>
      </g>
    </g>
  )
}
