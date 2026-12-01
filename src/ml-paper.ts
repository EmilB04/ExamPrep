// Machine Learning written paper, modelled on the ITI41720 exam of 12.12.2025:
// 3 hours, no aids, four problems worth 25% each. Problem 1 is an entropy /
// decision-tree root question, problem 2 builds a perceptron by hand and runs
// gradient descent, problems 3 and 4 ask you to explain a CNN and an LSTM
// cell from a figure. Fresh papers keep that shape with new numbers.

export type Rng = () => number

export type PaperTable = { head: string[]; rows: string[][] }
export type CnnFigure = {
  kind: 'cnn'
  input: number
  channels: 1 | 3
  kernel: 3 | 5
  padding: 'valid' | 'same'
  dataset: string
}
export type PaperFigure = CnnFigure | { kind: 'lstm' }
export type PaperPart = {
  label: string
  prompt: string
  points: number
  table?: PaperTable
  model: string
}
export type PaperProblem = {
  id: string
  title: string
  weight: number
  intro: string
  table?: PaperTable
  figure?: PaperFigure
  parts: PaperPart[]
}
export type MlPaper = {
  source: 'past-2025' | 'practice'
  problems: PaperProblem[]
}

export const paperInstructions =
  'Clearly explain your solution to each problem and carefully present all intermediary steps. You do not need to carry out any numerical calculations: it is enough to write the expressions and formulas without the calculations needed to produce the final numerical answer.'

const pick = <T>(rng: Rng, items: readonly T[]) =>
  items[Math.floor(rng() * items.length)]
const int = (rng: Rng, lo: number, hi: number) =>
  lo + Math.floor(rng() * (hi - lo + 1))
export const num = (x: number) => String(Math.round(x * 10000) / 10000)
const signed = (x: number) => (x < 0 ? `− ${num(-x)}` : `+ ${num(x)}`)

/* ---------------------------- entropy ---------------------------- */

const H = (counts: number[]) => {
  const n = counts.reduce((a, b) => a + b, 0)
  return counts
    .filter((c) => c > 0 && c < n)
    .reduce((h, c) => h - (c / n) * Math.log2(c / n), 0)
}
export const entropyExpr = (pos: number, neg: number) => {
  const n = pos + neg
  if (pos === 0 || neg === 0) return '0 (pure)'
  return `−(${pos}/${n})·log2(${pos}/${n}) − (${neg}/${n})·log2(${neg}/${n})`
}

type Row = { cls: '+' | '−'; attrs: boolean[] }

