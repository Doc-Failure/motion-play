import { COURSE_COUNT } from './course'

const key = (players:number) => 'motion-play:moon-gate-run:unlocked:'+players
export function unlockedCourse(players:number) {
  try {
    const saved = Number(localStorage.getItem(key(players)))
    if (Number.isInteger(saved) && saved>=1 && saved<=COURSE_COUNT) return saved
  } catch { /* Storage is optional. */ }
  return 1
}

export function unlockNext(players:number, level:number) {
  const unlocked = Math.max(unlockedCourse(players), Math.min(level+1, COURSE_COUNT))
  try { localStorage.setItem(key(players), String(unlocked)) } catch { /* Keep playing in memory. */ }
  return unlocked
}
