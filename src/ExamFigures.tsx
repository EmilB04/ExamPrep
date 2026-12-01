import { cnnShapes } from './ml-paper'
import type { CnnFigure, PaperFigure } from './ml-paper'

export function PaperFigureView({ figure }: { figure: PaperFigure }) {
  return (
    <figure className="paper-figure">
      {figure.kind === 'cnn' ? <Cnn f={figure} /> : <Lstm />}
    </figure>
  )
}

// A stack of feature maps drawn as offset squares.
function Stack({
  x,
  size,
  depth,
  y = 130,
}: {
  x: number
  size: number
  depth: number
  y?: number
}) {
  return (
    <g className="maps">
      {Array.from({ length: depth }, (_, i) => (
        <rect
          key={i}
          x={x + i * 5}
          y={y - size / 2 - i * 4}
          width={size}
          height={size}
          rx={2}
        />
      ))}
    </g>
  )
}

function Label({ x, lines, y }: { x: number; lines: string[]; y: number }) {
  return (
    <text x={x} y={y} textAnchor="middle">
      {lines.map((l, i) => (
        <tspan key={i} x={x} dy={i ? 13 : 0} fontWeight={i ? 400 : 650}>
          {l}
        </tspan>
      ))}
    </text>
  )
}

function Cnn({ f }: { f: CnnFigure }) {
  const s = cnnShapes(f)
  const k = `(${f.kernel} x ${f.kernel}) kernel`
  const pad = `${f.padding} padding`
  const fc3 = [90, 112, 134, 156, 178]
  const out = [84, 102, 120, 138, 162, 180]
  const outLabels = ['0', '1', '2', '3', '⋮', '9']
  return (
    <svg
      viewBox="0 0 760 260"
      role="img"
      aria-label={`Convolutional network: input ${f.input} by ${f.input} by ${f.channels}, two ${f.kernel} by ${f.kernel} convolutions with ${f.padding} padding each followed by 2 by 2 max pooling, then two fully connected layers with 10 outputs.`}
    >
      <rect className="input" x={20} y={105} width={50} height={50} />
      <text
        x={45}
        y={136}
        textAnchor="middle"
        fontSize={f.channels === 1 ? 24 : 12}
      >
        {f.channels === 1 ? '2' : 'RGB'}
      </text>
      <Label
        x={45}
        y={222}
        lines={['INPUT', `(${f.input}x${f.input}x${f.channels})`]}
      />

      <Stack x={110} size={64} depth={5} />
      <Label x={152} y={24} lines={['Conv_1', k, pad]} />
      <Label x={152} y={222} lines={['n1 channels', `(${s.c1}x${s.c1}xn1)`]} />

      <Stack x={235} size={40} depth={5} />
      <Label x={265} y={24} lines={['Max-Pooling', '(2 x 2)']} />
      <Label x={265} y={222} lines={['n1 channels', `(${s.p1}x${s.p1}xn1)`]} />

      <Stack x={335} size={30} depth={7} />
      <Label x={368} y={24} lines={['Conv_2', k, pad]} />
      <Label x={368} y={222} lines={['n2 channels', `(${s.c2}x${s.c2}xn2)`]} />

      <Stack x={430} size={20} depth={7} />
      <Label x={455} y={24} lines={['Max-Pooling', '(2 x 2)']} />
      <Label x={455} y={222} lines={['n2 channels', `(${s.p2}x${s.p2}xn2)`]} />

      <rect className="flatten" x={500} y={90} width={14} height={90} rx={3} />
      <text
        x={507}
        y={135}
        textAnchor="middle"
        fontSize={9}
        transform="rotate(-90 507 135)"
      >
        flatten
      </text>

      {fc3.flatMap((y1) =>
        out.map((y2) => (
          <line
            key={`${y1}-${y2}`}
            className="wire"
            x1={590}
            y1={y1}
            x2={660}
            y2={y2}
          />
        )),
      )}
      {fc3.map((y) => (
        <line key={y} className="wire" x1={514} y1={135} x2={590} y2={y} />
      ))}
      {fc3.map((y) => (
        <circle key={y} className="unit" cx={590} cy={y} r={7} />
      ))}
      <Label
        x={590}
        y={24}
        lines={['fc_3', 'Fully connected', 'ReLU activation']}
      />
      <Label x={590} y={222} lines={['n3 units']} />

      {out.map((y, i) =>
        outLabels[i] === '⋮' ? (
          <text key={y} x={660} y={y + 4} textAnchor="middle">
            ⋮
          </text>
        ) : (
          <g key={y}>
            <circle className="out" cx={660} cy={y} r={7} />
            <text x={680} y={y + 4} fontWeight={650}>
              {outLabels[i]}
            </text>
          </g>
        ),
      )}
      <Label
        x={672}
        y={24}
        lines={['fc_4', 'Fully connected', '(with dropout)']}
      />
      <Label x={672} y={222} lines={['OUTPUT']} />
    </svg>
  )
}