function entropyProblem(rows: Row[], attrNames: string[]): PaperProblem {
  const pos = rows.filter((r) => r.cls === '+').length
  const neg = rows.length - pos
  const n = rows.length
  const before = H([pos, neg])
  const gains = attrNames.map((name, a) => {
    const branches = [true, false].map((v) => {
      const sub = rows.filter((r) => r.attrs[a] === v)
      const p = sub.filter((r) => r.cls === '+').length
      return { v, size: sub.length, p, m: sub.length - p }
    })
    const rem = branches.reduce((s, b) => s + (b.size / n) * H([b.p, b.m]), 0)
    return { name, branches, rem, gain: before - rem }
  })
  const best = [...gains].sort((a, b) => b.gain - a.gain)[0]
  const tie =
    gains.filter((g) => Math.abs(g.gain - best.gain) < 1e-9).length > 1
  const classes = rows.map((r) => r.cls).join(', ')
  const lines = gains.map((g) => {
    const br = g.branches
      .map(
        (b) =>
          `  ${g.name} = ${b.v ? 'T' : 'F'}: ${b.size} instances (${b.p}+, ${b.m}−), H = ${entropyExpr(b.p, b.m)} ≈ ${num(H([b.p, b.m]))}`,
      )
      .join('\n')
    const rem = g.branches
      .map((b) => `(${b.size}/${n})·H(${g.name}=${b.v ? 'T' : 'F'})`)
      .join(' + ')
    return `${g.name}:\n${br}\n  Remainder = ${rem} ≈ ${num(g.rem)}\n  Gain(${g.name}) = H(S) − Remainder ≈ ${num(before)} − ${num(g.rem)} = ${num(g.gain)}`
  })
  return {
    id: 'p1',
    title: 'Decision trees and entropy',
    weight: 25,
    intro: `The following table contains training instances classified as + or − using ${attrNames.length} Boolean predictors ${attrNames.join(', ')}. Given a discrete random variable X with two possible outcomes, which occur with probability p and q respectively, the entropy of X is defined as −p·log2 p − q·log2 q.`,
    table: {
      head: ['Instance', 'Classification', ...attrNames],
      rows: rows.map((r, i) => [
        String(i + 1),
        r.cls,
        ...r.attrs.map((v) => (v ? 'T' : 'F')),
      ]),
    },
    parts: [
      {
        label: 'a',
        points: 10,
        prompt: `Write down the expression for the entropy of the classification column, that is, the entropy for {${classes}}.`,
        model: `There are ${pos} positive and ${neg} negative instances out of ${n}, so p = ${pos}/${n} and q = ${neg}/${n}.\nH(S) = ${entropyExpr(pos, neg)}${pos && neg ? ` ≈ ${num(before)}` : ''}\n\nMarking points: correct counts, correct fractions, both terms with the minus sign.`,
      },
      {
        label: 'b',
        points: 15,
        prompt:
          'Explain how the root of a decision tree would be chosen for this dataset using entropy heuristics.',
        model: `For every candidate attribute, split the instances by its value, compute the entropy of each branch, weight it by the fraction of instances in the branch (the remainder), and subtract from H(S). That difference is the information gain; the attribute with the largest gain becomes the root (ID3 / C4.5 style greedy choice).\n\n${lines.join('\n\n')}\n\n${tie ? `The gains tie, so either attribute can be chosen; ID3 picks the first one (${best.name}).` : `Gain(${best.name}) is largest, so ${best.name} is chosen as the root.`} Then repeat the same procedure recursively in each branch with the remaining attributes, and stop when a branch is pure (entropy 0) or no attributes are left (use the majority class).\n\nMarking points: definition of information gain, weighted remainder per attribute, comparison, choice of root, recursion and stopping rule. Numbers do not need to be finished.`,
      },
    ],
  }
}

/* ---------------------------- perceptron ---------------------------- */

type Pt = { x: number; y: number; cls: string }

function perceptronPart(
  points: Pt[],
  w: [number, number],
  b: number,
  posClass: string,
  negClass: string,
): PaperPart {
  const check = points
    .map((p) => {
      const s = w[0] * p.x + w[1] * p.y + b
      return `  (${p.x}, ${p.y}): ${num(w[0])}·${p.x} ${signed(w[1] * p.y)} ${signed(b)} = ${num(s)} → ${s > 0 ? posClass : negClass} ✓`
    })
    .join('\n')
  return {
    label: 'a',
    points: 15,
    prompt:
      'Construct a neural net that perfectly classifies this dataset. Remember to explain all steps needed to find the net.',
    table: {
      head: ['x coordinate', 'y coordinate', 'classification'],
      rows: points.map((p) => [String(p.x), String(p.y), p.cls]),
    },
    model: `1. Plot the points in the (x, y) plane and mark each as ${posClass} or ${negClass}. They can be split by one straight line, so the data are linearly separable and a single neuron (a perceptron) is enough; no hidden layer is needed.\n2. Draw a separating line and write it as w1·x + w2·y + b = 0. One choice is ${num(w[0])}·x ${signed(w[1])}·y ${signed(b)} = 0.\n3. The net: inputs x and y, weights w1 = ${num(w[0])}, w2 = ${num(w[1])}, bias b = ${num(b)}, and a step activation: output ${posClass} if w1·x + w2·y + b > 0, otherwise ${negClass}. (A sigmoid with threshold 0.5 works the same way.)\n4. Verify every training point:\n${check}\n\nAny line that separates the two classes is correct. Alternatively, start from random weights and apply the perceptron learning rule w ← w + η·(target − output)·x until every point is classified correctly; it converges because the data are linearly separable.\n\nMarking points: plot, argue linear separability, line equation, weights and bias, activation, check of each point.`,
  }
}

