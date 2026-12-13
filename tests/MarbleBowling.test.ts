import {expect,it} from 'vitest'
import {BowlingModel,bowlingRack,FLIGHT_MS,sweepAim} from '../src/minigames/marble-bowling/BowlingModel'
import {challengePressure,scoreGoal} from '../src/game/arcade'
import {bowlingSweep,HandSwipeTracker} from '../src/input/HandSwipe'
import type {MotionInputEvent} from '../src/input/MotionProcessor'

const stroke=(time:number,dx=0,dy=-.2):MotionInputEvent=>({kind:'HAND_SWIPE',playerId:2,timestamp:time,
  x:.5+dx,y:.75+dy,confidence:.95,swipe:{fromX:.5,fromY:.75,durationMs:200}})

it('a measured moderate-speed sweep launches one ball and awards only its owner',()=>{
  const model=new BowlingModel(4),tracker=new HandSwipeTracker(bowlingSweep)
  model.start(0)
  for(let i=0;i<=6;i++){
    const timestamp=3110+i*50
    const event=tracker.sample({kind:'HAND_POSITION',playerId:2,x:.5,y:.8-i*.021,timestamp,confidence:1})
    if(event){model.input([event,event],timestamp+40)}
  }
  const result=model.update(4300)
  expect(result.scores.map(s=>s.score)).toEqual([0,10,0,0])
  expect(result.lanes[1]).toMatchObject({rolls:1,knocked:10,strikes:1})
})
it('rejects accidental, stale, low-confidence and pre-go inputs without consuming rolls',()=>{
  const m=new BowlingModel(2)
  m.start(0)
  m.input([stroke(2980)],3010)
  m.input([stroke(3100,.18,0),stroke(3100,.03,.1),{...stroke(3100),confidence:.3},stroke(3200)],3120)
  m.input([stroke(3010)],3500)
  expect(m.update(3900).lanes[1].rolls).toBe(0)
})
function deliver(model:BowlingModel,aims:number[],start=3000){
  let time=start
  for(const aim of aims){
    model.roll(1,time,aim)
    time+=1400
    model.update(time)
  }
  return model.update(time)
}

it('keeps six fallen pins down for ball two and applies the spare bonus to the next ball',()=>{
  const model=new BowlingModel(1)
  model.start(0)
  const first=deliver(model,[16])
  expect(first.lanes[0]).toMatchObject({frame:1,ball:2,knocked:6})
  expect(first.lanes[0].pins.filter(p=>p.down)).toHaveLength(6)
  const spare=deliver(model,[0],4400)
  expect(spare.lanes[0]).toMatchObject({frame:2,ball:1,spares:1,knocked:10})
  expect(spare.scores[0].score).toBe(10)
  expect(deliver(model,[16],5800).scores[0].score).toBe(22)
})

it.each([1,2,4,6,8,15])('offers matching ten-pin racks and a reachable level %i goal',level=>{
  for(const seed of [0,.6]){
    const model=new BowlingModel(4,challengePressure(level),()=>seed)
    let s=model.start(0)
    for(let roll=0;roll<12;roll++){
      const time=3100+roll*1500
      for(const lane of s.lanes){
        expect(lane.pins).toHaveLength(10)
        expect(lane.pins).toEqual(s.lanes[0].pins)
        const head=lane.pins[0]
        model.roll(lane.id,time,(head.x-50)*90/(107-head.y))
      }
      s=model.update(time+1400)
    }
    expect(s.phase).toBe('results')
    expect(s.scores.map(p=>p.score)).toEqual([300,300,300,300])
    expect(s.scores[0].score).toBeGreaterThanOrEqual(scoreGoal('marble-bowling',level))
    expect(s.lanes[0]).toMatchObject({frame:10,ball:3,rolls:12,strikes:12})
    expect(model.start(30000).lanes[0]).toMatchObject({frame:1,ball:1,rolls:0,knocked:0,strikes:0})
  }
})

it.each([
  {last:[16,49],points:6,spares:0},
  {last:[16,0,0],points:20,spares:1},
  {last:[0,16,0],points:20,spares:1},
  {last:[0,0,16],points:26,spares:0}
])('resolves tenth-frame deliveries $last with the correct rack and bonus',({last,points,spares})=>{
  const model=new BowlingModel(1)
  model.start(0)
  const result=deliver(model,[...Array<number>(18).fill(49),...last])
  expect(result.phase).toBe('results')
  expect(result.scores[0].score).toBe(points)
  expect(result.lanes[0]).toMatchObject({rolls:18+last.length,spares})
})

it('allows time to aim, freezes a roll on pause and waits for every lane to finish',()=>{
  const model=new BowlingModel(2)
  model.start(0)
  model.roll(1,90000,0)
  const paused=model.pause(90200)
  expect(model.update(140000).lanes[0].progress).toBe(paused.lanes[0].progress)
  model.resume(140000)
  model.input([stroke(139950)],140020)
  expect(model.update(140000+FLIGHT_MS).scores.map(p=>p.score)).toEqual([10,0])
  const waiting=deliver(model,Array<number>(11).fill(0),142000)
  expect(waiting.phase).toBe('playing')
  expect(waiting.lanes[0].done).toBe(true)
  model.roll(1,200000,0)
  for(let roll=0;roll<20;roll++)model.roll(2,200000+roll*1500,49)
  const result=model.update(230000)
  expect(result.phase).toBe('results')
  expect(result.scores.map(p=>p.score)).toEqual([300,0])
  expect(result.lanes.map(l=>l.rolls)).toEqual([12,20])
})

it('uses identical swept collisions on delayed and frequent render frames',()=>{
  const play=(step:number)=>{
    const m=new BowlingModel(1,0,()=>0);m.start(0);m.roll(1,3100)
    for(let t=3100;t<4800;t+=step)m.update(t)
    return m.update(6000)
  }
  expect(play(16)).toEqual(play(1600))
  expect(sweepAim(.12,.2)).toBeGreaterThan(0)
  expect(sweepAim(.4,.1)).toBeNull()
  expect(bowlingRack(1,1,1)).not.toEqual(bowlingRack(1,1,0))
})
