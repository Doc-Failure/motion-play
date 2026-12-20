import { describe, expect, it } from 'vitest'
import { MoonGateModel } from '../src/minigames/moon-gate-run/MoonGateModel'
import { FLIGHT_MS, touchesRunner } from '../src/minigames/moon-gate-run/contact'
import { COURSE_COUNT, courseFor, FLOOR, RUNNER_X, foeAt } from '../src/minigames/moon-gate-run/course'
import {scoreGoal} from '../src/game/arcade'
import type { MotionInputEvent } from '../src/input/MotionProcessor'
import type { PlayerId } from '../src/input/PlayerZoneMapper'

function sample(timestamp: number, kind: MotionInputEvent['kind'], x: number, y: number, playerId: PlayerId = 1): MotionInputEvent {
  return { timestamp, kind, x, y, playerId, confidence: 1, activity: .045 }
}
describe('Moon Gate Run', () => {
  it('uses fresh, player-owned torso rise for a jump that lands on the crate then steps off', () => {
    const m = new MoonGateModel(2, .8)
    m.start(0)
    // Isolate the landing from the guard that attacks at this same crate.
    m.swat(1,4000)
    m.swat(2,4000)
    const {platforms,pace} = m.course
    const edge = 3000 + platforms[0].start/pace
    m.input(sample(edge-340,'BODY_MOVE',.5,.60))
    m.input(sample(edge-280,'BODY_MOVE',.5,.54))
    expect(m.update(edge+1).runners[0].height).toBeGreaterThan(platforms[0].height)
    const landed = m.update(edge+550).runners
    expect(landed[0]).toMatchObject({height: .10, grounded:true, cleared:1})
    expect(landed[1]).toMatchObject({height:.10, cleared:0})
    expect(landed[1].life).toBe(landed[0].life-1)
    expect(m.update(edge+1450).runners[0]).toMatchObject({height:0, cleared:1})
  })
  it('accepts separate spatial samples in one frame and rejects replay, misses, held poses and stale data', () => {
    const m = new MoonGateModel(2, .8)
    m.start(0)
    const f = m.update(4300).foe!
    m.input(sample(4300,'MOTION_HIT',0,0))
    m.input(sample(4300,'MOTION_HIT',f.x,f.y))
    expect(m.input(sample(4300,'MOTION_HIT',f.x,f.y)).scores.map(p=>p.score)).toEqual([0,0])
    m.input(sample(4400,'BODY_MOVE',.5,.58))
    expect(m.update(4300+FLIGHT_MS+16).scores.map(p=>p.score)).toEqual([10,0])
    m.input(sample(5050,'BODY_MOVE',.5,.49))
    expect(m.update(5100).runners[0].height).toBe(0)
    m.pause(5200)
    const distance=m.update(7600).distance
    m.resume(7700)
    expect(m.input(sample(5350,'BODY_MOVE',.5,.2)).distance).toBe(distance)
    expect(m.update(7800).runners[0].height).toBe(0)
  })
  it('checks delayed swats against the enemy present when the camera captured them', () => {
    const m = new MoonGateModel(1, 1.6)
    m.start(0)
    const arrival = m.update(3630)
    const f = arrival.foe!
    expect(m.input(sample(3530,'MOTION_HIT',f.x,f.y)).scores[0].score).toBe(0)
    expect(m.input(sample(3630,'MOTION_HIT',f.x,f.y)).runners[0].shot).toBeTruthy()
    expect(m.update(3630+FLIGHT_MS+16).scores[0].score).toBe(10)
  })
  it('freezes a launched shuriken on pause and strikes the moving target exactly once',()=>{
    const m=new MoonGateModel(2,.8)
    m.start(0)
    const f=m.update(4000).foe!
    const launch=m.input(sample(4000,'MOTION_HIT',f.x,f.y))
    expect(launch.runners[0].shot!.handX).toBeLessThan(f.x)
    const paused=m.pause(4096)
    expect(m.update(9000).runners[0].shot).toEqual(paused.runners[0].shot)
    m.resume(9000)
    const impact=m.update(9130)
    expect(impact.runners[0].fallen!.foe.x).toBeLessThan(f.x)
    expect(impact.runners[0].shot).toBeNull()
    expect(m.update(9200).scores.map(p=>p.score)).toEqual([10,0])
  })
  it('places an approaching guard on a bridge and only damages a runner in reach',()=>{
    const c=courseFor(1)
    const guard=foeAt(c,.12,1000,1.6,1)!
    const groundGuard={...guard,x:RUNNER_X,y:FLOOR-guard.ry}
    expect(touchesRunner(groundGuard,1.6,0)).toBe(true)
    expect(touchesRunner({...groundGuard,x:RUNNER_X+.20},1.6,0)).toBe(false)
    expect(touchesRunner(groundGuard,1.6,.25)).toBe(false)
    const distance=c.stages.findIndex(s=>s.name==='Reed Marsh')*4+.28
    const landing=foeAt(c,distance,distance/c.pace,1.6,1)!
    expect(landing.y+landing.ry).toBeCloseTo(FLOOR-.12)
  })
  it.each([1,2,3,4,5,6,7])('scrolls to a persistent boss and requires a victory for level %i qualification', level => {
    const m = new MoonGateModel(4,.45,level)
    m.start(0)
    let s=m.update(3000)
    let bossHits=0
    const threshold=scoreGoal('moon-gate-run',level)
    const maxTrailScore=m.course.platforms.filter(p=>p.art!=='water').length*5+m.course.encounters.length*10+15
    expect(maxTrailScore).toBeLessThan(threshold)
    for(let t=3100;t<3000+m.course.duration && s.phase==='playing';t+=100){
      s=m.update(t)
      if(m.course.platforms.some(p=>p.start>s.distance && p.start-s.distance<m.course.pace*400))m.jump(1,t)
      if(Math.abs(s.distance-m.course.lantern)<.18 && s.runners[0].grounded)m.jump(1,t)
      const f=s.foe
      if(!f)continue
      if(f.boss){
        if (!bossHits) expect(s.runners[0].life).toBe(6)
        expect(s.distance).toBe(m.course.distance)
        if(t%300!==0)continue
        if (s.runners[0].hp>0) bossHits++
      }
      s=m.input(sample(t,'MOTION_HIT',f.x,f.y))
    }
    expect(s.phase).toBe('results')
    expect(s.runners[0]).toMatchObject({won:true,rested:true,lantern:true,defeated:m.course.encounters.length})
    expect(s.scores[0].score).toBeGreaterThanOrEqual(threshold)
    expect(bossHits).toBe(8+(level-1)*2)
    expect(s.runners.slice(1).every(p=>!p.won && !p.life)).toBe(true)
    expect(m.start(4000+m.course.duration).runners[0]).toMatchObject({life:6,won:false,cleared:0})
  })
  it('restores three missing hearts once at the shrine and keeps knocked-out teammates out',()=>{
    const m=new MoonGateModel(2,.8)
    m.start(0)
    const first=m.course.platforms.slice(0,3)
    const arrival=3000+m.course.shrine/m.course.pace
    for(let t=3000;t<arrival;t+=80){
      const s=m.update(t)
      if(s.foe)m.input(sample(t,'MOTION_HIT',s.foe.x,s.foe.y))
      if(m.course.platforms.some(p=>!first.includes(p) && p.start>s.distance && p.start-s.distance<m.course.pace*410))m.jump(1,t)
    }
    const before=m.update(arrival-1)
    expect(before.runners[0]).toMatchObject({life:3,rested:false})
    expect(m.update(arrival+40).runners.map(r=>r.life)).toEqual([6,0])
    expect(m.update(arrival+250).runners[1].rested).toBe(false)
  })
  it('charges only the runner who lands in a stream, once per crossing',()=>{
    const m=new MoonGateModel(2,.8,2)
    m.start(0)
    const water=m.course.platforms.find(p=>p.art==='water')!
    // Approach the stream using both lanes, then let only the second runner jump.
    // The jungle starts on flat ground before this stream.
    const arrival=3000+water.start/m.course.pace
    for(let t=3000;t<arrival-450;t+=80){
      const s=m.update(t)
      for(const id of [1,2] as const){
        if(m.course.platforms.some(p=>p.start>s.distance && p.start-s.distance<m.course.pace*400))m.jump(id,t)
        if(s.foe)m.input(sample(t,'MOTION_HIT',s.foe.x,s.foe.y,id))
      }
    }
    const before=m.update(arrival-300)
    m.jump(2,arrival-300)
    const after=m.update(arrival+water.width/m.course.pace+32)
    expect(after.runners.map(r=>r.life)).toEqual([before.runners[0].life-1,before.runners[1].life])
    expect(after.runners.map(r=>r.cleared)).toEqual(before.runners.map(r=>r.cleared))
  })
  it('preserves the landmark order of the reference maps in playable terrain',()=>{
    const last=courseFor(5)
    const stops=last.stages.map(s=>s.name)
    const sequence=(names:string[])=>{
      const indices=names.map(n=>stops.indexOf(n))
      expect(indices.every((v,i)=>v>=0 && (!i || v>indices[i-1]))).toBe(true)
    }
    sequence(['Timber Post Yard','Rafter Walk','Paired Stone Stairs','Moat Stairs','Watchtower Ascent'])
    sequence(['Ferry Steps','Broken Causeway','Far Ferry Bank'])
    sequence(['Log Clearing','Three Spring Wells','Ink Pool','Turtle Ford'])
    const terrain=(name:string)=>last.stages[stops.indexOf(name)].platforms
    expect(terrain('Timber Post Yard').map(p=>p.height)).toEqual([.08,.12,.16,.16])
    expect(terrain('Three Spring Wells').filter(p=>p.art==='water')).toHaveLength(3)
    expect(terrain('Turtle Ford').map(p=>p.art)).toEqual(['water','stone','water','stone','water','stone','water'])
    expect(terrain('Broken Causeway').map(p=>p.art)).toEqual(['bridge','water','bridge','water','bridge'])
  })
  it('gives each level a longer journey and leaves thirty seconds for the boss',()=>{
    const courses=[1,2,3,4,5,6,7].map(courseFor)
    expect(courses.map(c=>c.distance)).toEqual([72,88,104,120,136,152,168])
    let previous=340000
    for(const c of courses){
      expect(c.gateTime).toBeGreaterThan(previous)
      expect(c.duration-c.gateTime).toBeGreaterThanOrEqual(30000)
      expect(c.shrine/c.distance).toBeGreaterThan(.48)
      expect(c.shrine/c.distance).toBeLessThan(.65)
      expect(c.lantern).toBeGreaterThan(c.shrine)
      expect(c.stages[c.stageAt(c.distance)].name).toBe('Moon Gate Approach')
      previous=c.gateTime
    }
  })
  it('gives each new opponent a distinct approach and enough time to land every hit',()=>{
    const roster = new Set<string>()
    let previous = 0
    for(let level=1;level<=COURSE_COUNT;level++){
      const c=courseFor(level)
      expect(c.encounters.length).toBeGreaterThan(previous)
      previous=c.encounters.length
      for(const [i,enemy] of c.encounters.entries()){
        const next=c.encounters[i+1]?.at ?? c.distance
        expect((next-enemy.at-enemy.span)/c.pace).toBeGreaterThan(FLIGHT_MS)
        if (!enemy.creature) continue
        roster.add(enemy.creature)
        const pose=(fraction:number)=>{
          const at=enemy.at+enemy.span*fraction
          return foeAt(c,at,at/c.pace,1.6,level)!
        }
        const lift=(f:ReturnType<typeof pose>)=>f.groundY-f.ry-f.y
        const first=pose(.2), middle=pose(.435), last=pose(.87)
        expect(first.creature).toBe(enemy.creature)
        expect(first.encounterMs).toBeGreaterThan(1000+first.maxHp*250)
        if(enemy.creature==='owl'){
          expect(lift(first)).toBeCloseTo(.34)
          expect(lift(last)).toBeCloseTo(0)
        }else if(enemy.creature==='roll'){
          expect(lift(middle)).toBeCloseTo(0)
          expect(first.x-middle.x).toBeLessThan(middle.x-pose(.67).x)
        }else{
          expect(first.maxHp).toBe(2)
          expect(lift(first)).toBeGreaterThan(.17)
          expect(lift(middle)).toBeCloseTo(0)
          expect(lift(pose(.65))).toBeGreaterThan(.17)
        }
      }
      expect(roster.size).toBe(Math.min(3,level))
    }
    expect(previous).toBe(130)
  })
  it('counts a simultaneous hit and crate bump as a single stumble',()=>{
    const m=new MoonGateModel(1,.8)
    m.start(0)
    const edge=3000+m.course.platforms[0].start/m.course.pace
    expect(m.update(edge+550).runners[0]).toMatchObject({life:5,cleared:0})
  })
  it('ends a missed run without automatically clearing the gate',()=>{
    const m=new MoonGateModel(1,1.6);m.start(0)
    const s=m.update(64000)
    expect(s.phase).toBe('results')
    expect(s.runners[0]).toMatchObject({life:0,won:false})
    expect(s.scores[0].score).toBe(0)
  })
})
