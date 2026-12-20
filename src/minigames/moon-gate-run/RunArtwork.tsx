import { Wildlife } from './Wildlife'
import { FLIGHT_MS, type Throw } from './contact'
import { Sprite, Effect } from './Sprites'
import { runnerCel, enemyCel, playerBadge } from './animation'
import { FLOOR, type Course, RUNNER_X, type Foe } from './course'
import type { Runner } from './MoonGateModel'

const pct = (n:number) => n*100+'%'
const VISTA_SPEED = .56
const VISTA_SPACING = .74
const ROAD_LIPS = [30,25,26,26] // top row of solid ground in each 68px atlas cell

// The scenery cells end part-way through a mountain or bridge. Turn the
// drawing back at the summit / centre of the arch, with a small overlap so
// fractional-pixel scrolling cannot expose the transparent atlas gutter.
function Vista({art,frame,x,index}:{art:'bamboo'|'river';frame:number;x:number;index:number}) {
  const join=art==='river' ? .79 : .84
  const side=index%2 ? .81 : 1.16
  const end=join*(1+side)
  return <div className="gate-vista" data-terrain={art}
    style={{left:pct(x),scale:index%2 ? '-1 1' : undefined,transformOrigin:pct(join)+' 50%'}}>
    <Sprite sheet={art} frame={frame} style={{position:'absolute',clipPath:`inset(0 ${pct(1-join-.006)} 0 0)`}}/>
    <Sprite sheet={art} frame={frame} style={{position:'absolute',transformOrigin:pct(join)+' 50%',
      transform:`scaleX(${-side})`,clipPath:`inset(0 ${pct(1-join)} 0 0)`}}/>
    <span className="gate-bank" style={{left:0}}/>
    <span className="gate-bank" style={{left:pct(end),transform:'scaleX(-1)'}}/>
  </div>
}

// Blend the two ground patterns inside one tile at a change of terrain.
// Their opaque regions overlap, so the sky never shows through the soil.
function RoadTile({tile,previous,x,mirrored}:{tile:number;previous:number;x:number;mirrored:boolean}) {
  const edge=mirrored?'left':'right'
  const layer=(frame:number,maskImage?:string)=><Sprite sheet="road" frame={frame} faceLeft={mirrored}
    style={{height:pct((1-FLOOR)*68/(68-ROAD_LIPS[frame])),maskImage}}/>
  return <div style={{left:`calc(${pct(x)} - 2px)`}}>
    {tile!==previous && layer(previous,`linear-gradient(to ${edge},black 60%,transparent 80%)`)}
    {layer(tile,tile===previous?undefined:`linear-gradient(to ${edge},transparent 20%,black 60%)`)}
  </div>
}

export function Landscape({course,distance,time,openAge,reduced,players}: {course:Course;distance:number;time:number;openAge:number;reduced:boolean;players:number}) {
  const scroll = distance/players
  const tilePosition = scroll*4
  const roadOffset = tilePosition%1
  const vistaPosition = scroll*VISTA_SPEED
  const first = Math.floor(vistaPosition/VISTA_SPACING)
  const terrainAt = (at:number) => course.stages[course.stageAt(Math.max(0,at))].tile
  const roadAt = (i:number) => openAge>=0 ? 3 : terrainAt(i*players/4)
  return <>
    <div className="gate-landscape" aria-hidden="true">
      <div className="gate-foothills" style={{backgroundPositionX:`${-scroll*24}cqw`}}/>
      {[-1,0,1,2].map(offset=>{
        const i=first+offset
        const x=i*VISTA_SPACING-vistaPosition+.31
        if(x<-.67 || x>1.16)return null
        const at=i*VISTA_SPACING*players/VISTA_SPEED
        const art=terrainAt(at)===1?'river':'bamboo'
        const frame=reduced?0:(Math.floor(time/(art==='river'?155:390))+i+4)%4
        return <Vista key={i} art={art} frame={frame} x={x} index={i}/>
      })}
      {course.distance-distance<1.6 && <Sprite sheet="gate" action={openAge<0?'gate-closed':'gate-opening'}
        frame={openAge<0?0:reduced?3:Math.min(3,Math.floor(openAge/220))}
        className="gate-door" style={{left:pct(.72+(course.distance-distance)*.48),width:'min(26%,41cqh)',height:'auto',aspectRatio:'1'}}/>}
    </div>
    <div className="gate-road" aria-hidden="true">{[0,1,2,3,4].map(i=>{
      const index=i+Math.floor(tilePosition)
      return <RoadTile key={index} tile={roadAt(index)} previous={roadAt(index-1)}
        mirrored={index%2===1} x={(i-roadOffset)/4}/>
    })}</div>
  </>
}

