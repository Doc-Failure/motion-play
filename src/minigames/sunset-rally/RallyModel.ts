import {GameSession} from '../../game/GameSession'
import {PauseClock} from '../../game/PauseClock'
import type {MotionInputEvent} from '../../input/MotionProcessor'
import type {PlayerCount, PlayerId} from '../../input/PlayerZoneMapper'

export const routes = ['Palm Bay','Cactus Canyon','Pine Pass','Snowcap Ridge','Sunset Strip']
export const DURATION = 45000
export const SHIFT = 220
export type Gate = { at:number; star:number; traffic:number[] }
export type Driver = {
  id: PlayerId; lane:number; target:number; stars:number; bumps:number; streak:number
  feedback:string; impact:number|null; changed:number; lastSample:number; manualUntil:number
}

// Every row has a safe route, including the two-car squeezes. All drivers race
// the same pattern. The encounter time is also the renderer's contact plane.
export function makeCourse(level:number) {
  if(!Number.isInteger(level)||level<1||level>routes.length)throw new RangeError('Unknown rally course')
  const pattern = [0,-1,0,1,-1,0,-1,1,0,1,0,-1,1,-1,1,0,-1,0,1,-1,1,0]
  const gates: Gate[] = []
  const gap = 2150 - 190*(level-1)
  for(let i=0,at=2800;at<DURATION-900;i++,at+=gap) {
    const star=pattern[(i+(level-1)*3)%pattern.length]
    const others=[-1,0,1].filter(n=>n!==star)
    const pair = level>=3 && i>1 && i%(7-level)===0
    gates.push({at,star,traffic:pair?others:[others[(i+Math.floor(i/3)+level)%2]]})
  }
  return gates
}

export class RallyModel {
  private session:GameSession
  private clock = new PauseClock()
  private drivers:Driver[]=[]
  private now=0
  private go=0
  private elapsed=0
  private passed=0
  readonly course:Gate[]
  constructor(players:PlayerCount,readonly level=1) {
    this.session=new GameSession({playerCount:players,roundDurationMs:DURATION})
    this.course=makeCourse(level)
  }
  start(time:number) {
    const s=this.session.start(time)
    this.clock.reset(time)
    this.now=time
    this.go=time+s.countdownRemainingMs
    this.elapsed=this.passed=0
    this.drivers=s.scores.map(({playerId:id})=>({id,lane:0,target:0,stars:0,bumps:0,streak:0,
      feedback:'',impact:null,changed:-1000,lastSample:-Infinity,manualUntil:0}))
    return this.snapshot()
  }
  private moveTo(time:number) {
    const step=(time-this.elapsed)/SHIFT
    for(const d of this.drivers) d.lane+=Math.min(step,Math.max(-step,d.target-d.lane))
    this.elapsed=time
  }
  private cross(row:Gate) {
    for(const d of this.drivers) {
      d.changed=row.at
      d.impact=null
      if(Math.abs(d.lane-row.star)<.49) {
        d.stars++
        d.streak++
        const bonus=d.streak%3===0
        this.session.awardScore(d.id,bonus?10:5)
        d.feedback=bonus?'Triple! +10':'+5'
      } else {
        d.streak=0
        d.feedback=''
        d.impact=row.traffic.find(lane=>Math.abs(d.lane-lane)<=.51)??null
        if(d.impact!==null) {
          d.bumps++
          const points=this.session.getSnapshot().scores[d.id-1].score
          this.session.awardScore(d.id,-Math.min(5,points))
          d.feedback=points?'Bump! −5':'Bump!'
        }
      }
    }
  }
  private advance(time:number) {
    if(this.clock.paused || !Number.isFinite(time) || this.session.getSnapshot().phase==='results') return
    this.now=Math.max(this.now,this.clock.time(time))
    const target=Math.min(DURATION,this.now-this.go)
    // Resolve every crossing even if the browser skipped the frame it was on.
    while(this.passed<this.course.length && this.course[this.passed].at<=target) {
      const row=this.course[this.passed++]
      this.session.update(this.go+row.at)
      this.moveTo(row.at)
      this.cross(row)
    }
    if(target>=0) this.moveTo(target)
    this.session.update(this.now)
  }
  steer(id:PlayerId,value:number,time:number,relative=false) {
    if(!Number.isFinite(time)||!Number.isInteger(value))return
    this.advance(time)
    const d=this.drivers[id-1]
    if(!d||this.session.getSnapshot().phase!=='playing')return
    d.target=Math.min(1,Math.max(-1,(relative?d.target:0)+value))
    d.manualUntil=this.elapsed+950
  }
  input(events:MotionInputEvent[],time:number) {
    if(!events.length || !Number.isFinite(time))return
    this.advance(time)
    if(this.session.getSnapshot().phase!=='playing')return
    for(const e of events) {
      const d=this.drivers[e.playerId-1]
      if(!d || e.kind!=='BODY_MOVE'||e.pointerId!=='torso'||e.coordinateSpace==='court'||
        ![e.x,e.y,e.timestamp,e.confidence].every(Number.isFinite)||e.x<0||e.x>1||e.y<0||e.y>1||
        e.confidence<.5||e.timestamp<=d.lastSample||!this.clock.accepts(e.timestamp)||
        this.clock.time(e.timestamp)<this.go||e.timestamp>time||time-e.timestamp>250)continue
      d.lastSample=e.timestamp
      if(this.elapsed<d.manualUntil)continue
      // Wider release thresholds keep a slight sway from changing lanes.
      const lean = this.drivers.length===1 ? .08 : .105
      const left = d.target===-1 ? .455 : .5-lean
      const right = d.target===1 ? .545 : .5+lean
      d.target = e.x<left ? -1 : e.x>right ? 1 : 0
    }
  }
  update(time:number){this.advance(time);return this.snapshot()}
  pause(time:number) {
    this.advance(time)
    if(['playing','countdown'].includes(this.session.getSnapshot().phase)){
      this.clock.pause(time)
      this.session.pause(this.now)
    }
    return this.snapshot()
  }
  resume(time:number) {
    if(this.clock.paused){this.clock.resume(time);this.session.resume(this.now)}
    return this.snapshot()
  }
  private snapshot(){
    return {...this.session.getSnapshot(this.now),elapsed:this.elapsed,passed:this.passed,
      drivers:this.drivers.map(d=>({...d}))}
  }
}
