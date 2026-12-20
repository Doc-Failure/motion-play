import { InputFeedbackContext } from './InputFeedbackContext'
import { COURSE_COUNT, courseNames } from '../minigames/moon-gate-run/course'
import { unlockedCourse, unlockNext } from '../minigames/moon-gate-run/campaign'
import { Fragment, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { ChallengeContext, useChallenge } from './ChallengeContext'
import { challengePressure, scoreGoal, type ArcadeGame } from './arcade'
import type { PlayerScore } from './GameSession'

interface RoundProps {
  game: ArcadeGame
  players: number
  enabled: boolean
  children: ReactNode
}

export function ArcadeRound({ game, players, children, enabled }: RoundProps) {
  const campaign = enabled && game === 'moon-gate-run'
  const { readyGateActive } = useContext(InputFeedbackContext)
  const [unlocked, setUnlocked] = useState(() => campaign ? unlockedCourse(players) : 1)
  const [round, setRound] = useState({ level: unlocked, assist: 0, attempt: 0, continuing: false })
  const { level, assist } = round
  const [assistEnabled] = useState(() => new URLSearchParams(window.location.search).get('soloAssist') === '1')
  const solo = players === 1
  const team = !solo && (['jenga','floor-is-lava','shadow-snap','window-wipe','goalkeeper','pinata-party','monster-defense','car-wash','pizza-maker','tower-builder'].includes(game) || (game === 'net-rally' && players === 3))

  const onVictory = useCallback(()=>{
    const next = unlockNext(players,level)
    setUnlocked(previous=>Math.max(previous,next))
  },[players,level])
  if (!enabled) return <>{children}</>
  const pressure = challengePressure(level, solo ? assist : 0)
  function choose(level:number) {
    setRound(previous=>({...previous,level,attempt:previous.attempt+1,continuing:false}))
  }
  function nextLevel() {
    setRound(previous => ({ level: previous.level + 1, assist: Math.max(0, previous.assist - .05),
      attempt: previous.attempt + 1, continuing: true }))
  }
  function replaySolo(score: number) {
    const ratio = score / scoreGoal(game, level)
    const adjustment = ratio < .65 ? .05 : ratio >= 1 ? -.05 : 0
    setRound(previous => ({ ...previous, assist: Math.min(.15, Math.max(0, previous.assist + adjustment)),
      attempt: previous.attempt + 1, continuing: false }))
  }
  return <ChallengeContext.Provider value={{
    game, level, pressure, players, team, nextLevel, continuing: round.continuing,
    onVictory: campaign ? onVictory : undefined,
    replaySolo: solo && assistEnabled ? replaySolo : undefined,
  }}>
    {campaign && readyGateActive && <div className="gate-select" role="group" aria-label="Choose course">
      <button type="button" disabled={level===1} aria-label="Previous course" onClick={()=>choose(level-1)}>‹</button>
      <span>Level {level}/{COURSE_COUNT} · {courseNames[level-1]}</span>
      <button type="button" disabled={level>=unlocked} aria-label="Next unlocked course" onClick={()=>choose(level+1)}>›</button>
    </div>}
    <Fragment key={round.attempt}>{children}</Fragment>
  </ChallengeContext.Provider>
}

type Points = readonly { score: number }[]

function goalScore(scores: Points, team: boolean) {
  return team ? scores.reduce((sum,p)=>sum+p.score,0) : Math.max(...scores.map(p=>p.score))
}

export function ChallengeLabel({scores}: { scores?: Points }) {
  const challenge = useChallenge()
  if (!challenge || challenge.game === 'moon-gate-run') return null
  const { game, level, players, team } = challenge
  const goal = scoreGoal(game, level, players)
  const score = scores?.length ? goalScore(scores, team) : 0
  return <span className="arcade-goal" data-reached={score>=goal}>
    Level {level} · {team?'Team goal':'Aim for'} {goal}{game === 'kangaroo-race' ? 'm' : ' pts'}
    <progress aria-label={team?'Team progress':players===1?'Level progress':'Leading score'} max={goal} value={Math.max(0,score)}/>
  </span>
}

export function ChallengeResult({ scores, finalLevel, victory }: { scores: PlayerScore[]; finalLevel?: number; victory?:boolean }) {
  const challenge = useChallenge()
  const key = challenge && `motion-play:best:${challenge.game}:${scores.length}:${challenge.level}${challenge.team?':team':''}`
  const onVictory = challenge?.onVictory
  useEffect(()=>{
    if (victory) onVictory?.()
  },[victory,onVictory])
  // Results may keep rendering for animations. Write only when the final scores or level change.
  const values = scores.map(player => player.score).join(',')
  useEffect(() => {
    if (!key) return
    const current = values.split(',').map(Number)
    let records = current
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(key) ?? '[]')
      if (Array.isArray(saved)) {
        records = current.map((value, i) => Number.isFinite(saved[i]) ? Math.max(value, saved[i]) : value)
      }
      localStorage.setItem(key, JSON.stringify(records))
    } catch {
      // Results remain playable with storage unavailable.
    }
  }, [key, values])

  if (!challenge) return null
  const { game, level, nextLevel } = challenge
  const goal = scoreGoal(game, level, challenge.players)
  const score = goalScore(scores,challenge.team)
  const cleared = victory ?? (score >= goal)
  const unit = game==='kangaroo-race'?'m':goal-score===1?' point':' points'
  const campaign = game === 'moon-gate-run'

  return <div className="arcade-result" data-cleared={cleared}>
    <strong>Level {level} {cleared ? 'complete' : campaign ? '· Defeat Thunder Oni to advance' : `· goal ${goal}`}</strong>
    {challenge.team && <span>Team score {score}</span>}
    {!campaign && !cleared && score<goal && <span>{goal-score}{unit} to go</span>}
    {cleared && finalLevel === level && <span>All {finalLevel} levels complete!</span>}
    {cleared && finalLevel !== level && <button type="button" className="crayon-button" onClick={nextLevel}>Next level · {campaign ? courseNames[level] : `aim for ${scoreGoal(game, level + 1, challenge.players)}`}</button>}
  </div>
}
