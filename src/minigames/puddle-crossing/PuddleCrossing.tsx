import { memo, useEffect, useState } from 'react'
import { ChallengeResult } from '../../game/ArcadeRound'
import { useChallenge } from '../../game/ChallengeContext'
import { GameFeedback } from '../../game/GameFeedback'
import { RoundHud } from '../../game/RoundHud'
import { useRoundRecovery, type RoundRecoveryProps } from '../../game/useRoundRecovery'
import type { MotionInputEvent } from '../../input/MotionProcessor'
import type { PlayerCount } from '../../input/PlayerZoneMapper'
import { CrossingModel, MEDIAN, POND, roadRows, type Direction } from './CrossingModel'
import './crossing.css'

const assets = '/assets/minigames/puddle-crossing/'
const x = (col: number) => 32 + col * 64
const y = (row: number) => 369 - row * 42
const keys: Record<string, Direction> = { ArrowLeft: 'left', ArrowUp: 'up', ' ': 'up', ArrowRight: 'right' }
const controls = [['left','←'],['up','↑'],['right','→']] as const

const Course = memo(function Course() {
  return <g strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 9 Q153 1 316 10 L317 386 Q157 398 3 388Z" fill="#c1df9b" fillOpacity=".87" stroke="#424c3f" strokeWidth="3"/>
    {roadRows.map(row => <g key={row} transform={`translate(0 ${y(row)})`}>
      <path d="M5 -20 Q151 -22 315 -20 L315 20 Q140 18 5 20Z" fill={row%2?'#555a69':'#646979'} fillOpacity=".93"/>
      <path d="M23 -14l11 1m32 3 6 -1m41 21 9 -1m38 -22 18 2m25 15 9 -1m55 -18 15 1m12 18 5 -1" stroke="#dcddd8" opacity=".26" fill="none" strokeWidth="1.5"/>
      <path d="M9 19 Q153 17 313 20" fill="none" stroke="#f6de95" strokeWidth="2" strokeDasharray="15 11"/>
      <path d={row%2?'M8 -10l6 4-6 4':'M311 -10l-6 4 6 4'} fill="none" stroke="#ede2bb" strokeWidth="2"/>
    </g>)}
    <path d="M15 33 Q24 4 77 17 Q109 26 145 13 Q218 -1 265 13 Q315 17 306 39 Q286 54 214 47 Q137 40 77 50 Q26 57 15 33Z" fill="#73c9c4" stroke="#428e91" strokeWidth="2.5"/>
    <path d="M28 34q12 4 25 0m191-7q13 4 23 0m-158 9q13 4 25 0" fill="none" stroke="#e5f5d6" strokeWidth="3"/>
    {[0,MEDIAN].map(row=><g key={row} transform={`translate(0 ${y(row)})`}>
      {[15,61,125,236,288].map((n,i)=><path key={n} d={`M${n} ${i%2?13:-7}l-4 -5m4 5 2 -8m-2 8 5 -4`} stroke="#668646" strokeWidth="2" fill="none"/>)}
      <text x="12" y="5" fill="#294533" fontSize="10" fontWeight="bold">{row?'MEDIAN':'START'}</text>
    </g>)}
    <text x="160" y="32" fill="#174e56" fontSize="12" textAnchor="middle" fontWeight="bold">POND</text>
  </g>
})

