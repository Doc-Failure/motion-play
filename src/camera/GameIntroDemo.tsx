import {manualInstructions} from './manualInstructions'
import rally from '../assets/intros/sunset-rally.mp4'
import crossing from '../assets/intros/puddle-crossing.mp4'
import gateRun from '../assets/intros/moon-gate-run.mp4'
import {GestureDemo} from './GestureDemo'
import {keeperInstructions,rallyInstructions} from '../minigames/camera-sports/rallyFormation'
import snap from '../assets/intros/shadow-snap.mp4'
import marble from '../assets/intros/marble-bowling.mp4'
import race from '../assets/intros/kangaroo-race.mp4'
import keeper from '../assets/intros/goalkeeper.mp4'
import net from '../assets/intros/net-rally.mp4'
import hoops from '../assets/intros/six-hoops.mp4'
import ufos from '../assets/intros/ufo-juggler.mp4'
import ghosts from '../assets/intros/ghost-catcher.mp4'
import {useEffect,useRef} from 'react'
import {getGameBySlug} from '../app/catalog'
import bubbles from '../assets/intros/bubble-battle.mp4'
import dojo from '../assets/intros/ninja-training.mp4'
import wipe from '../assets/intros/window-wipe.mp4'
import football from '../assets/intros/keep-ups.mp4'
import boxing from '../assets/intros/punch-arena.mp4'
const demos:Record<string,{video:string;instruction:string}>={
 ...(import.meta.env.DEV ? {jenga:{video:'/src/assets/intros/jenga.mp4',instruction:'Hold on a lower block, then slide your hand sideways to pull. Hold over a top slot to stack it. Keep the tower balanced!'},
 'floor-is-lava':{video:'/src/assets/intros/floor-is-lava.mp4',instruction:'Keep both feet in view. Step onto the grass before the island disappears and the lava arrives!'}} : {}),
 'shadow-snap':{video:snap,instruction:'Step back until your whole body fits. Fill the cutout and tuck in any red edges before the shutter clicks.'},
 'marble-bowling':{video:marble,instruction:'Sweep up toward the pins. Bowl ten frames with up to two balls each. A strike adds your next two balls, a spare adds your next one. Earn bonus balls in frame ten!'},
 'sunset-rally':{video:rally,instruction:'Lean left or right to steer. Stand in the middle to return to center. Dodge traffic and grab stars. Three in a row earn a bonus!'},
 'puddle-crossing':{video:crossing,instruction:'Swipe up to hop one row. Swipe left or right to dodge traffic. Reach the pond across eight rows. The median saves your progress. At the pond, each heart earns a bonus point. Arrow keys and buttons work too.'},
 'moon-gate-run':{video:gateRun,instruction:'You run automatically. Keep your hips in view and jump at the arrows. Swat enemies on screen to throw stars. Beat Thunder Oni to unlock the next trail!'},
 'kangaroo-race':{video:race,instruction:'Your kangaroo runs automatically. Keep your hips in view and jump over obstacles!'},
 'goalkeeper':{video:keeper,instruction:'Watch the footballer above. React to the shot and block the ball below with your hands or body!'},
 'net-rally':{video:net,instruction:'Stand on your side. Bump the ball over the net. Alone? Play on the left against the robot.'},
 'six-hoops':{video:hoops,instruction:'Stand back with room to move. Bump falling balls sideways into a hoop with your head or body!'},
 'jump-rush':{video:race,instruction:'Step back until your hips are visible. You control the kangaroo: jump to make it hop over hurdles!'},
 'ufo-juggler':{video:ufos,instruction:'Wave to spin saucers up. Coast when hot. Rescue them into orbit!'},
 'ghost-catcher':{video:ghosts,instruction:'Rub ghosts until they pop. Swat bats. Five escapes and you’re out!'},
 'bubble-battle':{video:bubbles,instruction:'Pop the bubbles. Keep clear of bombs.'},
 'ninja-training':{video:dojo,instruction:'Swat leaping ninjas until they tumble. Watch the gold health ring shrink with each hit. A ninja that gets through costs one heart.'},
 'window-wipe':{video:wipe,instruction:'Sweep away soap. Rub the ink spots.'},
 ...(import.meta.env.DEV?{'rocket-rumble':{video:'/src/assets/intros/rocket-rumble.mp4',instruction:'Tag matching rockets. Hit the switch.'}}:{}),
 'keep-ups':{video:football,instruction:'Keep the ball up. Three lives — watch for wind!'},
 'punch-arena':{video:boxing,instruction:'Jab the robot. Duck or lean away when it winds up.'},
}
function instructions(game:string,players:number,solo:string) {
 if(game==='goalkeeper'&&players>1)return keeperInstructions(players)
 if(game==='shadow-snap'&&players>1)return 'Each player fills one cutout. Fit together for the photo. Red spill and empty space cost points.'
 if(game==='net-rally')return rallyInstructions(players)
 if(players>1&&game==='window-wipe')return 'Everyone cleans the same window. Sweep your area and scrub the ink together!'
 return solo
}
export function GameIntroDemo({game,players=1,manualMode}:{game:string;players?:number;manualMode?:boolean}){
 const ref=useRef<HTMLVideoElement>(null),details=getGameBySlug(game),demo=demos[game]??{video:bubbles,instruction:details?.rules??'Move your arms to play.'}
 useEffect(()=>{
  const query=window.matchMedia?.('(prefers-reduced-motion: reduce)')
  const update=()=>{if(query?.matches||document.documentElement.classList.contains('reduce-motion'))ref.current?.pause();else void ref.current?.play().catch(()=>undefined)}
  update();query?.addEventListener('change',update);return()=>query?.removeEventListener('change',update)
 },[])
 return <div className="game-intro-demo">
  {import.meta.env.DEV&&!demos[game]&&details?<GestureDemo kind={details.input} title={details.title}/>:<video ref={ref} src={demo.video} autoPlay muted loop playsInline preload="auto" aria-label={`${details?.title??'Game'} movement demonstration`}/>}
  <div><small>{manualMode?'Mouse & keyboard':'How to play'}</small><h1>{details?.title??'Let’s play'}</h1><p>{(manualMode && manualInstructions(game,players)) || instructions(game,players,demo.instruction)}</p></div>
 </div>
}
