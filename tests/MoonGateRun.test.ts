import { describe, expect, it } from 'vitest'
import { MoonGateModel } from '../src/minigames/moon-gate-run/MoonGateModel'
import { courseFor } from '../src/minigames/moon-gate-run/course'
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
    expect(m.input(sample(4300,'MOTION_HIT',f.x,f.y)).scores.map(p=>p.score)).toEqual([10,0])
    m.input(sample(4400,'BODY_MOVE',.5,.58))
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
    expect(m.input(sample(3630,'MOTION_HIT',f.x,f.y)).scores[0].score).toBe(10)
  })
  it.each([1,2,3,4,5])('scrolls to a persistent boss and requires a victory for level %i qualification', level => {
    const m = new MoonGateModel(4,.45,level)
    m.start(0)
    let s=m.update(3000)
    let bossHits=0
    const threshold=scoreGoal('moon-gate-run',level)
    const maxTrailScore=m.course.platforms.length*5+m.course.encounters.length*10+15
    expect(maxTrailScore).toBeLessThan(threshold)
    for(let t=3100;t<3000+m.course.duration && s.phase==='playing';t+=100){
      s=m.update(t)
      if(m.course.platforms.some(p=>p.start>s.distance && p.start-s.distance<m.course.pace*400))m.jump(1,t)
      if(Math.abs(s.distance-m.course.lantern)<.18 && s.runners[0].grounded)m.jump(1,t)
      const f=s.foe
      if(!f)continue
      if(f.boss){
        expect(s.distance).toBe(m.course.distance)
        if(t%300!==0)continue
        if (s.runners[0].hp>0) bossHits++
      }
      s=m.input(sample(t,'MOTION_HIT',f.x,f.y))
    }
    expect(s.phase).toBe('results')
    expect(s.runners[0]).toMatchObject({won:true,rested:true,lantern:true})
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
  it('gives each level a longer journey and leaves thirty seconds for the boss',()=>{
    const courses=[1,2,3,4,5].map(courseFor)
    let previous=120000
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
  it('ends a missed run without automatically clearing the gate',()=>{
    const m=new MoonGateModel(1,1.6);m.start(0)
    const s=m.update(64000)
    expect(s.phase).toBe('results')
    expect(s.runners[0]).toMatchObject({life:0,won:false})
    expect(s.scores[0].score).toBe(0)
  })
})
