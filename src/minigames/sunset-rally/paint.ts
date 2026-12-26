import {DURATION, routes, type Driver, type Gate} from './RallyModel'

type Brush = CanvasRenderingContext2D
const ink='#263049'
const cream='#fff5cf'
const paints=['#ff5549','#30d0d6','#b591ff','#9ad94f']
// Sky, horizon, far peaks, nearer hills, shoulder, verge, road.
const colors=[
  ['#69cce9','#ffdea0','#93b3cc','#588fa2','#ffe0ac','#6bcbbb','#50536a'],
  ['#71bdd9','#ffcb88','#da8b69','#b05c52','#ffcb76','#e5965b','#625260'],
  ['#7aceef','#fdf2be','#a2c8a9','#588e83','#c5dd77','#83b566','#505d6e'],
  ['#8cacec','#ffddda','#c0c6ed','#829eca','#fff8f1','#c4e6f4','#525c82'],
  ['#674583','#ff9571','#a46285','#604377','#ec9c89','#88547d','#41375c'],
]

// All silhouettes are static. Only their transforms change with distance.
const paths=new Map<string,Path2D>()
function shape(c:Brush,path:string,fill:string,stroke=ink,width=2){
  let p=paths.get(path)
  if(!p){p=new Path2D(path);paths.set(path,p)}
  c.fillStyle=fill;c.fill(p)
  if(width){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}
}
function oval(c:Brush,x:number,y:number,rx:number,ry:number,color:string) {
  c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=color;c.fill()
}
function car(c:Brush,color:string,hero:boolean,van:boolean) {
  oval(c,0,0,56,8,'#20213b66')
  for(const x of [-43,28]) {
    c.fillStyle='#25243b';c.beginPath();c.roundRect(x,-25,16,29,4);c.fill()
  }
  shape(c,van?'M-41 -27L-38 -72Q-37 -79 0 -79T38 -72L41 -27Z':'M-42 -26L-28 -56Q1 -64 29 -56L42 -26Z',color,ink,3)
  shape(c,van?'M-32 -68H32V-43H-32Z':'M-32 -34L-24 -52Q0 -55 24 -52L32 -34Z','#35496a')
  shape(c,van?'M-30 -66H0L-18 -45H-30Z':'M-23 -50L5 -51L-12 -36H-30Z','#82c4d6',ink,0)
  shape(c,'M-40 -35Q0 -33 40 -35L49 -26L47 -7Q0 -2 -47 -7L-49 -26Z',color,ink,3)
  if(hero) {
    shape(c,'M-9 -34H9L12 -7H-12Z M-6 -59H6V-55H-6Z',cream,ink,0)
    shape(c,'M-50 -40L50 -40L47 -34L-47 -34Z',color)
  }
  shape(c,'M-46 -14Q1 -11 46 -14L47 -6Q0 -3 -47 -6Z','#38435d')
  shape(c,'M-12 -17H12V-8H-12Z',cream)
  for(const x of [-1,1]){
    c.save();c.scale(x,1)
    shape(c,'M21 -28L44 -29L42 -19L21 -20Z','#ff5253')
    shape(c,'M24 -26H39V-23H24Z','#ffd39c',ink,0)
    shape(c,'M37 -31L41 -39H52L51 -34Z',color)
    oval(c,34,-8,5,3,'#151931')
    c.restore()
  }
}
function tree(c:Brush,level:number) {
  oval(c,0,0,36,6,'#32375042')
  if(level===2) {
    shape(c,'M-8 0L-9 -39Q-35 -37 -32 -66Q-26 -80 -22 -65Q-23 -49 -9 -52L-10 -92Q-3 -108 5 -93L7 -64Q23 -63 21 -83Q28 -92 32 -82Q35 -50 7 -51L8 0Z','#51986d')
    return
  }
  shape(c,'M-8 0Q-4 -46 -13 -88L-6 -90Q8 -39 7 0Z','#a66949')
  if(level===3||level===4) {
    shape(c,'M-44 -16L-20 -52L-35 -50L-15 -82L-24 -79L0 -130L24 -79L15 -82L35 -51L19 -52L42 -16Z','#34756e')
    shape(c,'M-24 -79L0 -130L24 -79L9 -87L-2 -78L-11 -88Z',level===4?'#fff9ef':'#72b463')
  } else {
    c.translate(-9,-81)
    for(const dir of [-1,1]){
      c.save();c.scale(dir,1)
      shape(c,'M0 0Q33 -44 65 -9Q35 -19 0 5Q39 -3 44 39L20 17L20 23L0 6Z',level===5?'#41416a':'#36866d')
      shape(c,'M-4 0Q-9 -38 28 -43Q11 -30 3 3Z',level===5?'#695079':'#79b955')
      c.restore()
    }
  }
}

