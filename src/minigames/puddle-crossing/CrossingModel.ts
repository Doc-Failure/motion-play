import { GameSession } from '../../game/GameSession'
import { PauseClock } from '../../game/PauseClock'
import { gentleSweep, isValidSwipe } from '../../input/HandSwipe'
import type { MotionInputEvent } from '../../input/MotionProcessor'
import type { PlayerCount, PlayerId } from '../../input/PlayerZoneMapper'

export const POND = 8
export const MEDIAN = 4
export const HOP_MS = 260
const ROUND_MS = 60000
export const roadRows = [1, 2, 3, 5, 6, 7]
export type Direction = 'left' | 'up' | 'right'
type Duck = {
  id: PlayerId; col: number; row: number; farthest: number; hearts: number
  checkpoint: number; recoverUntil: number; lastSwipe: number
  hop: { col: number; row: number; start: number } | null
}

export function carAt(row: number, elapsed: number, pressure: number) {
  const direction = row % 2 ? 1 : -1
  const speed = (.95 + row % 3 * .24) * (1 + pressure * .65)
  const position = (elapsed / 1000 * speed + row * 1.79) % 7 - 1.5
  return { row, col: direction === 1 ? position : 4 - position, direction }
}

export function duckPosition(duck: Duck, elapsed: number) {
  const hop = duck.hop
  const progress = hop ? Math.min(1, (elapsed - hop.start) / HOP_MS) : 0
  return { col: duck.col + ((hop?.col ?? duck.col) - duck.col) * progress,
    row: duck.row + ((hop?.row ?? duck.row) - duck.row) * progress, progress }
}

export class CrossingModel {
  private session: GameSession
  private clock = new PauseClock()
  private ducks: Duck[] = []
  private go = 0
  private now = 0
  private elapsed = 0
  constructor(players: PlayerCount, readonly pressure = 0) {
    this.session = new GameSession({playerCount: players, roundDurationMs: ROUND_MS})
  }

  start(time: number) {
    const s = this.session.start(time)
    this.clock.reset(time)
    this.now = time
    this.go = time + s.countdownRemainingMs
    this.elapsed = 0
    this.ducks = s.scores.map(({playerId: id}) => ({id, col: 2, row: 0, farthest: 0, hearts: 3,
      checkpoint: 0, recoverUntil: 0, lastSwipe: -Infinity, hop: null}))
    return this.snapshot()
  }

  private tick() {
    const cars = roadRows.map(row => carAt(row, this.elapsed, this.pressure))
    for (const duck of this.ducks) {
      if (!duck.hearts || duck.row === POND) continue
      const pos = duckPosition(duck, this.elapsed)
      if (cars.some(car => Math.abs(pos.row - car.row) < .48 && Math.abs(pos.col - car.col) < .68)) {
        duck.hearts--
        duck.col = 2
        duck.row = duck.checkpoint
        duck.hop = null
        duck.recoverUntil = this.elapsed + 750
      } else if (duck.hop && pos.progress === 1) {
        duck.col = duck.hop.col
        duck.row = duck.hop.row
        duck.hop = null
        if (duck.row === MEDIAN) duck.checkpoint = MEDIAN
        if (duck.row > duck.farthest) {
          this.session.awardScore(duck.id, duck.row - duck.farthest)
          duck.farthest = duck.row
          if (duck.row === POND) this.session.awardScore(duck.id, duck.hearts)
        }
      }
    }
  }

  private advance(time: number) {
    if (!Number.isFinite(time) || this.clock.paused || this.session.getSnapshot().phase === 'results') return
    this.now = Math.max(this.now, this.clock.time(time))
    const target = Math.min(ROUND_MS, this.now - this.go)
    while (this.elapsed + 20 <= target) {
      this.elapsed += 20
      if (this.session.update(this.go + this.elapsed).phase !== 'playing') break
      this.tick()
      if (this.ducks.every(d => !d.hearts || d.row === POND)) {
        this.session.finish(this.go + this.elapsed)
        return
      }
    }
    // Avoid advancing the session past a simulation tick still to be processed.
    if (target <= 0) this.session.update(this.now)
  }

  move(id: PlayerId, direction: Direction, time: number) {
    this.advance(time)
    const duck = this.ducks[id - 1]
    if (this.session.getSnapshot().phase !== 'playing' || !duck || !duck.hearts || duck.row === POND ||
        duck.hop || this.elapsed < duck.recoverUntil) return
    const col = duck.col + (direction === 'right' ? 1 : direction === 'left' ? -1 : 0)
    if (col < 0 || col > 4) return
    duck.hop = {col, row: duck.row + Number(direction === 'up'), start: this.elapsed}
  }

  input(events: MotionInputEvent[], time: number) {
    for (const event of events) {
      const duck = this.ducks[event.playerId - 1]
      if (!duck || !event.swipe || !isValidSwipe(event, gentleSweep) || !this.clock.accepts(event.timestamp) ||
          this.clock.time(event.timestamp) < this.go || event.timestamp > time || time - event.timestamp > 250 ||
          event.timestamp <= duck.lastSwipe) continue
      duck.lastSwipe = event.timestamp
      const dx = event.x - event.swipe.fromX, dy = event.y - event.swipe.fromY
      if (Math.abs(dx) > Math.abs(dy)) this.move(duck.id, dx < 0 ? 'left' : 'right', time)
      else if (dy < 0) this.move(duck.id, 'up', time)
    }
  }

  update(time: number) { this.advance(time); return this.snapshot() }
  pause(time: number) {
    this.advance(time)
    if (['countdown','playing'].includes(this.session.getSnapshot().phase)) {
      this.clock.pause(time)
      this.session.pause(this.now)
    }
    return this.snapshot()
  }
  resume(time: number) {
    if (this.clock.paused) { this.clock.resume(time); this.session.resume(this.now) }
    return this.snapshot()
  }
  private snapshot() {
    return {...this.session.getSnapshot(this.now), elapsed: this.elapsed,
      cars: roadRows.map(row => carAt(row, this.elapsed, this.pressure)),
      ducks: this.ducks.map(duck => ({...duck, ...duckPosition(duck, this.elapsed), landedRow: duck.row}))}
  }
}
