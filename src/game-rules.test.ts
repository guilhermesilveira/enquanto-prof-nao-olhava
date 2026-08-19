import { describe, expect, it } from 'vitest'
import {
  MAX_LOOK_DURATION_MS,
  MIN_LOOK_DURATION_MS,
  formatSeconds,
  shouldTeacherLook,
  shouldTeacherTurnAway,
} from './game-rules'

describe('regras do professor', () => {
  it('olha apenas quando o sorteio cai dentro da probabilidade fixa', () => {
    expect(shouldTeacherLook(0.24)).toBe(true)
    expect(shouldTeacherLook(0.25)).toBe(false)
  })

  it('nunca desvia antes de um segundo', () => {
    expect(shouldTeacherTurnAway(MIN_LOOK_DURATION_MS - 1, 0)).toBe(false)
  })

  it('sempre desvia ao completar três segundos', () => {
    expect(shouldTeacherTurnAway(MAX_LOOK_DURATION_MS, 0.99)).toBe(true)
  })

  it('formata o placar em segundos', () => {
    expect(formatSeconds(12_340)).toBe('12,3')
  })
})