function vista(c:Brush,w:number,h:number,level:number,bend:number,live:boolean) {
  const [sky,light,far,near,sand,grass]=colors[level-1]
  const horizon=h*.32, size=Math.min(w,h)
  c.save()
  const wash=c.createLinearGradient(0,0,0,horizon)
  wash.addColorStop(0,sky);wash.addColorStop(1,light)
  c.globalAlpha=live?.18:1
  c.fillStyle=wash;c.fillRect(0,0,w,horizon+1)
  c.globalAlpha=live?.48:1
  const sun=w*.73+bend*.23
  oval(c,sun,h*.2,size*.107,size*.107,'#fff0ad55')
  oval(c,sun,h*.2,size*.084,size*.084,'#ffec92')
  for(let i=0;i<5;i++){
    const x=(i+.12)*w/5+bend*.22,y=h*(.12+i%3*.045)
    oval(c,x,y,size*.076,size*.012,'#fff9e8bc')
    oval(c,x+size*.015,y-size*.01,size*.039,size*.021,'#fff9e8bc')
  }
  for(const layer of [0,1]){
    const span=w/5
    for(let i=-2;i<=6;i++){
      const x=i*span+bend*(.35+layer*.35)+span*layer*.39
      const peak=horizon-h*(.07+.085*Math.cos(i*4+level)**2)*(layer?.58:1)
      c.save();c.translate(x,horizon);c.scale(span,horizon-peak)
      shape(c,'M-1.1 0L-.46 -.52L0 -1L.34 -.79L1.12 0Z',layer?near:far,ink,0)
      if(!layer&&level===4)shape(c,'M-.32 -.68L0 -1L.34 -.79L.17 -.81L.09 -.72L-.1 -.78Z',cream,ink,0)
      c.restore()
    }
  }
  if(level===5)for(let i=-2;i<26;i++){
    const left=i*w/23+bend*.39,top=horizon-h*(.03+.13*Math.sin(i*17)**2)
    c.fillStyle='#473665';c.fillRect(left,top,w/21,horizon-top)
    c.fillStyle='#ffc89a'
    for(let j=0;j<3;j++)c.fillRect(left+w*.01,top+j*h*.01+3,w*.015,h*.004)
  }
  c.globalAlpha=live?.34:1
  c.fillStyle=grass;c.fillRect(0,horizon,w,h)
  c.fillStyle=sand;c.fillRect(0,h*.42,w,h)
  for(let i=0;i<32;i++){
    c.fillStyle=i%2?'#ffffff51':'#432e4820'
    c.fillRect((i*71.13%100)*w/100,(.33+(i*31.7%61)/100)*h,size*.07,2)
  }
  c.restore()
}

