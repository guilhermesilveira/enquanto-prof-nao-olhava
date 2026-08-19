import './style.css'
import {
  AWAY_CHECK_INTERVAL_MS,
  LOOKING_CHECK_INTERVAL_MS,
  formatSeconds,
  shouldTeacherLook,
  shouldTeacherTurnAway,
} from './game-rules'

type GameState = 'intro' | 'playing' | 'lost'

const game = requireElement<HTMLElement>('game')
const teacher = requireElement<HTMLElement>('teacher')
const score = requireElement<HTMLElement>('score')
const finalScore = requireElement<HTMLElement>('final-score')
const bestScore = requireElement<HTMLElement>('best-score')
const intro = requireElement<HTMLElement>('intro')
const gameOver = requireElement<HTMLElement>('game-over')
const danger = requireElement<HTMLElement>('danger')
const startButton = requireElement<HTMLButtonElement>('start-button')
const restartButton = requireElement<HTMLButtonElement>('restart-button')
const holdButton = requireElement<HTMLButtonElement>('hold-button')

let state: GameState = 'intro'
let teacherIsWatching = false
let isDancing = false
let dancingMilliseconds = 0
let lastFrameTime = performance.now()
let teacherTimer: number | undefined
let animationFrame: number | undefined
let danceBeatTimer: number | undefined
let audioContext: AudioContext | undefined

function requireElement<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id)
  if (!element) throw new Error(`Elemento #${id} não encontrado`)
  return element as T
}

function startGame(): void {
  clearTimers()
  state = 'playing'
  teacherIsWatching = false
  isDancing = false
  dancingMilliseconds = 0
  lastFrameTime = performance.now()

  game.classList.remove('is-lost', 'is-dancing', 'teacher-watching')
  teacher.classList.add('is-away')
  teacher.setAttribute('aria-label', 'Professor de costas')
  intro.classList.remove('is-visible')
  gameOver.classList.remove('is-visible')
  danger.classList.remove('is-visible')
  holdButton.disabled = false
  updateScore()
  scheduleAwayCheck()
  animationFrame = requestAnimationFrame(frame)
}

function frame(now: number): void {
  const elapsed = Math.min(now - lastFrameTime, 100)
  lastFrameTime = now

  if (state === 'playing' && isDancing && !teacherIsWatching) {
    dancingMilliseconds += elapsed
    updateScore()
  }

  if (state === 'playing') animationFrame = requestAnimationFrame(frame)
}

function scheduleAwayCheck(): void {
  window.clearTimeout(teacherTimer)
  teacherTimer = window.setTimeout(() => {
    if (state !== 'playing') return
    if (shouldTeacherLook(Math.random())) {
      turnTeacherAround()
    } else {
      scheduleAwayCheck()
    }
  }, AWAY_CHECK_INTERVAL_MS)
}

function turnTeacherAround(): void {
  if (state !== 'playing') return

  teacherIsWatching = true
  teacher.classList.remove('is-away')
  teacher.setAttribute('aria-label', 'Professor olhando para a turma')
  game.classList.add('teacher-watching')
  danger.classList.add('is-visible')
  playTone(190, 0.18, 'sawtooth', 0.1)

  if (isDancing) {
    loseGame()
    return
  }

  const startedLookingAt = performance.now()
  const checkTurnAway = (): void => {
    if (state !== 'playing') return
    const elapsed = performance.now() - startedLookingAt
    if (shouldTeacherTurnAway(elapsed, Math.random())) {
      turnTeacherAway()
      return
    }
    teacherTimer = window.setTimeout(checkTurnAway, LOOKING_CHECK_INTERVAL_MS)
  }

  teacherTimer = window.setTimeout(checkTurnAway, LOOKING_CHECK_INTERVAL_MS)
}

function turnTeacherAway(): void {
  teacherIsWatching = false
  teacher.classList.add('is-away')
  teacher.setAttribute('aria-label', 'Professor de costas')
  game.classList.remove('teacher-watching')
  danger.classList.remove('is-visible')
  playTone(520, 0.08, 'sine', 0.05)
  scheduleAwayCheck()
}