function Op({
  x,
  y,
  t,
  small,
}: {
  x: number
  y: number
  t: string
  small?: boolean
}) {
  return (
    <g>
      <circle className="op" cx={x} cy={y} r={small ? 15 : 11} />
      <text x={x} y={y + 4} textAnchor="middle" fontSize={small ? 9 : 13}>
        {t}
      </text>
    </g>
  )
}
function Layer({ x, y, t }: { x: number; y: number; t: string }) {
  return (
    <g>
      <rect
        className="layer"
        x={x - 17}
        y={y - 11}
        width={34}
        height={22}
        rx={11}
      />
      <text x={x} y={y + 4} textAnchor="middle" fontSize={t === 'σ' ? 13 : 10}>
        {t}
      </text>
    </g>
  )
}
function State({
  x,
  y,
  lines,
  kind,
}: {
  x: number
  y: number
  lines: string[]
  kind: string
}) {
  return (
    <g>
      <circle className={`state ${kind}`} cx={x} cy={y} r={34} />
      <Label x={x} y={y - (lines.length - 1) * 6 + 4} lines={lines} />
    </g>
  )
}

function Lstm() {
  return (
    <svg
      viewBox="0 0 680 330"
      role="img"
      aria-label="A recurrent cell with a cell-state line along the top, three sigmoid layers, one tanh layer, a pointwise tanh, pointwise multiplications and one pointwise addition. Inputs: previous cell state, previous hidden state and input data. Outputs: new cell state and new hidden state."
    >
      <rect
        className="cellbox"
        x={130}
        y={30}
        width={400}
        height={210}
        rx={18}
      />
      {/* cell state */}
      <path className="cell" d="M80 65 H570" />
      {/* hidden bus */}
      <path className="hidden" d="M80 150 H150 V210 H440" />
      <path className="hidden" d="M115 285 H150 V210" />
      {/* forget */}
      <path className="wire" d="M205 210 V77" />
      {/* input + candidate */}
      <path
        className="wire"
        d="M285 210 V180 M345 210 V180 M285 158 L320 122 M345 158 L320 122 M320 99 V77"
      />
      {/* output */}
      <path
        className="wire"
        d="M420 210 V180 M420 158 V150 H458 M470 65 V98 M470 126 V138"
      />
      <path className="hidden" d="M482 150 H570" />

      <Op x={205} y={65} t="×" />
      <Op x={320} y={65} t="+" />
      <Layer x={205} y={150} t="σ" />
      <Layer x={285} y={169} t="σ" />
      <Layer x={345} y={169} t="tanh" />
      <Op x={320} y={111} t="×" />
      <Layer x={420} y={169} t="σ" />
      <Op x={470} y={113} t="tanh" small />
      <Op x={470} y={150} t="×" />

      <State x={50} y={65} lines={['Previous', 'cell state']} kind="c" />
      <State x={50} y={150} lines={['Previous', 'hidden state']} kind="h" />
      <State x={85} y={285} lines={['Input', 'data xₜ']} kind="x" />
      <State x={610} y={65} lines={['New', 'cell state']} kind="c" />
      <State x={610} y={150} lines={['New', 'hidden state']} kind="h" />

      <g fontSize={11}>
        <Op x={220} y={275} t="×" />
        <text x={238} y={279}>
          Pointwise multiplication
        </text>
        <Op x={220} y={305} t="+" />
        <text x={238} y={309}>
          Pointwise addition
        </text>
        <Layer x={420} y={275} t="σ" />
        <text x={444} y={279}>
          Sigmoid layer (weights)
        </text>
        <Layer x={420} y={305} t="tanh" />
        <text x={444} y={309}>
          Tanh layer (weights)
        </text>
        <Op x={590} y={275} t="tanh" small />
        <text x={590} y={305} textAnchor="middle">
          Pointwise tanh
        </text>
      </g>
    </svg>
  )
}