type Props = RoundRecoveryProps & {playerCount: PlayerCount; inputEvents: MotionInputEvent[]; onExit(): void}
export function PuddleCrossing({playerCount, inputEvents, onExit, ...recoveryProps}: Props) {
  const challenge = useChallenge()
  const [model] = useState(() => new CrossingModel(playerCount, challenge?.pressure ?? 0))
  const [s, set] = useState(() => model.start(performance.now()))
  const recovery = useRoundRecovery({model, snapshot:s, setSnapshot:set, title:'Puddle Crossing', onExit, ...recoveryProps})
  useEffect(() => {
    if (s.phase !== 'playing' && s.phase !== 'countdown') return
    let frame = requestAnimationFrame(tick)
    function tick(time: number) { set(model.update(time)); frame = requestAnimationFrame(tick) }
    return () => cancelAnimationFrame(frame)
  }, [model, s.phase])
  useEffect(() => { model.input(inputEvents, performance.now()) }, [model, inputEvents])
  const reduced = document.documentElement.classList.contains('reduce-motion') || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  return <section className="crossing-game" aria-label="Puddle Crossing" data-phase={s.phase} data-elapsed={s.elapsed}>
    <RoundHud title="Puddle Crossing" snapshot={s} onExit={onExit} exitRef={recovery.exitButtonRef}>
      {s.ducks.map(d=><div key={d.id}><dt>P{d.id}</dt><dd>{s.scores[d.id-1].score}</dd><span aria-label={`${d.hearts} hearts`}>♥{d.hearts}</span></div>)}
    </RoundHud>
    <GameFeedback snapshot={s} showScoreBursts={false}/>
    <div className="crossing-boards">{s.ducks.map(d=>{
      const home = d.landedRow === POND
      const active = s.phase === 'playing' && d.hearts > 0 && !home
      const hopping = Boolean(d.hop) && !reduced
      const cue = home ? 'Made it!' : !d.hearts ? 'Out of hearts' : s.elapsed < d.recoverUntil ? 'Bump!' : ''
      return <section key={d.id}><div role="group" aria-label={`Player ${d.id} Puddle Crossing play area`}
        aria-description="Swipe up or sideways. Use arrow keys or the hop buttons." tabIndex={0}
        data-row={d.landedRow} data-column={d.col} data-hearts={d.hearts}
        onKeyDown={e=>{const direction=keys[e.key]; if(direction && e.target===e.currentTarget){e.preventDefault(); if(!e.repeat)model.move(d.id,direction,performance.now())}}}>
        <svg className="crossing-course" viewBox="0 0 320 398" role="img" aria-label={`Player ${d.id}, row ${d.landedRow} of 8`}>
          <Course/>
          <defs><clipPath id={`crossing-road-${d.id}`}><rect x="4" y="12" width="312" height="370"/></clipPath></defs>
          <g clipPath={`url(#crossing-road-${d.id})`}>{s.cars.map(car=><g key={car.row} transform={`translate(${x(car.col)} ${y(car.row)}) scale(${car.direction} 1)`}>
            <image href={assets+(car.row%2?'van':'taxi')+'.webp'} x="-28" y="-19" width="56" height="38" preserveAspectRatio="none"/>
          </g>)}</g>
          <g transform={`translate(${x(d.col)} ${y(d.row)})`} opacity={d.hearts?1:.5}>
            <ellipse cy="8" rx="13" ry="5" fill="#26353d55"/>
            <image href={assets+(hopping?'hop':'duck')+'.webp'} x="-15" y={-21-(hopping?8*Math.sin(Math.PI*d.progress):0)} width="30" height="34"/>
            {playerCount>1&&<text x="16" y="9" stroke="#fff9df" strokeWidth="3" paintOrder="stroke" fontSize="13" fontWeight="bold">P{d.id}</text>}
          </g>
        </svg>
        <div className="crossing-controls">
          {controls.map(([direction,label])=><button type="button" key={direction} disabled={!active}
            aria-label={`Player ${d.id} hop ${direction}`} onClick={()=>model.move(d.id,direction,performance.now())}>{label}</button>)}
        </div>
        <strong className="crossing-cue" role="status">{cue}</strong>
      </div></section>
    })}</div>
    {s.phase==='countdown'&&<div className="game-curtain"><strong>{Math.ceil(s.countdownRemainingMs/1000)}</strong></div>}
    {recovery.pauseDialog}
    {s.phase==='results'&&<div className="battle-results" role="dialog" aria-label="Puddle Crossing results">
      <h2 tabIndex={-1} ref={recovery.resultsHeading}>{s.ducks.every(d=>d.landedRow===POND)?'Home at the pond!':'Crossing results'}</h2>
      {s.ducks.map(d=><p key={d.id}>P{d.id} · {d.farthest}/8 rows · {d.landedRow===POND?'At the pond':d.hearts?'Time’s up':'Out of hearts'} · {s.scores[d.id-1].score} pts</p>)}
      <ChallengeResult scores={s.scores}/>
      <div className="result-actions"><button className="crayon-button" onClick={()=>set(model.start(performance.now()))}>Play again</button>
        <button className="crayon-button" onClick={onExit}>Back to games</button></div>
    </div>}
  </section>
}
