import { lessonsFor } from './content'
import type { Course, Lesson, Question } from './content'
import { scientificExamBank } from './scientific-exam'

export type Rng = () => number
export type PoolItem = { lesson: Lesson; question: Question }

export type ExamFormat =
  | {
      kind: 'mcq'
      title: string
      minutes: number
      questions: number
      summary: string
    }
  | {
      kind: 'oral'
      title: string
      minutes: number
      presentationMinutes: number
      followUps: number
      summary: string
    }
  | {
      kind: 'written'
      title: string
      minutes: number
      summary: string
      advice: string[]
    }

// Formats follow what the course teachers have said about each final exam.
export const examFormats: Record<string, ExamFormat> = {
  'scientific-methods': {
    kind: 'mcq',
    title: 'Multiple-choice exam',
    minutes: 120,
    questions: 50,
    summary:
      'About 50 multiple-choice questions, drawn at random from every lecture. Answers are only revealed after you hand in.',
  },
  'complex-systems': {
    kind: 'oral',
    title: 'Oral exam',
    minutes: 30,
    presentationMinutes: 10,
    followUps: 6,
    summary:
      'A random topic is drawn. You present it, then the examiner asks follow-up questions about that topic.',
  },
  'machine-learning': {
    kind: 'written',
    title: 'Written exam on paper',
    minutes: 180,
    summary:
      'Three hours, pen and paper, no aids. Four problems worth 25% each, in the same shape as the December 2025 exam. Write on paper, then mark yourself against model answers.',
    advice: [
      'Problem 1: write the entropy expression for a small table and explain how the root of a decision tree is chosen by information gain.',
      'Problem 2: construct a neural net (a perceptron) that separates a set of points, and run two gradient descent steps by hand.',
      'Problem 3: explain every part of a convolutional network from a figure, and the overall architecture.',
      'Problem 4: explain every part of a recurrent (LSTM) cell from a figure, and the overall architecture.',
      'Write expressions and formulas; you do not need to finish the numerical calculations.',
    ],
  },
}

export function shuffle<T>(items: readonly T[], rng: Rng = Math.random): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

const asQuestion = (lesson: Lesson): Question => ({
  id: lesson.id,
  question: lesson.question,
  options: lesson.options,
  answer: lesson.answer,
  explanation: lesson.explanation,
})

export function questionPool(course: Course): PoolItem[] {
  return lessonsFor(course).flatMap((lesson) =>
    (lesson.questions ?? [asQuestion(lesson)]).map((question) => ({
      lesson,
      question,
    })),
  )
}

// Exam-only questions, keyed by lesson id. A course with a bank draws its
// practice exam from it, so the paper never repeats the lesson quizzes.
const examBanks: Record<string, Record<string, Question[]>> = {
  'scientific-methods': scientificExamBank,
}

export function examPool(course: Course): PoolItem[] {
  const bank = examBanks[course.id]
  if (!bank) return questionPool(course)
  return lessonsFor(course).flatMap((lesson) =>
    (bank[lesson.id] ?? []).map((question) => ({ lesson, question })),
  )
}

export const buildMcqExam = (
  course: Course,
  count: number,
  rng: Rng = Math.random,
) => shuffle(examPool(course), rng).slice(0, count)

export type OralExam = {
  lesson: Lesson
  points: string[]
  followUps: PoolItem[]
}

export const readingPoints = (reading?: string) =>
  (reading ?? '')
    .split('\n')
    .filter((l) => l.startsWith('## '))
    .map((l) => l.slice(3).trim())

// Draw one topic at random, then follow-ups: mostly about that topic,
// with one or two that reach into neighbouring lectures.
export function buildOralExam(
  course: Course,
  followUps: number,
  rng: Rng = Math.random,
): OralExam {
  const lessons = lessonsFor(course)
  const topics = lessons.filter((l) => l.reading || l.questions)
  const lesson = shuffle(topics.length ? topics : lessons, rng)[0]
  const pool = questionPool(course)
  const own = shuffle(
    pool.filter((p) => p.lesson.id === lesson.id),
    rng,
  )
  const other = shuffle(
    pool.filter((p) => p.lesson.id !== lesson.id),
    rng,
  )
  const reach = Math.min(Math.floor(followUps / 3), other.length)
  return {
    lesson,
    points: readingPoints(lesson.reading),
    followUps: [...own.slice(0, followUps - reach), ...other.slice(0, reach)],
  }
}

export function scoreMcq(paper: PoolItem[], answers: Record<string, number>) {
  const byLesson = new Map<
    string,
    { title: string; right: number; n: number }
  >()
  let right = 0
  for (const { lesson, question } of paper) {
    const row = byLesson.get(lesson.id) ?? {
      title: lesson.title,
      right: 0,
      n: 0,
    }
    row.n++
    if (answers[question.id] === question.answer) {
      row.right++
      right++
    }
    byLesson.set(lesson.id, row)
  }
  return { right, total: paper.length, byLesson: [...byLesson.values()] }
}

export const formatClock = (seconds: number) => {
  const s = Math.max(0, Math.ceil(seconds))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const mm = String(m).padStart(2, '0')
  const ss = String(s % 60).padStart(2, '0')
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`
}