export function TrailRunner({course,r,time,gateAge,distance,reduced}: {course:Course;r:Runner;time:number;gateAge:number;distance:number;reduced:boolean}) {
  const pose=runnerCel(r,time,gateAge,reduced)
  const surface=course.platforms[r.obstacle]
  const floor=surface && distance>=surface.start && distance<=surface.start+surface.width ? surface.height : 0
  const fall = r.life ? 0 : Math.min(1,(time-r.hurtAt)/400)
  const height=r.height*(1-fall)+floor*fall
  const stride = time%540
  const footAge = pose.action==='run' && !reduced ? stride%270 : 1000
  const dustAge = Math.min(time-r.jumpAt,time-r.landAt,footAge)
  const dust = dustAge===time-r.landAt ? 'landing-dust' : dustAge===time-r.jumpAt ? 'push-off-dust' : 'foot-dust'
  const wonAge = r.won ? time-r.fallen!.at : 0
  const victoryHop=r.won && !reduced ? Math.max(0,Math.sin(wonAge/460*2*Math.PI))*.025 : 0
  return <>
    <Sprite sheet="shadow" frame={Math.min(3,Math.floor(Math.max(0,height-floor)*14))} className="gate-shadow"
      style={{left:pct(RUNNER_X),bottom:pct(1-FLOOR+floor),width:'min(22%,11cqh)',height:'1.6%'}}/>
    <div className="gate-runner" data-airborne={!r.grounded} style={{left:pct(RUNNER_X),bottom:pct(1-FLOOR+height+victoryHop)}}>
      <Sprite {...pose} rank="leaf"/>
      <img className="gate-badge" src={playerBadge(r.id)} alt={`Player ${r.id}`}/>
      <Effect row={3} age={time-r.hurtAt} duration={520} reduced={reduced} label="heart-loss"
        style={{left:'-15%',top:'-22%',width:'42%',height:'42%'}}/>
      <Effect row={4} age={time-r.rewardAt} duration={520} reduced={reduced} label="landing-reward"
        style={{right:'-18%',top:'-24%',width:'46%',height:'46%'}}/>
      {time-r.rewardAt < 520 && <strong className="gate-bonus">+5</strong>}
    </div>
    {(!reduced || time-r.landAt<200) && <Effect row={0} age={dustAge} duration={195} reduced={reduced} label={dust}
      style={{left:pct(RUNNER_X-.10),bottom:pct(1-FLOOR+floor),width:dust==='landing-dust'?'15%':'10%',height:dust==='push-off-dust'?'6%':'4%'}}/>}
  </>
}

export function Shuriken({shot,time,reduced}: {shot:Throw;time:number;reduced:boolean}) {
  const t = Math.min(1, (time-shot.start)/FLIGHT_MS)
  const {handX, handY, target} = shot
  const point = (p:number) => ({
    x: handX + (target.x-handX)*p,
    y: handY + (target.y-handY)*p - (reduced ? 0 : .035*4*p*(1-p)),
  })
  const head = point(t), tail = point(Math.max(0, t-.17))
  return <>
    {!reduced && <svg className="gate-streak" aria-hidden="true" viewBox="0 0 1 1" preserveAspectRatio="none">
      <line x1={tail.x} y1={tail.y} x2={head.x} y2={head.y} stroke="#fff1a8" strokeWidth="4" strokeLinecap="round" vectorEffect="non-scaling-stroke"/>
    </svg>}
    <img className="gate-shuriken" data-sprite="shuriken" alt="" src="/assets/minigames/moon-gate-run/shuriken.svg"
      style={{left:pct(head.x),top:pct(head.y),rotate:(reduced?0:t*470)+'deg'}}/>
  </>
}

export function Enemy({foe,r,time,reduced,defeatAge,enabled,onSwat}: {
  foe:Foe;r:Runner;time:number;reduced:boolean;defeatAge:number|null;enabled:boolean;onSwat():void
}) {
  const defeated=defeatAge!==null
  const pose=foe.creature ? null : enemyCel(foe,time,r.hitAt,defeatAge,reduced)
  const fall=defeatAge===null?0:Math.min(1,defeatAge/(foe.boss?630:390))
  const y=foe.y+(foe.groundY-foe.ry-foe.y)*fall
  const hitAge=defeatAge ?? time-r.hitAt
  const launchAge=(foe.progress-(foe.boss ? .51 : .48))*foe.encounterMs
  return <button type="button" className="gate-foe" data-boss={foe.boss}
    aria-label={`Swat Player ${r.id} ${foe.name}, ${defeated?0:r.hp} health`} disabled={defeated||!enabled}
    style={{left:pct(foe.x),top:pct(y),width:pct(foe.rx*2),height:pct(foe.ry*2)}} onClick={onSwat}>
    {foe.creature ? <Wildlife kind={foe.creature} progress={foe.progress} time={time} hitAge={hitAge} fall={fall} reduced={reduced}/> :
      pose && <Sprite {...pose} rank={foe.rank} faceLeft/>}
    {!defeated && <svg className="gate-hp" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="47"/><circle cx="50" cy="50" r="47"
      pathLength="100" strokeDasharray={`${100*r.hp/foe.maxHp} 100`} transform="rotate(-90 50 50)"/></svg>}
    {!defeated && <span className="gate-target" style={{translate:foe.x>.81?'-85%':foe.x<.19?'-12%':'-50%'}}>{foe.name} · {r.hp}/{foe.maxHp}</span>}
    {defeated && !foe.boss && <strong className="gate-bonus">+10</strong>}
    <Effect row={1} age={hitAge} duration={235} reduced={reduced} label="hit-burst" style={{left:'24%',top:'24%',width:'52%',height:'52%'}}/>
    {!defeated && !foe.creature && <Effect row={1} age={launchAge} duration={220} reduced={reduced} label="takeoff-burst"
      style={{right:'-5%',bottom:0,width:'44%',height:'44%'}}/>}
    {foe.boss && !defeated && <Effect row={2} age={(foe.progress-.69)*foe.encounterMs} duration={340} reduced={reduced} label="slam-wave"
      style={{left:'-20%',bottom:'-7%',width:'140%',height:'31%'}}/>}
  </button>
}
