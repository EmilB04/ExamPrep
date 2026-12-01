import { describe, expect, it } from 'vitest'
import { cnnShapes, past2025Paper, practicePaper } from './ml-paper'
import type { CnnFigure } from './ml-paper'

const seeded = (seed: number) => {
  let s = seed
  return () => (s = (s * 16807) % 2147483647) / 2147483647
}

describe('December 2025 paper', () => {
  const [p1, p2, p3, p4] = past2025Paper().problems

  it('has four problems worth 25% each', () => {
    expect(past2025Paper().problems.map((p) => p.weight)).toEqual([
      25, 25, 25, 25,
    ])
    for (const p of past2025Paper().problems)
      expect(p.parts.reduce((n, part) => n + part.points, 0)).toBe(25)
  })

  it('solves the entropy problem: H = 1 and a1 is the root', () => {
    expect(p1.parts[0].model).toContain('−(3/6)·log2(3/6) − (3/6)·log2(3/6)')
    expect(p1.parts[0].model).toContain('≈ 1')
    expect(p1.parts[1].model).toContain(
      'Gain(a2) = H(S) − Remainder ≈ 1 − 1 = 0',
    )
    expect(p1.parts[1].model).toContain('a1 is chosen as the root')
  })

  it('separates land from sea and runs gradient descent 4 → 3.6 → 3.28', () => {
    const checks = p2.parts[0].model.split('\n').filter((l) => l.includes('→'))
    expect(checks).toHaveLength(5)
    expect(checks.every((l) => l.endsWith('✓'))).toBe(true)
    expect(p2.parts[1].prompt).toContain('y = (x − 2)²')
    expect(p2.parts[1].model).toContain('x1 = 4 − 0.1·4 = 3.6')
    expect(p2.parts[1].model).toContain('= 3.28')
  })

  it('shows the 28x28 CNN and the LSTM cell', () => {
    expect(cnnShapes(p3.figure as CnnFigure)).toEqual({
      c1: 24,
      p1: 12,
      c2: 8,
      p2: 4,
    })
    expect(p4.figure).toEqual({ kind: 'lstm' })
  })
})

describe('practice papers', () => {
  it('always produce consistent, solvable problems', () => {
    for (let seed = 1; seed < 200; seed++) {
      const paper = practicePaper(seeded(seed))
      const [p1, p2, p3] = paper.problems
      expect(p1.parts[1].model).toMatch(/is chosen as the root/)
      const rows = p1.table!.rows
      expect(rows.length).toBeGreaterThanOrEqual(6)
      const checks = p2.parts[0].model
        .split('\n')
        .filter((l) => l.includes('→'))
      expect(checks).toHaveLength(5)
      expect(checks.every((l) => l.endsWith('✓'))).toBe(true)
      const s = cnnShapes(p3.figure as CnnFigure)
      expect(Number.isInteger(s.p2)).toBe(true)
      expect(p2.parts[1].model).not.toContain('NaN')
    }
  })
})
