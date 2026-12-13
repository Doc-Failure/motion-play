import {expect, it} from 'vitest'
import {CrossingModel, HOP_MS, carAt} from '../src/minigames/puddle-crossing/CrossingModel'
import type { MotionInputEvent } from '../src/input/MotionProcessor'

it.each([0,1])('can cross all eight rows on a shared course at pressure %i', pressure => {
  const model = new CrossingModel(4, pressure)
  model.start(0)
  if(pressure)model.move(2, 'right', 3000)
  for(let row=1;row<=8;row++)model.move(2, 'up', 3000+row*300)
  const s=model.update(5700)
  expect(s.ducks[1]).toMatchObject({landedRow:8, hearts:3})
  expect(s.scores.map(p=>p.score)).toEqual([0,11,0,0])
  expect(s.phase).toBe('playing')
  expect(model.update(63000).phase).toBe('results')
  expect(model.start(64000).ducks[1]).toMatchObject({landedRow:0, hearts:3, farthest:0})
})

it('restores a bumped duck to its median without awarding repeat rows',()=>{
  const model=new CrossingModel(1)
  model.start(0)
  for(let row=1;row<=5;row++)model.move(1,'up',3000+row*300)
  expect(model.update(4800).ducks[0]).toMatchObject({landedRow:5,hearts:3})
  const bumped=model.update(11000)
  expect(bumped.ducks[0]).toMatchObject({landedRow:4,hearts:2,farthest:5})
  expect(bumped.scores[0].score).toBe(5)
})

it('matches delayed rendering, pauses traffic and rejects stale or duplicate swipes',()=>{
  const model=new CrossingModel(1)
  model.start(0)
  const swipe:MotionInputEvent={kind:'HAND_SWIPE',playerId:1,x:.7,y:.6,timestamp:3500,confidence:1,swipe:{fromX:.5,fromY:.6,durationMs:180}}
  model.input([{...swipe,confidence:.3},{...swipe,timestamp:3000}],3500)
  expect(model.update(3500).ducks[0].hop).toBeNull()
  model.input([swipe],3500)
  const paused=model.pause(3600)
  expect(model.update(9000).cars).toEqual(paused.cars)
  model.resume(9000)
  model.input([swipe],9100)
  expect(model.update(9000+HOP_MS).ducks[0].col).toBe(3)
  const play=(step:number)=>{
    const m=new CrossingModel(1);m.start(0);m.move(1,'up',3300)
    for(let t=3300;t<15000;t+=step)m.update(t)
    return m.update(15000)
  }
  expect(play(16)).toEqual(play(1700))
  expect(carAt(2,700,1).col).not.toBe(carAt(2,700,0).col)
})

it('finishes at the pond without waiting for the clock and prevents extra moves',()=>{
  const model=new CrossingModel(1)
  model.start(0)
  for(let row=1;row<=8;row++)model.move(1,'up',3000+row*300)
  const result=model.update(5700)
  expect(result.phase).toBe('results')
  model.move(1,'left',5800)
  expect(model.update(6000)).toEqual(result)
})
