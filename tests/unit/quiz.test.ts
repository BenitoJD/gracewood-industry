import { describe, expect, it } from 'vitest'
import { QUIZ_QUESTIONS, STYLE_INFO, scoreQuiz, type StyleName } from '@/lib/quiz'

const STYLES: StyleName[] = ['Contemporary', 'Warm Minimal', 'Classic Indian', 'Coastal', 'Industrial', 'Luxe']

describe('style quiz content', () => {
  it('has six questions with at least four options each', () => {
    expect(QUIZ_QUESTIONS).toHaveLength(6)
    for (const q of QUIZ_QUESTIONS) {
      expect(q.options.length).toBeGreaterThanOrEqual(4)
      expect(new Set(q.options.map((o) => o.label)).size).toBe(q.options.length)
      for (const opt of q.options) expect(Object.keys(opt.scores).length).toBeGreaterThan(0)
    }
  })

  it('describes every style with palette and traits', () => {
    for (const style of STYLES) {
      const info = STYLE_INFO[style]
      expect(info.name).toBe(style)
      expect(info.palette).toHaveLength(3)
      expect(info.traits.length).toBeGreaterThanOrEqual(3)
      expect(info.description.length).toBeGreaterThan(40)
    }
  })
})

describe('scoreQuiz', () => {
  it('returns the matching style when a visitor consistently picks that style’s options', () => {
    for (const style of STYLES) {
      const answers = QUIZ_QUESTIONS.map((q) => {
        let best = 0
        let bestScore = -1
        q.options.forEach((opt, i) => {
          const s = opt.scores[style] || 0
          if (s > bestScore) {
            bestScore = s
            best = i
          }
        })
        return best
      })
      const result = scoreQuiz(answers)
      expect(result.style, `expected ${style}`).toBe(style)
      expect(result.scores[style]).toBeGreaterThan(0)
    }
  })

  it('is deterministic and handles incomplete or empty answers', () => {
    expect(scoreQuiz([]).style).toBe(scoreQuiz([]).style)
    const partial = scoreQuiz([0, 0])
    expect(STYLES).toContain(partial.style)
    const full = QUIZ_QUESTIONS.map(() => 0)
    expect(scoreQuiz(full)).toEqual(scoreQuiz(full))
    // every style key is present in the scoreboard
    expect(Object.keys(scoreQuiz(full).scores).sort()).toEqual([...STYLES].sort())
  })
})
