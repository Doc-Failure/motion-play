import { FLOOR, RUNNER_X, type Foe } from './course'

// The sprite is square in pixels. All positions are fractions of one player's lane.
export function runnerBody(aspect: number, elevation: number) {
  const height = Math.min(.17, .32 * aspect)
  const width = height / aspect
  const feet = FLOOR - elevation
  return { width, height, feet, handX: RUNNER_X + .37 * width, handY: feet - .46 * height }
}

export function touchesRunner(foe: Foe, aspect: number, elevation: number) {
  const body = runnerBody(aspect, elevation)
  const runnerY = body.feet - body.height * .48
  return Math.abs(foe.x - RUNNER_X) <= body.width * .31 + foe.rx * .66 &&
    Math.abs(foe.y - runnerY) <= body.height * .41 + foe.ry * .77
}

export const FLIGHT_MS = 208
export interface Throw {
  start: number
  handX: number
  handY: number
  target: Foe
}
