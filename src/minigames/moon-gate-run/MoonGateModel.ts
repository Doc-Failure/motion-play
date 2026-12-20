import { scoreGoal } from '../../game/arcade'
import { GameSession } from '../../game/GameSession'
import { PauseClock } from '../../game/PauseClock'
import type { MotionInputEvent } from '../../input/MotionProcessor'
import type { PlayerCount, PlayerId } from '../../input/PlayerZoneMapper'
import { courseFor, foeAt, type Course, type Foe } from './course'

import { FLIGHT_MS, runnerBody, touchesRunner, type Throw } from './contact'

export const FINALE_MS = 1300
export interface Runner {
  id: PlayerId
  life: number
  height: number
  speedY: number
  grounded: boolean
  obstacle: number
  landedOn: number
  lantern: boolean
  rested: boolean
  cleared: number
  defeated: number
  enemy: number
  hp: number
  contact: number
  hitAt: number
  hurtAt: number
  jumpAt: number
  landAt: number
  rewardAt: number
  bumpAt: number
  swingAt: number
  shot: Throw | null
  airSwing: boolean
  fallen: { foe: Foe; at: number } | null
  won: boolean
}
interface Torso { y: number; armed: boolean; time: number }

export class MoonGateModel {
  private session: GameSession
  private clock = new PauseClock()
  private now = 0
  private begins = 0
  private elapsed = 0
  private runners: Runner[] = []
  private torso = new Map<PlayerId, Torso>()
  private lastEvent = new Map<string, number>()
  readonly course: Course

