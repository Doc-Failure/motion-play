/* global document -- evaluated inside the local Playwright canvas page */
// Original local stick-figure tutorials. No camera images or external assets.
import {chromium} from '@playwright/test'
import {spawn} from 'node:child_process'
import {mkdir,readFile} from 'node:fs/promises'
import {resolve} from 'node:path'
const directory=resolve('src/assets/intros');await mkdir(directory,{recursive:true})
const browser=await chromium.launch({headless:true}),page=await browser.newPage()
await page.setContent('<canvas width="320" height="180"></canvas>')
for(const game of (process.env.INTRO_GAME?[process.env.INTRO_GAME]:['bubble-battle','ninja-training','window-wipe','rocket-rumble','beat-freak','punch-arena','keep-ups','ghost-catcher','ufo-juggler','jump-rush','six-hoops','goalkeeper','net-rally','kangaroo-race','marble-bowling','shadow-snap','jenga','moon-gate-run','puddle-crossing','sunset-rally'])){
 const dojoArt=game==='ninja-training'?await Promise.all(['leaf-actions','leaf-flight','leaf-dojo'].map(async name=>
  'data:image/webp;base64,'+(await readFile(resolve('public/assets/minigames/paper-dojo',name+'.webp'))).toString('base64'))):[]
 if(game==='ninja-training')dojoArt.push('data:image/svg+xml;base64,'+(await readFile(resolve('src/minigames/ninja-training/launch-burst.svg'))).toString('base64'))
 if(game==='moon-gate-run')for(const path of ['moon-gate-run/crate','paper-dojo/violet-flight','moon-gate-run/animation/leaf','moon-gate-run/animation/effects']){
  dojoArt.push('data:image/webp;base64,'+(await readFile(resolve('public/assets/minigames',path+'.webp'))).toString('base64'))
 }
 if(game==='puddle-crossing')for(const name of ['duck','hop','van']){
  dojoArt.push('data:image/webp;base64,'+(await readFile(resolve('public/assets/minigames/puddle-crossing',name+'.webp'))).toString('base64'))
 }
 const frames=await page.evaluate(async ({game,dojoArt})=>{
  const dojo=await Promise.all(dojoArt.map(async url=>{const img=document.createElement('img');img.src=url;await img.decode();return img}))
  const canvas=document.querySelector('canvas'),c=canvas.getContext('2d'),output=[]
  const line=(points,color='#29313c',width=5)=>{c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()}
  const circle=(x,y,r,color,outline='#29313c')=>{c.fillStyle=color;c.strokeStyle=outline;c.lineWidth=2;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();c.stroke()}
  for(let frame=0;frame<72;frame++){
   const t=frame/72,phase=frame%18/18,beat=Math.floor(frame/18),s=Math.sin(t*Math.PI*4)
   c.fillStyle='#fff';c.fillRect(0,0,320,180)
   let center=160,left=[115,95],right=[205,95]
   if(game==='sunset-rally'){
    const steer=Math.sin(t*2*Math.PI)
    center=69+steer*21
    left=[center-25,74-steer*12];right=[center+25,74+steer*12]
    c.fillStyle='#b4decd';c.fillRect(141,16,171,145)
    c.fillStyle='#586174';c.beginPath();c.moveTo(202,31);c.lineTo(250,31);c.lineTo(310,161);c.lineTo(143,161);c.fill()
    for(const dir of [-1,1])line([[226+dir*8,31],[226+dir*28,160]],'#ffefbb',2)
    const car=226+Math.max(-1,Math.min(1,steer*1.6))*43
    line([[car-10,134],[car+10,134]],'#29313c',15)
    line([[car-12,130],[car+12,130]],'#ff7057',11)
    line([[car-6,122],[car+6,122]],'#95ddfc',7)
    circle(226+(t<.5?1:-1)*(20+phase*12),54+phase*50,7,'#ffd659')
    line([[215,76],[233,76]],'#a48ada',11)
   }else if(game==='puddle-crossing'){
    center=72;left=[48,104]
    const gesture=Math.min(1,phase*2)
    right=[105+5*gesture,117-41*gesture]
    c.fillStyle='#bad99b';c.fillRect(152,17,158,142)
    c.fillStyle='#5c606d';c.fillRect(152,50,158,72)
    line([[157,86],[304,86]],'#f7df9d',2)
    c.fillStyle='#81cbc7';c.fillRect(161,23,140,21)
    c.drawImage(dojo[2],157+106*t,56,40,26)
    c.drawImage(dojo[gesture<1?1:0],225,126-26*(beat+gesture)-4*Math.sin(Math.PI*gesture),23,28)
   }else if(game==='moon-gate-run'){
    center=124;left=[95,99];right=[152,88]
    line([[12,150],[309,150]],'#846947',3)
    const actor=dojo[2],cell=actor.width/6
    const action=t<.18 ? frame%6 : t<.29 ? 7 : t<.44 ? 15 : t<.55 ? 8 : t<.7 ? 12 : t<.82 ? 13 : 14
    const lift=t<.55?Math.sin(t/.55*Math.PI)*32:0
    c.drawImage(actor,action%6*cell,Math.floor(action/6)*cell,cell,cell,31,99-lift,51,51)
    if(t<.55){
     c.drawImage(dojo[0],230-340*t,130,36,20)
     c.translate(0,-Math.sin(t/.55*Math.PI)*40)
    }else{
     const reach=Math.sin((t-.55)/.45*Math.PI)
     right=[152+38*reach,88-19*reach]
     const size=dojo[1].naturalHeight
     if(t<.79)c.drawImage(dojo[1],size,0,size,size,185,44,45,45)
     else {
      const fx=dojo[3],cell=fx.width/4,index=Math.min(3,Math.floor((t-.79)*20))
      c.drawImage(fx,index*cell,cell,cell,cell,172,45,53,49)
     }
    }
   }else if(game==='ninja-training'){
    center=113;left=[79,106]
    c.drawImage(dojo[2],247,38,69,120)
    const flight=Math.max(0,Math.min(1,(t-.18)/.54)),x=250-flight*90,y=78-26*Math.sin(flight*Math.PI)
    if(t<.74){
     c.save();c.translate(x,y);c.scale(-1,1);if(flight>0){
      const size=dojo[1].naturalHeight,frame=Math.min(2,Math.floor(flight*3))
      c.drawImage(dojo[1],frame*size,0,size,size,-22,-22,44,44)
      c.beginPath();c.arc(0,0,22,0,Math.PI*2);c.strokeStyle='#f9d26e';c.lineWidth=2;c.stroke()
      const burst=flight*4.8
      if(burst<1){
       const size=17*(.55+burst*1.05)
       c.globalAlpha=Math.min(1,(1-burst)*2)
       c.drawImage(dojo[3],-20-size/2,18-size/2,size,size)
      }
     }else{
      const size=dojo[0].naturalHeight
      c.drawImage(dojo[0],(t<.08?0:1)*size,0,size,size,-22,-22,44,44)
     }
     c.restore()
    }else{
     for(let i=0;i<6;i++){const a=i*Math.PI/3,r=8+(t-.74)*90;line([[x+Math.cos(a)*r,y+Math.sin(a)*r],[x+Math.cos(a)*(r+5),y+Math.sin(a)*(r+5)]],'#e9ad35',3)}
    }
    const reach=Math.max(0,1-Math.abs(t-.73)*6)
    right=[137+27*reach,101-22*reach]
   }else if(game==='jenga'){
    center=81;left=[56,96]
    const pull=Math.min(1,Math.max(0,(t-.22)*5)), lift=Math.min(1,Math.max(0,(t-.47)*3))
    const block=(x,y,fill)=>{c.fillStyle=fill;c.strokeStyle='#503b32';c.lineWidth=2;c.fillRect(x,y,25,13);c.strokeRect(x,y,25,13)}
    for(let row=0;row<5;row++)for(let col=0;col<3;col++){
     if(row!==2||col!==0)block(190+col*26,133-row*14,row%2?'#e9b67b':'#f4cf94')
    }
    const x=190-34*pull+60*lift,y=105-42*lift
    block(x,y,'#ffca64');right=[x+6,y+8]
   }else if(game==='shadow-snap'){
    const lift=Math.min(1,t*1.7)
    const figure=(pose,color)=>{
     circle(160,47,13,color,color);line([[160,60],[160,105]],color,24)
     for(const sign of [-1,1]){
      line([[160+sign*8,70],[160+sign*27,68-15*pose],[160+sign*38,92-66*pose]],color,12)
      line([[160+sign*5,105],[160+sign*13,139],[160+sign*18,156]],color,13)
     }
    }
    c.fillStyle='#fff';c.fillRect(0,0,320,180)
    figure(1,'#534552')
    figure(lift,lift===1?'#73bcaa':'#bb6654')
    if(lift===1)line([[219,73],[229,84],[247,61]],'#187751',6)
    if(game==='moon-gate-run')c.resetTransform()
   output.push(canvas.toDataURL('image/png').split(',')[1]);continue
   }else if(game==='marble-bowling'){
    center=82;left=[58,107]
    const sweep=Math.max(0,Math.min(1,(t-.18)*4)),roll=Math.max(0,Math.min(1,(t-.40)*2.9))
    right=[119+12*sweep,130-65*sweep]
    line([[175,150],[195,40],[267,40],[286,150]],'#c7a26b',4)
    for(let row=3;row>=0;row--)for(let col=0;col<=row;col++){
     const x=230+(col-row/2)*15,y=78-row*8
     c.save();c.translate(x,y);c.rotate(Math.max(0,Math.min(1,(t-.72)*7))*(x<230?-1:1)*1.25)
     line([[0,0],[0,-10]],'#393242',10);line([[0,0],[0,-10]],'#fff5da',6);line([[-2,-7],[2,-7]],'#de6556',2);c.restore()
    }
    circle(230,135-66*roll,8,'#70d5db')
   }else if(game==='goalkeeper'){
    center=105;const bx=235-100*t,by=35+110*t;right=[140+(bx-140)*t,95+(by-95)*t]
    circle(235,15,7,'#e8b986');line([[235,23],[235,40]],'#ed705e',9);line([[232,40],[226,52]],'#29313c',4);line([[238,40],[249,45+Math.sin(t*Math.PI)*8]],'#29313c',4)
    circle(bx,by,5+t*7,'#fff6df');circle(bx,by,2+t*3,'#29313c')
   }else if(game==='net-rally'){
    center=95;left=[65,100];right=[135,80];line([[220,80],[220,165]],'#72b779',6);circle(130+t*160,95-Math.sin(t*Math.PI)*65,10,'#ffe17a')
   }else if(game==='six-hoops'){
    for(const x of [28,292])for(const y of [50,95,140]){line([[x-15,y],[x-10,y+18],[x+10,y+18],[x+15,y]],'#72b779',2);line([[x-15,y],[x+15,y]],'#f28c46',4)}
    center=150;left=[115,95];right=[195,85];const contact=.35;
    const x=t<contact?160:160+(292-160)*(t-contact)/(1-contact),y=t<contact?8+t/contact*25:33+(95-33)*(t-contact)/(1-contact)-Math.sin((t-contact)/(1-contact)*Math.PI)*35;
    circle(x,y,9,'#f5a052');line([[x-8,y],[x+8,y]],'#29313c',1)
    }else if((game==='jump-rush'||game==='kangaroo-race')){
    center=100;left=[75,95];right=[125,95]
    const hop=Math.max(0,Math.sin((t-.25)*Math.PI*3))*35,ky=117-hop
    line([[215,ky],[185,ky+22],[165,ky+25]],'#b87f4a',9)
    circle(211,ky-3,15,'#d7a16a');line([[216,ky+9],[232,ky+20],[208,ky+20]],'#d7a16a',9)
    line([[220,ky-28],[215,ky-53],[225,ky-35],[235,ky-52]],'#d7a16a',6)
    circle(225,ky-28,12,'#d7a16a');circle(235,ky-25,7,'#d7a16a');circle(229,ky-31,2,'#29313c')
    c.fillStyle='#29313c';c.font='12px sans-serif';c.fillText('YOU',199,173)

    const x=290-t*300;line([[20,155],[300,155]],'#72b779',4);line([[x,153],[x,123],[x+25,123],[x+25,153]],'#efb56f',6)
   }else if(game==='ufo-juggler'){
    const x=235,y=105-t*80,spin=t<.45||t>.7
    if(spin)right=[x+Math.sin(t*Math.PI*24)*15,y+8];else right=[205,110]
    c.fillStyle='#b7e8eb';c.strokeStyle='#30334f';c.lineWidth=2;c.beginPath();c.ellipse(x,y-8,12,14,0,0,Math.PI*2);c.fill();c.stroke();circle(x,y-8,5,'#b8d78b');c.fillStyle='#b4a2db';c.beginPath();c.ellipse(x,y+3,25,8,0,0,Math.PI*2);c.fill();c.stroke()
    line([[x,y+12],[x,y+25]],'#f5c847',4);line([[205,18],[270,18]],'#91cfd0',2)
    c.fillStyle='#30334f';c.font='12px sans-serif';c.textAlign='center';c.fillText(spin?'WAVE':'COAST',235,151)
   }else if(game==='ghost-catcher'){
    const x=235,y=65,r=18+phase*9;right=[x+Math.sin(t*Math.PI*16)*12,y+Math.cos(t*Math.PI*16)*12];left=[125,95]
    if(phase<.85){c.fillStyle='#c6e9de';c.strokeStyle='#49385e';c.lineWidth=3;c.beginPath();c.arc(x,y,r,Math.PI,0);c.lineTo(x+r,y+r);c.lineTo(x,y+r*.7);c.lineTo(x-r,y+r);c.closePath();c.fill();c.stroke();circle(x-6,y,2,'#49385e');circle(x+6,y,2,'#49385e')}
    else for(let j=0;j<8;j++){const a=j*Math.PI/4;circle(x+Math.cos(a)*32,y+Math.sin(a)*32,3,'#f5c847')}
   }else if(game==='keep-ups'){
    center=160+Math.sin(t*Math.PI*2)*35;const y=30-Math.sin(t*Math.PI*4)**2*20
    circle(center,y,10,'#fff6df');circle(center,y,4,'#29313c');left=[center-30,74];right=[center+30,74];line([[25,158],[295,158]],'#72b779',4)
   }else if(game==='punch-arena'){

    center=105;c.fillStyle='#dcaa7c';c.strokeStyle='#29313c';c.lineWidth=3;c.fillRect(213,42,46,43);c.strokeRect(213,42,46,43);c.fillRect(209,87,52,54);c.strokeRect(209,87,52,54);line([[221,58],[251,58]],'#29313c',8);circle(206,93,14,'#ed8b7d');circle(265,93,14,'#bfa6e4')
    if(t<.55){right=[140+Math.sin(t/.55*Math.PI*2)**2*90,65];left=[80,75]}else{center=80;left=[65,110];right=[115,110];circle(175-(t-.55)*150,65,19,'#ed8b7d');line([[55,77],[90,77]],'#efb56f',5)}
   }else if(game==='window-wipe'){

    c.strokeStyle='#7ba5b0';c.lineWidth=3;c.strokeRect(35,13,250,149)
    for(let i=0;i<14;i++)circle(50+i%7*36,39+Math.floor(i/7)*70,17,'#c5e4eb','#c5e4eb')
    left=[95+s*35,80+Math.cos(t*Math.PI*4)*30];right=[225-s*35,80+Math.cos(t*Math.PI*4)*30]
    line([[70,75],[115,55],[85,110]],'#fff',16);line([[215,75],[250,95],[220,120]],'#fff',16)
   }else if(game==='beat-freak'){
    const turn=Math.floor(t*2),progress=t*2-turn,pads=[66,254],x=pads[turn]
    pads.forEach((px,i)=>{c.fillStyle=i?'#e99eb2':'#eea67b';c.strokeStyle='#29313c';c.lineWidth=3;c.fillRect(px-23,60,46,46);c.strokeRect(px-23,60,46,46);circle(px,83,14,'#fff6df')})
    c.fillStyle=progress>.53?'#ffe17a':'#fff6df';c.fillRect(x-39,29,78,23);c.strokeRect(x-39,29,78,23)
    c.fillStyle='#29313c';c.textAlign='center';c.font='bold 14px sans-serif';c.fillText(progress>.53?'HIT!':'Get ready',x,46)
    const reach=Math.max(0,Math.min(1,(progress-.53)*7,(1-progress)*7)),rest=turn?204:116,hand=[rest+(x-rest)*reach,93-10*reach]
    if(turn)right=hand;else left=hand
   }else if(game==='rocket-rumble'){
    for(const x of [76,244]){c.fillStyle='#f5cf70';c.strokeStyle='#29313c';c.lineWidth=2;c.beginPath();c.moveTo(x-9,66);c.lineTo(x,47);c.lineTo(x+9,66);c.lineTo(x+8,90);c.lineTo(x-8,90);c.closePath();c.fill();c.stroke()}
    c.fillStyle='#7ba5b0';c.fillRect(146,138,28,13);line([[160,138],[160,119]],'#29313c',4);line([[149,118],[172,118]],'#ef9eab',7)
    if(beat===0)left=[76,70];else if(beat===1)right=[244,70];else{left=[155,115+phase*18];right=[166,115+phase*18]}
    if(beat===3)for(let i=0;i<8;i++){const a=i*Math.PI/4;line([[160+Math.cos(a)*20,44+Math.sin(a)*20],[160+Math.cos(a)*(25+phase*20),44+Math.sin(a)*(25+phase*20)]],'#edb75f',3)}
   }else{
    const target=beat%2===0?[68,70]:[252,70],reach=Math.sin(phase*Math.PI)
    if(game==='ninja-training'){center=160+Math.sin(t*Math.PI*2)*14;c.fillStyle='#71a8b2';c.strokeStyle='#29313c';c.fillRect(target[0]-9,target[1]-12,18,24);c.strokeRect(target[0]-9,target[1]-12,18,24);line([[target[0]-5,target[1]-4],[target[0]+5,target[1]-4]],'#fff4d8',4)}
    else circle(target[0],target[1],14,'#a5dfe9')
    const hand=[center+(target[0]-center)*reach,90+(target[1]-90)*reach];if(beat%2===0)left=hand;else right=hand
    if(reach>.95){line([[target[0]-15,target[1]-17],[target[0]-22,target[1]-23]],'#f4ba5c',3);line([[target[0]+15,target[1]-17],[target[0]+22,target[1]-23]],'#f4ba5c',3)}
   }
   if(game==='punch-arena'&&t>=.55)c.translate(0,25)
   if((game==='jump-rush'||game==='kangaroo-race'))c.translate(0,-Math.max(0,Math.sin((t-.25)*Math.PI*3))*35)
   circle(center,48,12,'#fff6df');line([[center,61],[center,113]]);line([[center,77],[center-18,85],left]);line([[center,77],[center+18,85],right]);line([[center,113],[center-15,147]]);line([[center,113],[center+15,147]])
   circle(...left,4,'#efb56f');circle(...right,4,'#efb56f')
   if(game==='punch-arena'&&t>=.55)c.translate(0,-25)
   if((game==='jump-rush'||game==='kangaroo-race'))c.resetTransform()
   if(game==='moon-gate-run')c.resetTransform()
   output.push(canvas.toDataURL('image/png').split(',')[1])
  }
  return output
 },{game,dojoArt})
 const child=spawn(process.env.FFMPEG_PATH??'ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','24','-i','pipe:0','-an',...(['marble-bowling','shadow-snap','jenga','moon-gate-run','puddle-crossing','sunset-rally'].includes(game)?['-vf','fps=12,scale=192:108']:[]),'-c:v','libx264','-preset','slow','-crf',game==='marble-bowling'?'34':'30','-pix_fmt','yuv420p','-movflags','+faststart',resolve(directory,`${game}.mp4`)],{stdio:['pipe','inherit','inherit']})
 for(const frame of frames)if(!child.stdin.write(Buffer.from(frame,'base64')))await new Promise(resolve=>child.stdin.once('drain',resolve))
 child.stdin.end();await new Promise((resolve,reject)=>child.once('exit',code=>code===0?resolve():reject(new Error(`ffmpeg ${code}`))))
 process.stdout.write(`${game}: rendered 3 second tutorial\n`)
}
await browser.close()