function gradientPart(
  c: number,
  a: number,
  eta: number,
  x0: number,
): PaperPart {
  const shift = a === 0 ? 'x' : `(x ${signed(-a)})`
  const f = `${c === 1 ? '' : c}${a === 0 ? 'x' : shift}²`
  const d = (x: number) => 2 * c * (x - a)
  const x1 = x0 - eta * d(x0)
  const x2 = x1 - eta * d(x1)
  const dx = `${2 * c}${a === 0 ? 'x' : shift}`
  return {
    label: 'b',
    points: 10,
    prompt: `One of the simplest useful optimization algorithms for neural nets is gradient descent. Consider the function y = ${f}. Use a learning rate of ${num(eta)} to perform the first two gradient descent steps starting at x0 = ${num(x0)}.`,
    model: `Update rule: x(k+1) = x(k) − η·dy/dx, with η = ${num(eta)}.\nDerivative: dy/dx = ${dx}.\nStep 1: dy/dx at x0 = ${num(x0)} is ${num(d(x0))}, so x1 = ${num(x0)} − ${num(eta)}·${num(d(x0))} = ${num(x1)}.\nStep 2: dy/dx at x1 = ${num(x1)} is ${num(d(x1))}, so x2 = ${num(x1)} − ${num(eta)}·${num(d(x1))} = ${num(x2)}.\nThe iterates move towards the minimum at x = ${a}, where the derivative is 0.\n\nMarking points: update rule, derivative, two substituted steps (the arithmetic may be left unfinished).`,
  }
}

/* ---------------------------- CNN ---------------------------- */

export function cnnShapes(f: CnnFigure) {
  const conv = (s: number) => (f.padding === 'valid' ? s - f.kernel + 1 : s)
  const c1 = conv(f.input)
  const p1 = c1 / 2
  const c2 = conv(p1)
  const p2 = c2 / 2
  return { c1, p1, c2, p2 }
}

function cnnProblem(f: CnnFigure): PaperProblem {
  const { c1, p1, c2, p2 } = cnnShapes(f)
  const k = f.kernel
  const pad =
    f.padding === 'valid'
      ? `valid padding (no padding), so each spatial side shrinks by kernel − 1: ${f.input} − ${k} + 1 = ${c1}`
      : `same padding (zeros added around the border), so the spatial size stays ${f.input}`
  return {
    id: 'p3',
    title: 'Convolutional network',
    weight: 25,
    intro: `The following figure shows a neural net that is used for image processing (${f.dataset}).`,
    figure: f,
    parts: [
      {
        label: '',
        points: 25,
        prompt:
          'Explain all parts of the neural net as carefully as possible and also describe the overall architecture.',
        model: `Overall: a small LeNet-style convolutional network. Two convolution + max-pooling stages extract features, then two fully connected layers classify the image into 10 classes. Trained end to end with backpropagation and gradient descent (e.g. Adam) on a cross-entropy loss.\n\nInput ${f.input}×${f.input}×${f.channels}: ${f.channels === 1 ? 'one greyscale channel' : 'three colour channels (RGB)'}, pixel values usually scaled to [0, 1] or standardised.\n\nConv_1 (${k}×${k} kernel, ${f.padding} padding, n1 filters): each filter has ${k}·${k}·${f.channels} weights plus a bias and slides over the image computing a weighted sum at every position. ${pad}. Output ${c1}×${c1}×n1, one feature map per filter. The same weights are shared across positions (translation equivariance, far fewer parameters than a dense layer): (${k}·${k}·${f.channels} + 1)·n1 parameters. A non-linearity (ReLU) follows.\n\nMax-pooling 2×2: takes the maximum of each 2×2 block with stride 2, halving width and height to ${p1}×${p1}×n1. No parameters. Gives some translation invariance and reduces computation.\n\nConv_2 (${k}×${k}, n2 filters): each filter spans all n1 input channels, so (${k}·${k}·n1 + 1)·n2 parameters. Output ${c2}×${c2}×n2. Deeper layers combine edges into larger, more abstract patterns.\n\nMax-pooling 2×2: ${p2}×${p2}×n2.\n\nFlatten: the ${p2}×${p2}×n2 volume is unrolled into a vector of ${p2 * p2}·n2 numbers.\n\nfc_3: fully connected layer with n3 units and ReLU activation (max(0, z)); (${p2 * p2}·n2 + 1)·n3 parameters.\n\nfc_4 with dropout: during training each unit is dropped with probability p so the net cannot rely on single units (regularisation against overfitting); at test time all units are used with scaled weights. 10 output units, (n3 + 1)·10 parameters, followed by softmax to turn scores into class probabilities; the prediction is the class with the highest probability.\n\nMarking points: role of convolution and weight sharing, output-size calculation, pooling, ReLU, flatten, fully connected layers, dropout, softmax output, training (loss, backprop), overall feature-extractor + classifier structure.`,
      },
    ],
  }
}

