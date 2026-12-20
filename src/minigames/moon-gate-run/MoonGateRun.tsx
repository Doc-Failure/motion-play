import { useContext, useEffect, useState } from 'react'
import { GameFeedback } from '../../game/GameFeedback'
import { InputFeedbackContext } from '../../game/InputFeedbackContext'
import { RoundHud } from '../../game/RoundHud'
import { ChallengeResult } from '../../game/ArcadeRound'
import { useChallenge } from '../../game/ChallengeContext'
import { useRoundRecovery, type RoundRecoveryProps } from '../../game/useRoundRecovery'
import type { PlayerCount } from '../../input/PlayerZoneMapper'
import type { MotionInputEvent } from '../../input/MotionProcessor'
import { Landscape, TrailRunner, Enemy, Shuriken } from './RunArtwork'
import { Sprite } from './Sprites'
import { preloadSprites } from './animation'
import { MoonGateModel } from './MoonGateModel'
import { COURSE_COUNT, FLOOR, RUNNER_X } from './course'
import './run.css'

const scenery = '/assets/minigames/moon-gate-run/'
const pct = (value: number) => value * 100 + '%'
type Props = RoundRecoveryProps & { playerCount: PlayerCount; inputEvents: MotionInputEvent[]; onExit(): void }

export function MoonGateRun({ playerCount, inputEvents, onExit, ...recoveryProps }: Props) {
  const { aspectRatio = 1 } = useContext(InputFeedbackContext)
  const level = useChallenge()?.level ?? 1
  const [{ model, initial }] = useState(() => {
    const model = new MoonGateModel(playerCount, aspectRatio, level)
    return { model, initial: model.start(performance.now()) }
  })
  const [s, set] = useState(initial)
  const recovery = useRoundRecovery({ model, snapshot: s, setSnapshot: set, title: 'Moon Gate Run', onExit, ...recoveryProps })
  useEffect(preloadSprites, [])
  useEffect(() => { model.setAspect(aspectRatio) }, [aspectRatio, model])
  useEffect(() => {
    if (s.phase !== 'playing' && s.phase !== 'countdown') return
    let frame = requestAnimationFrame(tick)
    function tick(time: number) { set(model.update(time)); frame = requestAnimationFrame(tick) }
    return () => cancelAnimationFrame(frame)
  }, [model, s.phase])
  useEffect(() => {
    for (const e of inputEvents) set(model.input(e))
  }, [model, inputEvents])

  const foe = s.foe
  const reduced = document.documentElement.classList.contains('reduce-motion') || window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const firstWin = Math.min(...s.runners.filter(r=>r.won).map(r=>r.fallen!.at))
  const playing = s.phase === 'playing'
  const {course} = model
  const won = s.runners.some(r=>r.won)
  useEffect(()=>{
    if (!playing || playerCount!==1) return
    const action = (event:KeyboardEvent)=>{
      if (event.repeat || event.altKey || event.ctrlKey || event.metaKey) return
      if (event.key==='ArrowUp') {
        event.preventDefault()
        set(model.jump(1,performance.now()))
      }
      if (event.key.toLowerCase()==='x') set(model.swat(1,performance.now()))
    }
    window.addEventListener('keydown',action)
    return ()=>window.removeEventListener('keydown',action)
  }, [model,playing,playerCount])
  const stage = course.stageAt(s.distance)
  const location = course.stages[stage].name
  const ahead = course.platforms.find(p=>p.start>s.distance)
  const jumpIn = ahead ? (ahead.start-s.distance)/course.pace : Infinity
  const slamIn = foe?.boss ? (.71-foe.progress)*foe.encounterMs : Infinity
  const dodge = slamIn>0 && slamIn<620
  const jumpSoon = jumpIn < 430 || dodge
  const shrineX = RUNNER_X + course.shrine - s.distance
  const lanternX = RUNNER_X + course.lantern - s.distance
  return <section className="gate-run" aria-label="Moon Gate Run" data-phase={s.phase} data-course={level}>
    <GameFeedback snapshot={s} theme="dojo" showScoreBursts={false}/>
    <RoundHud title="Moon Gate Run" snapshot={s} clockFormat="minutes" onExit={onExit} exitRef={recovery.exitButtonRef}>
      {s.runners.map((r,i) => <div key={r.id}><dt>P{r.id}</dt><dd>{s.scores[i].score}</dd>
        <span aria-label={`Player ${r.id} health ${r.life} of 6`}>♥ {r.life}</span></div>)}
    </RoundHud>
    <Landscape course={course} players={playerCount} distance={s.distance} time={s.elapsed} openAge={s.elapsed-firstWin} reduced={reduced}/>
    <div className="gate-boards">{s.runners.map(r => {
      const target = r.shot?.target ?? foe
      const active = r.life > 0 && !r.won
      const fallen = r.fallen
      const age = fallen ? s.elapsed-fallen.at : Infinity
      return <div key={r.id}><div className="gate-lane" role="group" aria-label={`Player ${r.id} Moon Gate Run play area`}>
        {course.platforms.map((p,i) => {
          const x = RUNNER_X + p.start - s.distance
          if(x>=1 || x+p.width<=0)return null
          // Extend the transparent foot of each atlas cell beneath the soil.
          // Keep the walkable top at the same model height as before.
          const style={left:pct(x),width:pct(p.width),height:pct(p.height),bottom:pct(1-FLOOR)}
          if(p.art==='water')return <img key={p.start} className="gate-platform" alt="Stream to jump" src={scenery+'stream.svg'}
            style={{left:pct(x),width:pct(p.width),top:pct(FLOOR-.012),height:pct(1-FLOOR+.012)}}/>
          if(p.art==='crate' || p.art==='stone')return <img key={p.start} className="gate-platform" alt={p.art==='stone'?'Stepping stone':'crate'} src={scenery+(p.art==='stone'?'stone.svg':'crate.webp')} style={{...style,bottom:pct(1-FLOOR-p.height*.04),transform:'scale(1.035,1.06)'}}/>
          const edge=p.start+p.width
          const loaded=r.landedOn===i && s.distance<=edge && r.grounded && r.height>=p.height-.001
          const released=r.landedOn===i && (s.distance>edge ? s.distance-edge<.055 : s.elapsed-r.jumpAt<240)
          const frame=loaded ? (s.elapsed-r.landAt<120 ? 1 : 2) : released ? 3 : 0
          // The deck bends towards its centre. Plant the painted beam under the runner's feet.
          const span=Math.max(0,Math.sin(Math.PI*Math.min(1,Math.max(0,(s.distance-p.start)/p.width))))
          const sag=reduced ? 0 : [0,7,15,3][frame]*span**2
          return <Sprite key={p.start} sheet="bridge" frame={reduced ? 0 : frame} className="gate-platform"
            style={{...style,bottom:pct(1-FLOOR-p.height*.05),transform:`scale(1.02,${1.05*76/(73-sag)})`}}/>
        })}
        {shrineX>-.12 && shrineX<1.12 && <span className="gate-shrine" aria-label="Recovery shrine" style={{left:pct(shrineX)}}>♥ +3</span>}
        {!r.lantern && lanternX>-.06 && lanternX<1.06 && <img src={scenery+'lantern.svg'} alt="Bonus lantern" className="gate-lantern" style={{left:pct(lanternX)}}/>}
        {playing && active && jumpIn<1050 && r.grounded && <span className="gate-cue" data-now={jumpSoon}
          style={{bottom:pct(1-FLOOR+r.height+.2)}}>{jumpSoon?'↑ Jump!':'Get ready'}</span>}
        {playing && active && foe?.boss && <div className="gate-boss">
          <span>{dodge?'↑ Dodge!':'Thunder Oni'} · {r.hp}/{foe.maxHp}</span>
          <progress aria-label={`Player ${r.id} boss health`} value={r.hp} max={foe.maxHp}/>
        </div>}
        <TrailRunner course={course} r={r} time={s.elapsed} gateAge={s.gateAge} distance={s.distance} reduced={reduced}/>
        {target && active && r.enemy===target.index && r.hp>0 && <Enemy foe={target} r={r} time={s.elapsed} reduced={reduced}
          defeatAge={null} enabled={playing} onSwat={() => set(model.input({kind:'MOTION_HIT',playerId:r.id,x:target.x,y:target.y,confidence:1,timestamp:performance.now()}))}/>}
        {fallen && age<(fallen.foe.boss?1300:640) && <Enemy foe={fallen.foe} r={r} time={s.elapsed} reduced={reduced}
          defeatAge={age} enabled={false} onSwat={()=>{}}/>}
        {r.shot && <Shuriken shot={r.shot} time={s.elapsed} reduced={reduced}/>}
      </div></div>
    })}</div>
    {playing && <div className="gate-controls">{s.runners.map(r => {
      const active=r.life>0 && !r.won
      return <div key={r.id} role="group" aria-label={`Player ${r.id} controls`}>
        <button type="button" className="gate-jump" data-now={jumpSoon && r.grounded}
          disabled={!active} aria-label={`Jump Player ${r.id}`} onClick={()=>set(model.jump(r.id,performance.now()))}>
          {r.won?'Cleared':!r.life?'Out':`↑ Jump${jumpSoon?'!':''}`}
        </button>
        {active && <button className="gate-swat" type="button" aria-label={`Swat Player ${r.id} target`}
          disabled={!foe || r.hp<=0 || r.shot!==null} onClick={()=>set(model.swat(r.id,performance.now()))}>
          {playerCount===1?'X · ':''}Swat
        </button>}
      </div>
    })}</div>}
    {playing && <aside className="gate-route" aria-label="Route progress">
      <span>Level {level}/{COURSE_COUNT} · {course.name}</span>
      <strong>{foe?.boss?'Thunder Oni':`${stage+1}/${course.stages.length} · ${location}`}</strong>
      <div className="gate-track">
        <progress aria-label="Distance to Moon Gate" max={course.distance} value={s.distance}/>
        <i style={{left:pct(course.shrine/course.distance)}} aria-label="Healing shrine">♥</i>
        <img alt="Lantern" style={{left:pct(course.lantern/course.distance)}} src={scenery+'lantern.svg'}/>
      </div>
    </aside>}
    {playing && <div className="gate-pause">{recovery.pauseButton}</div>}
    {s.phase === 'countdown' && <div className="game-curtain"><strong>{Math.ceil(s.countdownRemainingMs/1000)}</strong></div>}
    {recovery.pauseDialog}
    {s.phase === 'results' && <div className="battle-results" role="dialog" aria-label="Moon Gate Run results">
      <h2 ref={recovery.resultsHeading} tabIndex={-1}>{won?'Moon Gate cleared!':'Trail’s end'}</h2>
      <div className="gate-stats">{s.runners.map((r,i) => <p key={r.id}>
        <strong>P{r.id} · {s.scores[i].score} points</strong>
        <span>{r.won?'Thunder Oni defeated':course.stages[course.stageAt(r.life?s.distance:r.hurtAt*course.pace)].name}</span>
        <span>{r.defeated} foes · {r.cleared} landings{r.lantern?' · Bonus lantern':''}</span>
      </p>)}</div>
      <ChallengeResult scores={s.scores} finalLevel={COURSE_COUNT} victory={won}/>
      <div className="result-actions"><button className="crayon-button" onClick={() => set(model.start(performance.now()))}>Play again</button>
        <button className="crayon-button" onClick={onExit}>Back to games</button></div>
    </div>}
  </section>
}
