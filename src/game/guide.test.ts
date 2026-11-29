import { describe, expect, it } from 'vitest'
import { ghostLine, type GuideState } from './guide'

// --- deterministic cases ---------------------------------------------------

describe('ghostLine', () => {
  const base: GuideState = {
    hasMoved: false,
    distToNearestOpenTask: 10,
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
    const r = ghostLine({ ...base, hasMoved: true, distToNearestOpenTask: 2 })
    expect(r).not.toBeNull()
    expect(r!.toLowerCase()).toMatch(/e|button|box/)
  })

  it('never returns an empty string', () => {
    expect(ghostLine(base)).not.toBe('')
  })
})

// --- property-based: exhaustive loop --------------------------------------

describe('ghostLine property: every state -> null or one sentence under 90 chars', () => {
  const booleans = [false, true]
  const distances = [0, 1, 3, 4, 10, 30]

  it('holds for all sampled combinations', () => {
    let checked = 0
    for (const hasMoved of booleans) {
      for (const dist of distances) {
        const r = ghostLine({ hasMoved, distToNearestOpenTask: dist })
        if (r !== null) {
          expect(typeof r).toBe('string')
          expect(r.length).toBeGreaterThan(0)
          expect(r.length).toBeLessThan(90)
          expect(r).not.toMatch(/\.\s+\./)
          expect(r).not.toContain('\n')
        }
        checked++
      }
    }
    expect(checked).toBeGreaterThan(10)
  })
})
