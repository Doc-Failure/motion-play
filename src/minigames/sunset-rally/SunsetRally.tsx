import {useContext, useEffect, useLayoutEffect, useRef, useState} from 'react'
import {ChallengeResult} from '../../game/ArcadeRound'
import {useChallenge} from '../../game/ChallengeContext'
import {GameFeedback} from '../../game/GameFeedback'
import {InputFeedbackContext} from '../../game/InputFeedbackContext'
import {RoundHud} from '../../game/RoundHud'
import {useRoundRecovery, type RoundRecoveryProps} from '../../game/useRoundRecovery'
import type {MotionInputEvent} from '../../input/MotionProcessor'
import type {PlayerCount, PlayerId} from '../../input/PlayerZoneMapper'
import {paint} from './paint'
import {RallyModel,routes} from './RallyModel'
import './rally.css'

const keyPairs=[['arrowleft','arrowright'],['a','d'],['j','l'],['4','6']]
const directions=['left','center','right']
type Props=RoundRecoveryProps & {playerCount:PlayerCount;inputEvents:MotionInputEvent[];onExit():void}

export function SunsetRally({playerCount,inputEvents,onExit,...props}:Props){
  const level=useChallenge()?.level??1
  const {manualMode}=useContext(InputFeedbackContext)
  const [model]=useState(()=>new RallyModel(playerCount,level))
  const [s,set]=useState(()=>model.start(performance.now()))
  const recovery=useRoundRecovery({model,snapshot:s,setSnapshot:set,title:'Sunset Rally',onExit,...props})
  const canvases=useRef<(HTMLCanvasElement|null)[]>([])
  useEffect(()=>{
    if(s.phase!=='playing'&&s.phase!=='countdown')return
    let frame=requestAnimationFrame(tick)
    function tick(time:number){set(model.update(time));frame=requestAnimationFrame(tick)}
    return ()=>cancelAnimationFrame(frame)
  },[s.phase,model])
  useEffect(()=>model.input(inputEvents,performance.now()),[model,inputEvents])
  useEffect(()=>{
    if(s.phase!=='playing')return
    const drive=(event:KeyboardEvent)=>{
      if(event.metaKey||event.ctrlKey||event.altKey)return
      const key=event.key.toLowerCase()
      const i=keyPairs.findIndex(keys=>keys.includes(key))
      if(i<0||i>=playerCount)return
      event.preventDefault()
      if(!event.repeat)model.steer((i+1) as PlayerId,keyPairs[i][0]===key?-1:1,performance.now(),true)
    }
    window.addEventListener('keydown',drive)
    return ()=>window.removeEventListener('keydown',drive)
  },[model,s.phase,playerCount])
  useLayoutEffect(()=>{
    const reduced=document.documentElement.classList.contains('reduce-motion')||!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    s.drivers.forEach((d,i)=>{
      const canvas=canvases.current[i]
      if(canvas)paint(canvas,d,model.course,level,s.elapsed,!manualMode,reduced)
    })
  },[s,level,manualMode,model])
  const winners=s.phase==='results' ? s.scores.filter(p=>p.score===Math.max(...s.scores.map(v=>v.score))) : []
  return <section className="rally-game" aria-label="Sunset Rally" data-phase={s.phase} data-elapsed={s.elapsed}>
    <RoundHud title="Sunset Rally" snapshot={s} onExit={onExit} exitRef={recovery.exitButtonRef}>
      {s.drivers.map((d,i)=><div key={d.id}><dt>P{d.id}</dt><dd>{s.scores[i].score}</dd>
        <span aria-label={d.streak%3+' of 3 toward bonus'}>{'★'.repeat(d.streak%3)}{'☆'.repeat(3-d.streak%3)}</span></div>)}
    </RoundHud>
    <GameFeedback snapshot={s} showScoreBursts={false}/>
    <div className="rally-boards">{s.drivers.map((d,i)=><section key={d.id}>
      <div role="group" aria-label={'Player '+d.id+' Sunset Rally play area'} data-lane={d.target} data-stars={d.stars} data-bumps={d.bumps}>
        <canvas aria-label={routes[level-1]+' · '+directions[d.target+1]+' lane'} ref={el=>{canvases.current[i]=el}}/>
        <div className="rally-steer">{directions.map((direction,j)=>
          <button key={direction} type="button" aria-label={'Player '+d.id+' steer '+direction}
            aria-pressed={d.target===j-1} disabled={s.phase!=='playing'}
            onClick={()=>model.steer(d.id,j-1,performance.now())}>{['←','↑','→'][j]}</button>)}</div>
      </div>
    </section>)}</div>
    {s.phase==='countdown'&&<div className="game-curtain"><strong>{Math.ceil(s.countdownRemainingMs/1000)}</strong><span>{routes[level-1]}</span></div>}
    {recovery.pauseDialog}
    {s.phase==='results'&&<div className="battle-results" role="dialog" aria-label="Sunset Rally results">
      <h2 tabIndex={-1} ref={recovery.resultsHeading}>{routes[level-1]} finish!</h2>
      {playerCount>1&&<strong>{winners.length===1?'Player '+winners[0].playerId+' wins!':'Tie · '+winners.map(w=>'P'+w.playerId).join(' & ')}</strong>}
      {s.drivers.map((d,i)=><p key={d.id}>P{d.id} · {d.stars} stars · {d.bumps} bumps · {s.scores[i].score} pts</p>)}
      <ChallengeResult scores={s.scores} finalLevel={routes.length}/>
      <div className="result-actions"><button className="crayon-button" onClick={()=>set(model.start(performance.now()))}>Play again</button>
        <button className="crayon-button" onClick={onExit}>Back to games</button></div>
    </div>}
  </section>
}
