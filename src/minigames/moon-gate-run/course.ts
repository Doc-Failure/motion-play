import { dojoRank } from '../ninja-training/dojoRanks'

/** Horizontal distances are measured in lane widths. Heights are fractions of the full camera frame. */
export const RUNNER_X = .20
export const FLOOR = .86
type Platform = { start:number; width:number; height:number; art:'crate'|'bridge'|'water'|'stone' }
const crate = (start:number, width=.21, height=.10):Platform => ({ start,width,height,art:'crate' })
const bridge = (start:number, width=.50, height=.12):Platform => ({ start,width,height,art:'bridge' })
// A stream uses the same horizontal coordinates as a deck. Its height is the waterline.
const stream = (start:number, width=.095):Platform => ({start,width,height:0,art:'water'})
const stone = (start:number):Platform => ({start,width:.34,height:.08,art:'stone'})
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
  // Super Mario Bros. 1-1: four rising posts, an elevated block run, then paired staircases.
  postyard: {name:'Timber Post Yard',tile:0, platforms:[crate(.40,.27,.08),crate(1.12,.28,.12),crate(2.04,.29,.16),crate(3.12,.29,.16)], guards:[guard(.06,2),guard(1.63,3)]},
  brickwalk: {name:'Rafter Walk',tile:0, platforms:[bridge(.46,.79,.15),crate(1.64,.20,.09),bridge(2.04,.97,.17)], guards:[guard(.42,3),guard(1.96,2)]},
  twinSteps: {name:'Paired Stone Stairs',tile:2, platforms:[crate(.48,.34,.07),crate(.82,.34,.12),crate(1.16,.34,.17),crate(1.89,.34,.17),crate(2.23,.34,.12),crate(2.57,.34,.07)], guards:[guard(2.95,3)]},
  moatSteps: {name:'Moat Stairs',tile:2, platforms:[crate(.56,.36,.08),crate(.92,.36,.14),crate(1.28,.34,.19),stream(1.62,.10),crate(1.72,.38,.16),crate(2.1,.38,.09)], guards:[guard(.05,3),guard(2.85,4)]},
  castleStair: {name:'Watchtower Ascent',tile:2, platforms:[crate(.49,.39,.06),crate(.88,.39,.10),crate(1.27,.39,.15),crate(1.66,.47,.20),bridge(2.86,.64,.12)], guards:[guard(.08,3),guard(2.36,5)]},
  // The treetop run of 1-3 and the staircase, broken bridges and exit bank of 2-3.
  lowBoughs: {name:'Lower Canopy',tile:0, platforms:[bridge(.53,.79,.08),bridge(1.37,.62,.13),bridge(2.04,.73,.18)], guards:[guard(.21,3),guard(2.24,4)]},
  splitCrowns: {name:'Split Crowns',tile:0, platforms:[bridge(.63,.67,.15),bridge(1.35,.44,.10),bridge(1.84,.82,.16)], guards:[guard(.09,3),guard(1.83,5)]},
  highBoughs: {name:'High Boughs',tile:0, platforms:[crate(.47,.37,.09),bridge(.89,.65,.15),bridge(1.59,.61,.20),bridge(2.25,.68,.13)], guards:[guard(.35,4),guard(2.14,3)]},
  canopyDescent: {name:'Canopy Descent',tile:0, platforms:[bridge(.49,.72,.19),bridge(1.26,.66,.14),bridge(1.97,.83,.08)], guards:[guard(.21,5),guard(2.43,3)]},
  pierStair: {name:'Ferry Steps',tile:1, platforms:[crate(.48,.35,.06),crate(.83,.35,.10),bridge(1.18,1.31,.14),stream(2.49),bridge(2.585,.68,.12)], guards:[guard(.27,3),guard(1.75,4)]},
  brokenSpan: {name:'Broken Causeway',tile:1, platforms:[bridge(.55,.78,.13),stream(1.33),bridge(1.425,.66,.13),stream(2.085),bridge(2.18,.92,.13)], guards:[guard(.14,4),guard(2.06,5)]},
  lastPier: {name:'Far Ferry Bank',tile:1, platforms:[bridge(.36,1.01,.14),stream(1.37),bridge(1.465,.88,.12),crate(2.81,.32,.08)], guards:[guard(.39,4),guard(2.54,3)]},
  // Pitfall! surface rooms on the way to the first treasure east of the start.
  logClearing: {name:'Log Clearing',tile:0, platforms:[stream(.83),crate(1.46,.27,.08),crate(2.54,.34,.09)], guards:[guard(.15,2),guard(2.04,3)]},
  threeWells: {name:'Three Spring Wells',tile:1, platforms:[stream(.70),stream(1.61),stream(2.52)], guards:[guard(.14,3),guard(2.35,4)]},
  inkPool: {name:'Ink Pool',tile:1, platforms:[crate(.59,.37,.08),stream(1.57,.11),crate(2.35,.49,.11)], guards:[guard(.25,4),guard(2.58,3)]},
  turtleBacks: {name:'Turtle Ford',tile:1, platforms:[stream(.71),stone(.805),stream(1.145),stone(1.24),stream(1.58),stone(1.675),stream(2.015)], guards:[guard(.21,4),guard(2.47,5)]},
  torii: {name:'Red Arch Path',tile:0, platforms:[bridge(.46,.79,.09),crate(1.33,.32,.16),stream(2.16),bridge(2.34,.88,.13)], guards:[guard(.19,3),guard(1.92,5)]},
  rapids: {name:'Silver Rapids',tile:1, platforms:[stone(.51),stream(.85),bridge(.945,.67,.12),stream(1.615),bridge(1.71,.68,.17),stream(2.39),stone(2.485)], guards:[guard(.08,4),guard(1.57,5),guard(2.83,3)]},
  bell: {name:'Bell Tower',tile:2, platforms:[crate(.53,.36,.07),crate(.89,.38,.14),bridge(1.27,.87,.19),crate(2.6,.37,.11)], guards:[guard(.31,5),guard(2.32,4)]},
  orchardWall: {name:'Orchard Wall',tile:0, platforms:[bridge(.54,.65,.15),crate(1.23,.38,.09),crate(1.95,.36,.16),bridge(2.38,.83,.2)], guards:[guard(.18,5),guard(1.84,3)]},
  cloud: {name:'Cloud Stair',tile:2, platforms:[bridge(.42,.55,.09),bridge(1.03,.63,.14),bridge(1.72,.72,.2),stream(2.44),bridge(2.535,.73,.15)], guards:[guard(.21,5),guard(1.59,4),guard(2.88,5)]},
  reed: {name:'Reed Islands',tile:1, platforms:[stream(.64),stone(.735),stream(1.075),bridge(1.17,.82,.13),stream(1.99),stone(2.085),stream(2.425),bridge(2.52,.62,.1)], guards:[guard(.16,4),guard(1.79,5)]},
  drum: {name:'Drum Terrace',tile:0, platforms:[crate(.46,.37,.14),crate(1.16,.37,.12),crate(1.86,.37,.16),crate(2.56,.37,.18)], guards:[guard(.29,4),guard(1.55,5),guard(2.89,4)]},
  eclipse: {name:'Eclipse Ridge',tile:2, platforms:[crate(.46,.41,.1),bridge(.87,.64,.18),stream(1.51),bridge(1.605,.76,.18),stream(2.365),bridge(2.46,.86,.2)], guards:[guard(.18,5),guard(1.55,5),guard(2.87,5)]},
  lantern: {name:'Hidden Lantern Walk',tile:1, platforms:[bridge(.65,.67),crate(2.13,.53,.15)], guards:[guard(.20,3),guard(2.88,5)]},
  gate: {name:'Moon Gate Approach',tile:2, platforms:[crate(.86,.27,.15),bridge(2.01,.71,.14)], guards:[guard(.22,4),guard(2.64,5)]},
} satisfies Record<string,Section>