export function paint(canvas:HTMLCanvasElement,d:Driver,course:Gate[],level:number,time:number,live:boolean,reduced:boolean) {
  const w=canvas.clientWidth,h=canvas.clientHeight
  const c=canvas.getContext('2d')
  if(!w||!h||!c)return
  const scale=Math.min(2,window.devicePixelRatio,1600/Math.max(w,h))
  if(canvas.width!==Math.round(w*scale)||canvas.height!==Math.round(h*scale)){
    canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale)
  }
  c.setTransform(canvas.width/w,0,0,canvas.height/h,0,0)
  c.clearRect(0,0,w,h)
  c.lineCap=c.lineJoin='round'
  const travel=3100-(level-1)*180
  const roadTime=time/travel
  const bend=reduced?0:Math.sin(roadTime*1.65)*w*.15
  const unit=Math.min(w*.244,h*.385)
  // z=1 is the rear axle. Every stripe and object uses the same projection.
  const x=(z:number,lane=0)=>w/2+bend*(1-z)**2+unit*(.105+.895*z)*lane
  const y=(z:number)=>h*(.32+.445*z)
  const size=Math.min(unit/174,h/510)
  vista(c,w,h,level,bend,live)
  const strip=(a:number,b:number,l:number,r:number,fill:string)=>{
    c.beginPath();c.moveTo(x(a,l),y(a));c.lineTo(x(a,r),y(a))
    c.lineTo(x(b,r),y(b)+1);c.lineTo(x(b,l),y(b)+1);c.closePath()
    c.fillStyle=fill;c.fill()
  }
  // A single continuous road surface avoids hairline cracks between slices.
  const drift=reduced?0:roadTime*18
  c.globalAlpha=live?.8:1
  c.fillStyle=colors[level-1][6]
  c.beginPath()
  for(let i=0;i<=24;i++)c.lineTo(x(i/15,-1.51),y(i/15))
  for(let i=24;i>=0;i--)c.lineTo(x(i/15,1.51),y(i/15))
  c.closePath();c.fill()
  for(let i=-1;i<23;i++){
    const a=Math.max(0,(i+drift%1)/15), b=(i+1+drift%1)/15
    const n=i-Math.floor(drift)
    for(const k of [-1,1]){
      strip(a,b,k*1.49,k*1.62,n%2?'#fa6c64':cream)
      strip(a,b,k*1.43,k*1.46,cream)
      if(n%3===0)strip(a,b,k*.49,k*.51,'#fff7dd')
    }
  }
  c.globalAlpha=1
  const finish=1+(time-DURATION+450)/travel
  if(finish>0)for(let i=0;i<16;i++)for(let row=0;row<2;row++){
    const a=finish+row*.046
    strip(a,a+.046,-1.44+i*.18,-1.26+i*.18,(i+row)%2?'#fffbed':ink)
  }
  for(let i=0;i<=7;i++){
    const z=((i+(reduced?0:roadTime*2.7)%1)/6)**2
    for(const dir of [-1,1]){
      const pos=x(z,dir*1.98)
      c.save();c.translate(pos,y(z));c.scale(size*(.22+z)*1.7,size*(.22+z)*1.7)
      if((i-Math.floor(reduced?0:roadTime*2.7)+dir)%3===0)tree(c,level)
      else {
        shape(c,'M-5 0L-4 -29H4L5 0Z',cream)
        c.fillStyle='#eb5545';c.fillRect(-4,-25,8,7)
      }
      c.restore()
    }
  }
  for(let i=course.length-1;i>=0;i--){
    const row=course[i], progress=1+(time-row.at)/travel
    if(progress<0||progress>1.33)continue
    const z=progress*(.39+.61*progress)
    const s=size*(.18+z*.82)
    for(const lane of row.traffic) {
      if(d.changed===row.at&&d.impact===lane)continue
      c.save();c.translate(x(z,lane),y(z));c.scale(s,s)
      car(c,['#ffd454','#ba9df5','#89c7de'][(i+lane+1)%3],false,i%3===1)
      c.restore()
    }
    if(progress>1)continue
    c.save();c.translate(x(z,row.star),y(z));c.scale(s,s)
    oval(c,0,0,30,6,'#171a3f77')
    c.translate(0,-39+(reduced?0:Math.sin(time*.008)*4))
    oval(c,0,0,37,37,'#ffdf6877')
    shape(c,'M0 -34L10 -12L34 -9L16 8L21 33L0 21L-22 33L-17 8L-35 -9L-11 -12Z','#ffd739',ink,4)
    shape(c,'M0 -25L7 -9L22 -7L5 -2L-10 11L-8 -7Z','#fff3ad',ink,0)
    c.restore()
  }
  const age=time-d.changed,hit=d.impact!==null
  c.save();c.translate(x(1,d.lane),y(1));c.scale(size*1.16,size*1.16)
  if(!reduced)c.rotate((d.target-d.lane)*.09+(hit&&age<370?Math.sin(age*.04)*.1:0))
  car(c,paints[d.id-1],true,false)
  c.restore()
  const font=Math.min(h*.035,w*.07,24)
  c.textAlign='center';c.font='bold '+font+'px system-ui'
  c.lineWidth=4;c.strokeStyle=ink;c.fillStyle=cream
  const label=(title:string,left:number,top:number)=>{
    c.strokeText(title,left,top);c.fillText(title,left,top)
  }
  if(d.feedback && age<720) {
    if(!reduced && age<430) {
      for(let i=0;i<8;i++){
        const angle=i*Math.PI/4, radius=size*(42+age*.11)
        oval(c,x(1,d.lane)+Math.cos(angle)*radius,y(1)-size*36+Math.sin(angle)*radius*.64,
          size*(5-age*.01),size*(5-age*.01),hit?'#ff9068':'#ffe267')
      }
    }
    c.fillStyle=hit?'#ffac98':'#ffeb75'
    label(d.feedback,x(1,d.lane),y(1)-size*85-(reduced?0:age*.023))
  }
  if(w>h && h>300){
    c.fillStyle=cream
    label(routes[level-1],w/2,h*.073)
    const length=h*.24
    c.fillStyle=ink;c.fillRect(w/2-length/2,h*.088,length,5)
    c.fillStyle='#ffce53';c.fillRect(w/2-length/2,h*.088,length*time/DURATION,5)
  }
}
