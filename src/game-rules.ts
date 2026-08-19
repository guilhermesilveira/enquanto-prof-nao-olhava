export const AWAY_CHECK_INTERVAL_MS = 1_000
export const LOOK_CHANCE_PER_CHECK = 0.25
export const LOOKING_CHECK_INTERVAL_MS = 250
export const MIN_LOOK_DURATION_MS = 1_000
export const MAX_LOOK_DURATION_MS = 3_000
export const TURN_AWAY_CHANCE_PER_CHECK = 0.7

export function shouldTeacherLook(randomValue: number): boolean {
  return randomValue < LOOK_CHANCE_PER_CHECK
}

export function shouldTeacherTurnAway(elapsedMs: number, randomValue: number): boolean {
  if (elapsedMs >= MAX_LOOK_DURATION_MS) return true
  if (elapsedMs < MIN_LOOK_DURATION_MS) return false
  return randomValue < TURN_AWAY_CHANCE_PER_CHECK
}

export function formatSeconds(milliseconds: number): string {
  return (milliseconds / 1_000).toLocaleString('pt-BR', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })
}
