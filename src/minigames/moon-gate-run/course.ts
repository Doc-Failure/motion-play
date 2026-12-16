import { dojoRank } from '../ninja-training/dojoRanks'

/** Horizontal distances are measured in lane widths. Heights are fractions of the full camera frame. */
export const RUNNER_X = .20
export const FLOOR = .86
type Platform = { start:number; width:number; height:number; art:'crate'|'bridge' }
const crate = (start:number, width=.21, height=.10):Platform => ({ start,width,height,art:'crate' })
const bridge = (start:number, width=.50, height=.12):Platform => ({ start,width,height,art:'bridge' })
const guard = (at:number, rank:number) => ({ at,rank })

type Section = { name:string; tile:number; platforms:Platform[]; guards:ReturnType<typeof guard>[] }
const sections = {
  trail: {name:'Bamboo Trail',tile:0, platforms:[crate(.94,.19),bridge(2.78)], guards:[guard(.12,2),guard(1.68,3)]},
  mill: {name:'Mill Steps',tile:0, platforms:[crate(.55),crate(1.22,.31,.14),bridge(2.69)], guards:[guard(1.70,2),guard(3,3)]},
  ford: {name:'River Crossing',tile:1, platforms:[bridge(.73,.65),bridge(2.37,.64,.14)], guards:[guard(.08,3),guard(1.62,2)]},
  grove: {name:'Cedar Grove',tile:0, platforms:[crate(1.43,.34),crate(2.58,.22,.15)], guards:[guard(.21,2),guard(1.71,4),guard(2.99,3)]},
  falls: {name:'Waterfall Steps',tile:1, platforms:[bridge(.42,.64),crate(1.56,.25,.16),bridge(2.47,.74)], guards:[guard(.91,3),guard(2.87,4)]},
  shrine: {name:'Wayside Shrine',tile:0, platforms:[bridge(2.19,.58)], guards:[guard(2.86,2)]},
  ridge: {name:'Stone Ridge',tile:2, platforms:[crate(.61,.32,.14),crate(1.42,.23,.17),bridge(2.84,.61)], guards:[guard(.19,4),guard(2.10,3)]},
  cranes: {name:'Crane Causeway',tile:1, platforms:[bridge(.51,.91),bridge(2.14,.86,.16)], guards:[guard(.08,4),guard(1.54,5),guard(2.93,2)]},
  market: {name:'Lantern Market',tile:0, platforms:[crate(.55,.38),bridge(1.66,.47),crate(2.86,.31,.15)], guards:[guard(.91,2),guard(2.40,5)]},
  pass: {name:'Wind Pass',tile:2, platforms:[bridge(.60,.54),crate(1.62,.39,.17),crate(2.66,.32,.13)], guards:[guard(.22,5),guard(1.85,4)]},
  orchards: {name:'Plum Orchard',tile:0, platforms:[crate(.82,.32),bridge(2.42,.66)], guards:[guard(.16,2),guard(1.75,3)]},
  marsh: {name:'Reed Marsh',tile:1, platforms:[bridge(.46,.79),bridge(1.89,.59),crate(2.94,.26)], guards:[guard(.28,3),guard(2.08,4)]},
  quarry: {name:'Slate Quarry',tile:2, platforms:[crate(.71,.34,.13),crate(1.52,.25,.16),bridge(2.52,.78)], guards:[guard(.15,4),guard(1.80,3)]},
  roofs: {name:'Tiled Rooftops',tile:2, platforms:[bridge(.50,.83,.15),crate(1.79,.40,.17),bridge(2.69,.67)], guards:[guard(.32,5),guard(2.02,4)]},
  pools: {name:'Firefly Pools',tile:1, platforms:[bridge(.75,.68),crate(2.09,.39)], guards:[guard(.21,3),guard(1.71,4),guard(2.91,2)]},
  summit: {name:'Summit Steps',tile:2, platforms:[crate(.61,.32),crate(1.55,.29,.15),crate(2.56,.33,.17)], guards:[guard(.38,4),guard(2.19,5)]},
  lantern: {name:'Hidden Lantern Walk',tile:1, platforms:[bridge(.65,.67),crate(2.13,.53,.15)], guards:[guard(.20,3),guard(2.88,5)]},
  gate: {name:'Moon Gate Approach',tile:2, platforms:[crate(.86,.27,.15),bridge(2.01,.71,.14)], guards:[guard(.22,4),guard(2.64,5)]},
} satisfies Record<string,Section>