/* ---------------------------- LSTM ---------------------------- */

const lstmModel = `Overall: one LSTM (long short-term memory) cell, the repeating unit of a recurrent network. The same cell, with the same weights, is applied at every time step t; it receives the input x_t, the previous hidden state h_(t−1) and the previous cell state C_(t−1), and produces C_t and h_t for the next step. The LSTM was designed to fix the vanishing-gradient problem of plain RNNs so the network can remember information over long sequences.

Inputs: x_t (current input, e.g. a word vector) and h_(t−1) are concatenated as [h_(t−1), x_t] and fed to four small neural layers (yellow σ and green tanh in the figure), each with its own weights W and bias b.

Cell state (top line, orange): the long-term memory. It runs through the cell with only a pointwise multiplication and a pointwise addition, so gradients can flow back through time without repeatedly being squashed.

Forget gate (first σ): f_t = σ(W_f·[h_(t−1), x_t] + b_f), values in (0, 1). Multiplied pointwise (×) with C_(t−1): 0 means forget, 1 means keep.

Input gate (second σ) and candidate (tanh layer): i_t = σ(W_i·[h_(t−1), x_t] + b_i) decides how much to write; C̃_t = tanh(W_C·[h_(t−1), x_t] + b_C) in (−1, 1) is the new candidate content. Their product i_t ⊙ C̃_t is added (+) to the cell state:
C_t = f_t ⊙ C_(t−1) + i_t ⊙ C̃_t.

Output gate (third σ): o_t = σ(W_o·[h_(t−1), x_t] + b_o). The pointwise tanh (not a layer, no weights) squashes the new cell state, and the new hidden state is h_t = o_t ⊙ tanh(C_t). h_t is the output at this step (fed to a prediction layer if needed) and goes to the next step together with C_t.

Legend: × and + are elementwise operations; σ outputs gate values between 0 and 1; tanh outputs values between −1 and 1.

Training: unroll the cell over the sequence and use backpropagation through time. Compared with a vanilla RNN, the additive cell-state update keeps gradients from vanishing. A GRU is a simpler variant with two gates and no separate cell state.

Marking points: cell state vs hidden state, the three gates with sigmoid, candidate with tanh, the update equations, pointwise operations, weight sharing over time, why it solves vanishing gradients.`

const lstmProblem = (): PaperProblem => ({
  id: 'p4',
  title: 'Recurrent neuron',
  weight: 25,
  intro: 'The following figure shows a recurrent neuron.',
  figure: { kind: 'lstm' },
  parts: [
    {
      label: '',
      points: 25,
      prompt:
        'Explain all parts of the neural net as carefully as possible and also describe the overall architecture.',
      model: lstmModel,
    },
  ],
})

/* ---------------------------- papers ---------------------------- */

const past2025Rows: Row[] = [
  { cls: '+', attrs: [true, true] },
  { cls: '+', attrs: [true, true] },
  { cls: '−', attrs: [true, false] },
  { cls: '+', attrs: [false, false] },
  { cls: '−', attrs: [false, true] },
  { cls: '−', attrs: [false, true] },
]
const past2025Points: Pt[] = [
  { x: 3, y: 3, cls: 'land' },
  { x: 1, y: 3, cls: 'sea' },
  { x: -1, y: 0, cls: 'land' },
  { x: 2, y: 1, cls: 'land' },
  { x: -1, y: 3, cls: 'sea' },
]

const problem2 = (a: PaperPart, b: PaperPart): PaperProblem => ({
  id: 'p2',
  title: 'Building a neural net and gradient descent',
  weight: 25,
  intro:
    'Part (a): the table contains coordinates on a map and whether there is sea or land at each coordinate.',
  parts: [a, b],
})