// Four lane widths per section. The middle shrine gives a quiet stretch;
// the elevated lantern and the gate approach always finish the route.
type Stop = keyof typeof sections
const posts: Stop[] = ['postyard','brickwalk']
const stairs: Stop[] = ['twinSteps','moatSteps','castleStair']
const ferry: Stop[] = ['pierStair','brokenSpan','lastPier']
const jungle: Stop[] = ['logClearing','threeWells','inkPool','turtleBacks']
const canopy: Stop[] = ['lowBoughs','splitCrowns','highBoughs','canopyDescent']
const routes: Stop[][] = [
  ['trail',...posts,'mill','ford','orchards','grove',...ferry,'shrine','marsh','ridge',...stairs,'lantern','gate'],
  ['trail','orchards','ford',...canopy,'grove','falls','mill',...posts,'shrine','marsh','cranes','ridge',...jungle,'lantern','gate'],
  ['trail',...posts,'market','mill','ford',...jungle,'quarry','orchards','ridge','shrine','pools',...ferry,'grove','cranes','pass',...stairs,'lantern','gate'],
  ['trail','grove',...canopy,'falls','market','roofs',...ferry,'cranes','quarry','ford','shrine',...jungle,'mill','pools','ridge','marsh','pass',...stairs,'lantern','gate'],
  ['trail',...posts,'mill','ford',...canopy,'grove','ridge','market',...jungle,'orchards','quarry','roofs','shrine','falls','pools',...ferry,'cranes','marsh','summit','pass',...stairs,'lantern','gate'],
  ['torii','grove','orchards','orchardWall',...canopy,'market','mill','ford','rapids',...ferry,'pools','ridge','quarry','bell','shrine','marsh',...jungle,'falls','roofs',...posts,'cranes','pass','summit','trail',...stairs,'lantern','gate'],
  ['drum','torii','market','mill',...posts,'grove',...canopy,'orchards','orchardWall','ford','falls','reed',...jungle,'pools','shrine','marsh','rapids',...ferry,'quarry','ridge','cranes','bell','roofs','pass','summit',...stairs,'cloud','trail','eclipse','lantern','gate'],
]
export const courseNames = ['Bamboo Valley','River of Stars','Crane Heights','Lantern City','Jade Summit','Silver Rapids','Moon Eclipse']
export const COURSE_COUNT = routes.length
const SECTION_WIDTH = 4
export const creatures = {
  owl: {name:'Dusk Owl', hp:1},
  roll: {name:'Bramble Roller', hp:1},
  hare: {name:'Spark Hare', hp:2},
}
export type Creature = keyof typeof creatures
type Encounter = {at:number; span:number; rank:number; creature?:Creature}

