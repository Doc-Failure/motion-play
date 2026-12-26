import {expect, it} from 'vitest'
import {scoreGoal} from '../src/game/arcade'
import {DURATION, RallyModel, routes, SHIFT} from '../src/minigames/sunset-rally/RallyModel'
import type {MotionInputEvent} from '../src/input/MotionProcessor'

const start=3000
const torso=(timestamp:number,x:number):MotionInputEvent=>({
  kind:'BODY_MOVE',playerId:1,pointerId:'torso',x,y:.45,confidence:1,timestamp,
})

it.each(routes)('has a reachable star path and a meaningful goal on %s',name=>{
  const level=routes.indexOf(name)+1
  const race=new RallyModel(2,level)
  race.start(0)
  let prev=0
  for(const row of race.course){
    expect(row.at-prev).toBeGreaterThan(2*SHIFT)
    expect(row.traffic).not.toContain(row.star)
    expect(new Set(row.traffic).size).toBe(row.traffic.length)
    race.steer(1,row.star,start+row.at-500)
    prev=row.at
  }
  const done=race.update(start+DURATION)
  expect(done.phase).toBe('results')
  const count=race.course.length
  expect(done.drivers[0]).toMatchObject({stars:count,bumps:0})
  expect(done.scores[0].score).toBe((count+Math.floor(count/3))*5)
  const goal=scoreGoal('sunset-rally',level)
  expect(done.scores[0].score).toBeGreaterThan(goal)
  expect(done.scores[1].score).toBeLessThan(goal)
  expect(race.course.some(row=>row.traffic.length===2)).toBe(level>=3)
  if(level>1)expect(count).toBeGreaterThan(new RallyModel(1,level-1).course.length)
})

it('steers only the owner and ignores invalid, duplicated or stale positions and minor sway',()=>{
  const race=new RallyModel(4)
  race.start(0)
  race.input([torso(2900,.2)],3100)
  race.input([torso(3100,.2), {...torso(3099,.9)}, {...torso(3100,.1),playerId:2,pointerId:'hand-0'},
    {...torso(3100,.1),playerId:3,confidence:0}, {...torso(3100,NaN),playerId:4}],3100)
  race.input([torso(3200,.42)],3200)
  expect(race.update(3210).drivers.map(d=>d.target)).toEqual([-1,0,0,0])
  race.input([torso(3300,.5)],3300)
  race.input([torso(3400,.9),torso(3800,.9)],3700)
  expect(race.update(3700).drivers[0].target).toBe(0)
  race.input([torso(3700,.8)],3700)
  expect(race.update(3950).drivers[0].lane).toBe(1)
})

it('resolves a partial lane change at contact and never charges twice for a bump',()=>{
  const race=new RallyModel(2)
  race.start(0)
  const t=start+race.course[0].at
  race.steer(2,1,t-120)
  race.steer(1,1,t-100)
  const s=race.update(t+300)
  expect(s.drivers[0].stars).toBe(1)
  expect(s.drivers[1].bumps).toBe(1)
  expect(s.scores.map(p=>p.score)).toEqual([5,0])
  expect(race.update(t+600).drivers[1].bumps).toBe(1)
  const next=race.course[1]
  race.steer(1,next.traffic[0],start+next.at-500)
  expect(race.update(start+next.at).scores[0].score).toBe(0)
})

it('pauses mid-turn, rejects interrupted motion and resets the complete race on replay',()=>{
  const race=new RallyModel(1)
  race.start(0)
  race.steer(1,-1,3100)
  const frozen=race.pause(3210)
  expect(frozen.drivers[0].lane).toBe(-.5)
  race.steer(1,1,4000)
  expect(race.update(8200)).toEqual(frozen)
  race.resume(8210)
  race.input([torso(8200,.9)],8300)
  expect(race.update(8400).drivers[0].lane).toBe(-1)
  expect(race.update(start+DURATION+4999).phase).toBe('playing')
  expect(race.update(start+DURATION+5000).phase).toBe('results')
  const replay=race.start(60000)
  expect(replay.drivers[0]).toMatchObject({lane:0,stars:0,bumps:0,streak:0})
  expect(replay.passed).toBe(0)
  expect(replay.scores[0].score).toBe(0)
})