// Four lane widths per section. The middle shrine gives a quiet stretch;
// the elevated lantern and the gate approach always finish the route.
const routes: (keyof typeof sections)[][] = [
  ['trail','mill','ford','orchards','grove','shrine','marsh','ridge','lantern','gate'],
  ['trail','orchards','ford','grove','falls','mill','shrine','marsh','cranes','ridge','lantern','gate'],
  ['trail','market','mill','ford','quarry','orchards','ridge','shrine','pools','grove','cranes','pass','lantern','gate'],
  ['trail','grove','falls','market','roofs','cranes','quarry','ford','shrine','mill','pools','ridge','marsh','pass','lantern','gate'],
  ['trail','mill','ford','grove','ridge','market','orchards','quarry','roofs','shrine','falls','pools','cranes','marsh','summit','pass','lantern','gate'],
]
const SECTION_WIDTH = 4
export function courseFor(level:number) {
  const route=routes[Math.min(routes.length,Math.max(1,level))-1]
  const stages=route.map(key=>sections[key])
  const distance=stages.length*SECTION_WIDTH
  const pace=.00021*(1+(Math.min(5,Math.max(1,level))-1)*.065)
  const gateTime=distance/pace
  return {
    distance, pace, gateTime, duration:Math.ceil(gateTime/1000)*1000+30000,
    platforms:stages.flatMap((s,i)=>s.platforms.map(p=>({...p,start:i*SECTION_WIDTH+p.start}))),
    encounters:stages.flatMap((s,i)=>s.guards.map(g=>({...g,at:i*SECTION_WIDTH+g.at}))),
    shrine:route.indexOf('shrine')*SECTION_WIDTH+.45,
    lantern:route.indexOf('lantern')*SECTION_WIDTH+2.49,
    stages, stageAt:(at:number)=>Math.min(stages.length-1,Math.floor(at/SECTION_WIDTH)),
    landmarks:stages.flatMap((s,i)=>[.36,1.93,3.38].map(offset=>({
      at:i*SECTION_WIDTH+offset,art:s.tile===1?'river' as const:'bamboo' as const,
    }))),
  }
}
export type Course = ReturnType<typeof courseFor>
export function foeAt(course:Course, distance:number, elapsed:number, aspect:number, level:number) {
  const {encounters, gateTime} = course
  const boss = distance >= course.distance
  const index = boss ? encounters.length : encounters.findIndex(e => distance >= e.at && distance < e.at + .93)
  if (index < 0) return null
  const rank = dojoRank(boss ? 6 : encounters[index].rank)
  const age = elapsed - gateTime
  const progress = boss ? (age % 3400) / 3400 : (distance - encounters[index].at) / .93
  const charge = Math.max(0, 1 - Math.abs(progress - .74) / .23)
  const ry = Math.min(boss ? .124 : .092, (boss ? .24 : .18) * aspect)
  const rx = ry / aspect
  const attackStart = boss ? .51 : .48
  const attackEnd = boss ? .69 : .89
  const flight = Math.max(0, Math.min(1, (progress - attackStart) / (attackEnd - attackStart)))
  const x = boss ? .68 - .47 * charge : .94 - progress * .84 - Math.max(0, progress-.88)*1.46
  const worldX = distance + x - RUNNER_X
  const deck = course.platforms.find(p => worldX >= p.start && worldX <= p.start + p.width)
  const groundY = FLOOR - (deck?.height ?? 0)
  const y = groundY - ry - Math.sin(Math.PI * flight) * (boss ? .19 : .24)
  return { index, boss, rank: rank.slug, name: rank.name, maxHp: boss ? 8 + Math.min(level-1,4)*2 : Math.ceil(rank.hits/2),
    x, y, groundY, rx, ry, progress, age, flight, encounterMs: .93 / course.pace, charge: boss ? Math.floor(age / 3400) : index,
    threatens: boss ? progress >= .51 && progress <= .82 : progress >= .48 }
}
export type Foe = NonNullable<ReturnType<typeof foeAt>>