export function past2025Paper(): MlPaper {
  return {
    source: 'past-2025',
    problems: [
      entropyProblem(past2025Rows, ['a1', 'a2']),
      problem2(
        perceptronPart(past2025Points, [1, -2], 4, 'land', 'sea'),
        gradientPart(1, 2, 0.1, 4),
      ),
      cnnProblem({
        kind: 'cnn',
        input: 28,
        channels: 1,
        kernel: 5,
        padding: 'valid',
        dataset: 'handwritten digits, 0-9',
      }),
      lstmProblem(),
    ],
  }
}

function randomRows(rng: Rng, attrs: number): Row[] {
  for (;;) {
    const n = int(rng, 6, 8)
    const rows: Row[] = Array.from({ length: n }, () => ({
      cls: rng() < 0.5 ? '+' : '−',
      attrs: Array.from({ length: attrs }, () => rng() < 0.5),
    }))
    const pos = rows.filter((r) => r.cls === '+').length
    const bothValues = [...Array(attrs).keys()].every((a) => {
      const t = rows.filter((r) => r.attrs[a]).length
      return t > 0 && t < n
    })
    if (pos < 2 || n - pos < 2 || !bothValues) continue
    // Require a unique best attribute so the answer is not a coin toss.
    const g = [...Array(attrs).keys()].map((a) => {
      const rem = [true, false].reduce((s, v) => {
        const sub = rows.filter((r) => r.attrs[a] === v)
        const p = sub.filter((r) => r.cls === '+').length
        return s + (sub.length / n) * H([p, sub.length - p])
      }, 0)
      return -rem
    })
    const sorted = [...g].sort((a, b) => b - a)
    if (sorted[0] - sorted[1] > 0.01) return rows
  }
}

function randomPoints(rng: Rng) {
  const classes = pick(rng, [
    ['land', 'sea'],
    ['spam', 'ham'],
    ['healthy', 'sick'],
    ['+1', '−1'],
  ] as const)
  for (;;) {
    const w: [number, number] = [int(rng, -2, 2), int(rng, -2, 2)]
    if (!w[0] || !w[1]) continue
    const b = int(rng, -3, 3)
    const points: Pt[] = []
    const seen = new Set<string>()
    let guard = 0
    while (points.length < 5 && guard++ < 200) {
      const x = int(rng, -3, 3)
      const y = int(rng, -3, 3)
      const s = w[0] * x + w[1] * y + b
      if (Math.abs(s) < 1 || seen.has(`${x},${y}`)) continue
      seen.add(`${x},${y}`)
      points.push({ x, y, cls: s > 0 ? classes[0] : classes[1] })
    }
    const pos = points.filter((p) => p.cls === classes[0]).length
    if (points.length === 5 && pos >= 2 && pos <= 3)
      return { points, w, b, pos: classes[0], neg: classes[1] }
  }
}

export function practicePaper(rng: Rng = Math.random): MlPaper {
  const rows = randomRows(rng, rng() < 0.7 ? 2 : 3)
  const names = rows[0].attrs.map((_, i) => `a${i + 1}`)
  const pts = randomPoints(rng)
  const c = pick(rng, [1, 1, 2])
  const a = int(rng, -3, 3)
  const eta = pick(rng, c === 1 ? [0.1, 0.2, 0.25] : [0.05, 0.1])
  const x0 = a + pick(rng, [-4, -3, -2, 2, 3, 4])
  const input = pick(rng, [28, 32] as const)
  const p2 = problem2(
    perceptronPart(pts.points, pts.w, pts.b, pts.pos, pts.neg),
    gradientPart(c, a, eta, x0),
  )
  p2.intro = `Part (a): the table contains points and their class (${pts.pos} or ${pts.neg}).`
  return {
    source: 'practice',
    problems: [
      entropyProblem(rows, names),
      p2,
      cnnProblem({
        kind: 'cnn',
        input,
        channels: input === 28 ? 1 : 3,
        // Kernel 5 with valid padding, or kernel 3 with same padding, keeps
        // whole-number sizes after both pooling layers.
        ...pick(rng, [
          { kernel: 5, padding: 'valid' },
          { kernel: 3, padding: 'same' },
        ] as const),
        dataset:
          input === 28
            ? 'handwritten digits, 0-9'
            : 'small colour images, 10 classes',
      }),
      lstmProblem(),
    ],
  }
}
