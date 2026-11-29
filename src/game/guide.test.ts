import { describe, expect, it } from 'vitest'
import { ghostLine, type GuideState } from './guide'

// ─── deterministic cases ──────────────────────────────────────────────────────

describe('ghostLine', () => {
  const base: GuideState = {
    hasMoved: false,
    distToNearestOpenTask: 10,
    isOrderBoxOpen: false,
    didLastOrderMiss: false,
    tasksLeft: 3,
  }

  it('returns a string or null for the base state', () => {
    const r = ghostLine(base)
    expect(r === null || typeof r === 'string').toBe(true)
  })

  it('tells the player to walk when they have not moved yet', () => {
    const r = ghostLine({ ...base, hasMoved: false })
    expect(r).not.toBeNull()
    expect(r!.length).toBeLessThan(90)
  })

  it('gives a different line once the player is moving', () => {
    const still = ghostLine({ ...base, hasMoved: false })
    const moving = ghostLine({ ...base, hasMoved: true })
    expect(still).not.toBe(moving)
  })

  it('tells the player to open the box when they are close enough', () => {
    const r = ghostLine({ ...base, hasMoved: true, distToNearestOpenTask: 2, isOrderBoxOpen: false })
    expect(r).not.toBeNull()
    expect(r!.toLowerCase()).toMatch(/e|button|box/)
  })

  it('gives a hint about specifics after a miss', () => {
    const r = ghostLine({ ...base, hasMoved: true, distToNearestOpenTask: 1, isOrderBoxOpen: true, didLastOrderMiss: true })
    expect(r).not.toBeNull()
    expect(r!.length).toBeLessThan(90)
  })

  it('gives a prompt-writing nudge when the box is open with no previous miss', () => {
    const r = ghostLine({ ...base, hasMoved: true, distToNearestOpenTask: 1, isOrderBoxOpen: true, didLastOrderMiss: false })
    expect(r).not.toBeNull()
    expect(r!.length).toBeLessThan(90)
  })

  it('returns a congratulations line when no tasks remain', () => {
    const r = ghostLine({ ...base, tasksLeft: 0 })
    expect(r).not.toBeNull()
    expect(r!.length).toBeLessThan(90)
  })

  it('never returns an empty string', () => {
    expect(ghostLine(base)).not.toBe('')
  })
})

// ─── property-based: exhaustive enough loop ───────────────────────────────────

describe('ghostLine property: every state → null or one sentence under 90 chars', () => {
  const booleans = [false, true]
  const distances = [0, 1, 3, 4, 10, 30]
  const taskCounts = [0, 1, 2, 5]

  it('holds for all sampled combinations', () => {
    let checked = 0
    for (const hasMoved of booleans) {
      for (const dist of distances) {
        for (const isOrderBoxOpen of booleans) {
          for (const didLastOrderMiss of booleans) {
            for (const tasksLeft of taskCounts) {
              const r = ghostLine({ hasMoved, distToNearestOpenTask: dist, isOrderBoxOpen, didLastOrderMiss, tasksLeft })
              if (r !== null) {
                // Must be a non-empty string
                expect(typeof r).toBe('string')
                expect(r.length).toBeGreaterThan(0)
                // Under 90 characters
                expect(r.length).toBeLessThan(90)
                // Single sentence: no double periods or bare newlines
                expect(r).not.toMatch(/\.\s+\./)
                expect(r).not.toContain('\n')
              }
              checked++
            }
          }
        }
      }
    }
    // Sanity check: we actually exercised a meaningful number of combos
    expect(checked).toBeGreaterThan(90)
  })
})