// Fill the longest quiet stretches between patrols. Always leave time for
// the last shuriken to land before the next target can take damage.
function patrols(stages:Section[], level:number) {
  const wild:Creature[] = level===1 ? ['owl'] : level===2 ? ['roll','owl'] : ['hare','owl','roll']
  const encounters:Encounter[] = []
  let added = 0
  stages.forEach((stage,i)=>{
    const start=i*SECTION_WIDTH
    const patrol:Encounter[]=stage.guards.map(g=>({...g,at:start+g.at,span:.93}))
    if(stage!==sections.shrine && (level>1 || i%2===0)){
      const limit=level>=5 ? 2 : 1
      for(let j=0;j<limit;j++){
        const span=.71-(level-1)*.018
        let gap=0, at=0
        for(const [k,g] of patrol.entries()){
          const end=g.at+g.span
          const space=(patrol[k+1]?.at ?? start+SECTION_WIDTH)-end
          if(space>gap){ gap=space; at=end+(space-span)/2 }
        }
        if(gap<span+.15)break
        patrol.push({at,span,rank:0,creature:wild[added++%wild.length]})
        patrol.sort((a,b)=>a.at-b.at)
      }
    }
    encounters.push(...patrol)
  })
  return encounters
}
export function courseFor(level:number) {
  level=Math.min(COURSE_COUNT,Math.max(1,level))
  const route=routes[level-1]
  const stages=route.map(key=>sections[key])
  const distance=stages.length*SECTION_WIDTH
  const pace=.00021*(1+(level-1)*.065)
  const gateTime=distance/pace
  return {
    level, name:courseNames[level-1], distance, pace, gateTime, duration:Math.ceil(gateTime/1000)*1000+30000,
    platforms:stages.flatMap((s,i)=>s.platforms.map(p=>({...p,start:i*SECTION_WIDTH+p.start}))),
    encounters:patrols(stages,level),
    shrine:route.indexOf('shrine')*SECTION_WIDTH+.45,
    lantern:route.indexOf('lantern')*SECTION_WIDTH+2.49,
    stages, stageAt:(at:number)=>Math.min(stages.length-1,Math.floor(at/SECTION_WIDTH)),
  }
}
export type Course = ReturnType<typeof courseFor>
export function foeAt(course:Course, distance:number, elapsed:number, aspect:number, level:number) {
  const {encounters, gateTime} = course
  const boss = distance >= course.distance
  const index = boss ? encounters.length : encounters.findIndex(e => distance >= e.at && distance < e.at + e.span)
  if (index < 0) return null
  const encounter = encounters[index]
  const creature = encounter?.creature
  const rank = dojoRank(boss ? 6 : encounter.rank)
  const age = elapsed - gateTime
  const encounterMs = boss ? 3400 - Math.max(0,level-3)*200 : encounter.span/course.pace
  const progress = boss ? (age % encounterMs)/encounterMs : (distance - encounter.at) / encounter.span
  const charge = Math.max(0, 1 - Math.abs(progress - .74) / .23)
  const ry = Math.min(boss ? .124 : .092, (boss ? .24 : .18) * aspect)
  const rx = ry / aspect
  const attackStart = boss ? .51 : .48
  const attackEnd = boss ? .69 : .89
  const flight = Math.max(0, Math.min(1, (progress - attackStart) / (attackEnd - attackStart)))
  const travel = creature==='roll' ? progress**1.8 : progress
  const x = boss ? .68 - .47 * charge : .94 - travel * .84 - Math.max(0, travel-.88)*1.46
  const worldX = distance + x - RUNNER_X
  const deck = course.platforms.find(p => worldX >= p.start && worldX <= p.start + p.width)
  const groundY = FLOOR - (deck?.height ?? 0)
  // Owls hold altitude before diving, rollers accelerate along the deck,
  // and hares bound twice, landing beside the scout.
  const lift = creature==='owl' ? .34*(1-Math.min(1,Math.max(0,(progress-.4)/.43))) :
    creature==='roll' ? 0 : creature==='hare' ? .19*Math.abs(Math.sin(Math.min(1,progress/.87)*2*Math.PI)) :
    Math.sin(Math.PI * flight) * (boss ? .19 : .24)
  const y = groundY - ry - lift
  return { index, boss, rank: rank.slug, creature, name: creature ? creatures[creature].name : rank.name,
    maxHp: boss ? 8 + (level-1)*2 : creature ? creatures[creature].hp : Math.ceil(rank.hits/2),
    x, y, groundY, rx, ry, progress, age, flight, encounterMs, charge: boss ? Math.floor(age / encounterMs) : index,
    threatens: boss ? progress >= .51 && progress <= .82 : progress >= .48 }
}
export type Foe = NonNullable<ReturnType<typeof foeAt>>