  constructor(players: PlayerCount, private aspect: number, private level = 1) {
    this.course = courseFor(level)
    this.level = this.course.level
    this.session = new GameSession({ playerCount: players, roundDurationMs: this.course.duration + FINALE_MS + FLIGHT_MS + 32 })
  }
  setAspect(aspect: number) { if (aspect > 0) this.aspect = aspect }
  get distance() { return Math.min(this.course.distance, this.elapsed * this.course.pace) }
  private foe(elapsed = this.elapsed) {
    return foeAt(this.course, Math.min(this.course.distance, elapsed * this.course.pace), elapsed, this.aspect, this.level)
  }
  start(time: number) {
    const s = this.session.start(time)
    this.clock.reset(time)
    this.now = time
    this.begins = time + 3000
    this.elapsed = 0
    this.torso.clear()
    this.lastEvent.clear()
    this.runners = s.scores.map(p => ({ id: p.playerId, life: 6, lantern:false, rested:false, height: 0, speedY: 0, grounded: true,
      obstacle: -1, landedOn: -1, cleared: 0, defeated: 0, enemy: -1, hp: 0, contact: -1, hitAt: -1000, hurtAt: -2000, jumpAt: -2000, landAt: -2000, rewardAt: -2000, bumpAt: -2000,
      swingAt: -2000, airSwing: false, shot: null, fallen: null, won: false }))
    return this.snapshot()
  }
  update(time: number) {
    if (this.clock.paused || !Number.isFinite(time) || this.session.getSnapshot().phase === 'results') return this.snapshot()
    this.now = Math.max(this.now, this.clock.time(time))
    const target = Math.min(this.course.duration + FINALE_MS + FLIGHT_MS + 16, this.now - this.begins)
    while (this.elapsed + 16 <= target) {
      this.elapsed += 16
      this.session.update(this.begins + this.elapsed)
      const foe = this.foe()
      for (const r of this.runners) {
        this.advanceThrow(r, foe)
        if (!r.life || r.won || this.elapsed >= this.course.duration) continue
        this.stepRunner(r)
        if (!foe || !r.life || r.shot && r.shot.target.index !== foe.index) continue
        if (r.enemy !== foe.index) {
          r.enemy = foe.index
          r.hp = foe.maxHp
          r.hitAt = -1000
          r.contact = -1
        }
        if (r.hp && foe.threatens && r.contact !== foe.charge && touchesRunner(foe, this.aspect, r.height)) {
          this.damage(r)
          r.contact = foe.charge
        }
      }
      const finished = this.runners.every(r => r.won || !r.life)
      if (finished || this.elapsed >= this.course.duration && this.runners.every(r => !r.shot)) {
        const lastFinish = Math.max(...this.runners.map(r => r.won ? r.fallen!.at : !r.life ? r.hurtAt : -FINALE_MS))
        if (this.elapsed >= lastFinish + FINALE_MS) {
          this.session.finish(this.begins + this.elapsed)
          break
        }
      }
    }
    this.session.update(this.now)
    return this.snapshot()
  }
  private stepRunner(r: Runner) {
    const {platforms, shrine, lantern} = this.course
    if (!r.rested && this.distance >= shrine) {
      r.rested = true
      r.life = Math.min(6,r.life+3)
    }
    if (!r.lantern && Math.abs(this.distance-lantern)<.055 && r.height>=.24) {
      r.lantern = true
      this.session.awardScore(r.id,15)
    }
    const index = platforms.findIndex(p => this.distance >= p.start && this.distance <= p.start + p.width)
    const platform = platforms[index]
    let floor = 0
    if (platform && r.height >= platform.height - .001) floor = platform.height
    const water = platform?.art === 'water'
    if (water && r.obstacle !== index && r.height + r.speedY*.016 <= 0) {
      // A missed bank costs one heart. Bounce the scout back out while the lane scrolls on.
      r.obstacle = index
      this.damage(r)
      r.bumpAt = this.elapsed
      r.speedY = .72
    }
    if (platform && !water && r.obstacle !== index) {
      r.obstacle = index
      if (!floor) {
        this.damage(r)
        r.bumpAt = this.elapsed
        // Scramble onto the deck after a bump, without earning a clean landing.
        r.landedOn = index
        floor = platform.height
        r.height = floor
        r.speedY = .18
      }
    }
    r.speedY -= .016 * 2.5
    const next = r.height + r.speedY * .016
    if (!r.grounded && next <= floor) r.landAt = this.elapsed
    r.grounded = next <= floor
    if (r.grounded && floor > 0 && r.landedOn !== index) {
      r.landedOn = index
      r.rewardAt = this.elapsed
      r.cleared++
      this.session.awardScore(r.id, 5)
    }
    r.height = Math.max(next, floor)
    if (r.grounded) r.speedY = 0
  }
  private advanceThrow(r: Runner, current: Foe | null) {
    const shot = r.shot
    if (!shot) return
    const target = current?.index === shot.target.index ? current : shot.target
    if (this.elapsed - shot.start < FLIGHT_MS) {
      if (target !== shot.target) r.shot = { ...shot, target }
      return
    }
    r.shot = null
    r.hitAt = this.elapsed
    r.hp--
    if (r.hp === 0) {
      this.session.awardScore(r.id, target.boss ? scoreGoal('moon-gate-run', this.level) : 10)
      if (!target.boss) r.defeated++
      r.fallen = { foe: target, at: this.elapsed }
      r.won = target.boss
    }
  }
  private damage(r: Runner) {
    // A landing and an enemy contact in the same stumble cost just one heart.
    if (this.elapsed-r.hurtAt < 750) return
    r.life--
    r.hurtAt = this.elapsed
    if (!r.life) r.shot = null
  }
  private leap(r: Runner) {
    if (r.grounded) { r.speedY = 1.14; r.grounded = false; r.jumpAt = this.elapsed }
  }
  input(event: MotionInputEvent) {
    const { timestamp, playerId, kind, x, y, confidence } = event
    const key = playerId + kind
    if (!this.clock.accepts(timestamp) || ![timestamp,x,y,confidence].every(Number.isFinite) ||
      this.clock.time(timestamp) < this.now - 160 || timestamp < (this.lastEvent.get(key) ?? -Infinity) ||
      (kind === 'BODY_MOVE' && timestamp === this.lastEvent.get(key)) ||
      x < 0 || x > 1 || y < 0 || y > 1) return this.snapshot()
    this.update(timestamp)
    const r = this.runners.find(p => p.id === playerId)
    if (!r || !r.life || r.won || this.elapsed >= this.course.duration || this.session.getSnapshot().phase !== 'playing') return this.snapshot()
    this.lastEvent.set(key, timestamp)
    if (confidence < (kind === 'MOTION_HIT' ? .5 : .6) || confidence > 1) {
      if (kind === 'BODY_MOVE') this.torso.delete(playerId)
      return this.snapshot()
    }
    if (kind === 'BODY_MOVE') {
      const old = this.torso.get(playerId)
      const threshold = Math.min(.07, Math.max(.025, event.activity ?? .05))
      if (!old || timestamp-old.time > 350) this.torso.set(playerId, { y, armed: true, time: timestamp })
      else {
        old.time = timestamp
        if (old.armed && old.y - y >= threshold) { this.leap(r); old.armed = false; old.y = y }
        else if (!old.armed && y - old.y >= threshold) { old.armed = true; old.y = y }
        else old.y = old.armed ? Math.max(old.y, y) : Math.min(old.y, y)
      }
    } else if (kind === 'MOTION_HIT') {
      const captured = Math.min(this.elapsed, this.clock.time(timestamp) - this.begins)
      const foe = this.foe(captured)
      const validHit = foe && foe.index === r.enemy && r.hp > 0 &&
        ((x-foe.x)/foe.rx)**2 + ((y-foe.y)/foe.ry)**2 <= 1
      if (validHit && !r.shot && captured >= r.hitAt + 230 - FLIGHT_MS) {
        const {handX, handY} = runnerBody(this.aspect, r.height)
        r.shot = { start: this.elapsed, handX, handY, target: foe }
        r.swingAt = this.elapsed
        r.airSwing = !r.grounded
      } else if (!r.shot && captured - r.swingAt >= 230) {
        r.swingAt = captured
        r.airSwing = !r.grounded
      }
    }
    return this.snapshot()
  }
  // Camera-free controls target the current enemy through the same hit checks.
  swat(id: PlayerId, time: number) {
    const s = this.update(time)
    if (!s.foe) return s
    return this.input({kind:'MOTION_HIT',playerId:id,x:s.foe.x,y:s.foe.y,confidence:1,timestamp:time})
  }
  jump(id: PlayerId, time: number) {
    this.update(time)
    const r = this.runners.find(p => p.id === id)
    if (r && r.life && !r.won && this.elapsed < this.course.duration && this.session.getSnapshot().phase === 'playing') this.leap(r)
    return this.snapshot()
  }
  pause(time: number) {
    const s = this.update(time)
    if (s.phase === 'playing' || s.phase === 'countdown') {
      this.session.pause(this.now); this.clock.pause(time); this.torso.clear()
    }
    return this.snapshot()
  }
  resume(time: number) {
    if (this.clock.paused) { this.clock.resume(time); this.session.resume(this.now) }
    return this.snapshot()
  }
  private snapshot() {
    const state = this.session.getSnapshot(this.now)
    return { ...state, roundRemainingMs: Math.max(0, state.roundRemainingMs-FINALE_MS-FLIGHT_MS-32),
      gateAge: this.elapsed-this.course.gateTime, elapsed: this.elapsed, distance: this.distance,
      foe: this.foe(), runners: this.runners.map(r => ({ ...r })) }
  }
}