function beginDancing(): void {
  if (state !== 'playing' || isDancing) return
  isDancing = true
  game.classList.add('is-dancing')
  holdButton.classList.add('is-held')

  if (teacherIsWatching) {
    loseGame()
    return
  }

  playDanceBeat()
  danceBeatTimer = window.setInterval(playDanceBeat, 260)
}

function stopDancing(): void {
  isDancing = false
  game.classList.remove('is-dancing')
  holdButton.classList.remove('is-held')
  window.clearInterval(danceBeatTimer)
  danceBeatTimer = undefined
}

function loseGame(): void {
  if (state !== 'playing') return
  state = 'lost'
  stopDancing()
  clearTimers()
  game.classList.add('is-lost', 'teacher-watching')
  danger.classList.add('is-visible')
  holdButton.disabled = true

  const storedBest = Number(window.localStorage.getItem('enquanto-prof-best') ?? 0)
  const newBest = Math.max(storedBest, dancingMilliseconds)
  window.localStorage.setItem('enquanto-prof-best', String(newBest))

  finalScore.textContent = `${formatSeconds(dancingMilliseconds)} segundos`
  bestScore.textContent = `${formatSeconds(newBest)} segundos`
  playCaughtSound()

  window.setTimeout(() => gameOver.classList.add('is-visible'), 650)
}

function updateScore(): void {
  score.textContent = formatSeconds(dancingMilliseconds)
}

function clearTimers(): void {
  window.clearTimeout(teacherTimer)
  window.clearInterval(danceBeatTimer)
  if (animationFrame !== undefined) cancelAnimationFrame(animationFrame)
  teacherTimer = undefined
  danceBeatTimer = undefined
  animationFrame = undefined
}

function ensureAudio(): AudioContext {
  audioContext ??= new AudioContext()
  if (audioContext.state === 'suspended') void audioContext.resume()
  return audioContext
}

function playTone(
  frequency: number,
  duration: number,
  type: OscillatorType,
  volume: number,
  delay = 0,
): void {
  const context = ensureAudio()
  const oscillator = context.createOscillator()
  const gain = context.createGain()
  const startAt = context.currentTime + delay

  oscillator.type = type
  oscillator.frequency.setValueAtTime(frequency, startAt)
  gain.gain.setValueAtTime(volume, startAt)
  gain.gain.exponentialRampToValueAtTime(0.001, startAt + duration)
  oscillator.connect(gain).connect(context.destination)
  oscillator.start(startAt)
  oscillator.stop(startAt + duration)
}

function playDanceBeat(): void {
  playTone(120, 0.08, 'square', 0.035)
  playTone(420, 0.05, 'triangle', 0.025, 0.06)
}

function playCaughtSound(): void {
  playTone(210, 0.22, 'sawtooth', 0.08)
  playTone(150, 0.35, 'sawtooth', 0.08, 0.16)
}

function isSpace(event: KeyboardEvent): boolean {
  return event.code === 'Space'
}

startButton.addEventListener('click', () => {
  ensureAudio()
  startGame()
})
restartButton.addEventListener('click', startGame)

holdButton.addEventListener('pointerdown', (event) => {
  event.preventDefault()
  holdButton.setPointerCapture(event.pointerId)
  beginDancing()
})
holdButton.addEventListener('pointerup', stopDancing)
holdButton.addEventListener('pointercancel', stopDancing)
holdButton.addEventListener('lostpointercapture', stopDancing)
window.addEventListener('pointerup', stopDancing)
window.addEventListener('pointercancel', stopDancing)

window.addEventListener('keydown', (event) => {
  if (!isSpace(event) || event.repeat) return
  event.preventDefault()
  beginDancing()
})
window.addEventListener('keyup', (event) => {
  if (!isSpace(event)) return
  event.preventDefault()
  stopDancing()
})
window.addEventListener('blur', stopDancing)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopDancing()
})
