import type { Creature } from './course'

// Joint rotations and knockback use simulation time, including on pause.
export function Wildlife({kind, progress, time, hitAge, fall, reduced}: {
  kind:Creature; progress:number; time:number; hitAge:number; fall:number; reduced:boolean
}) {
  const flap = reduced ? 0 : Math.sin(time/69)
  const kick = reduced ? 0 : Math.sin(progress*4*Math.PI)
  const tumble = reduced ? 0 : fall*225 + (hitAge<160 ? 18 : 0)
  return <svg viewBox="0 0 100 100" aria-hidden="true" data-sprite={kind} stroke="#382a42" strokeWidth="3.3"
    strokeLinecap="round" strokeLinejoin="round" fill="none" style={{rotate:tumble+'deg',opacity:1-fall*.55}}>
    {kind==='owl' && <>
      {[false,true].map(left=><g key={String(left)} transform={left?'translate(100 0) scale(-1 1)':undefined}>
        <g transform={`rotate(${flap*44} 31 51)`}>
          <path fill="#735693" d="M37 46Q21 39 5 24Q4 44 12 48L6 46Q9 59 20 60L15 63Q22 71 36 62Z"/>
          <path stroke="#b09bcd" d="m12 35 14 12m-12 5 11 4"/>
        </g>
      </g>)}
      <path fill="#8762a4" d="M25 42 21 17 38 26Q50 22 61 26L78 15 74 42C85 89 20 100 25 42Z"/>
      <path fill="#fff2c4" d="M49 40C17 16 24 65 43 65L51 75 58 65C77 68 84 15 49 40Z"/>
      <path fill="#f3a332" d="m43 52 13-1-7 11Z M33 79l1 5 5-5 2 5 4-6m10 1 4 5 2-5 5 4 1-6"/>
      <path d="m31 39 12 5m13 0 12-6m-30 7v5m22-5v5" strokeWidth="4.6"/>
      <path d="m43 29 5 4 6-5" stroke="#dac2e8"/>
    </>}
    {kind==='roll' && <>
      <g transform={`rotate(${reduced?0:-(progress**1.8)*540} 50 51)`}>
        <path fill="#b54f36" d="M43 13 54 4 60 17 76 9 75 26 91 24 85 40 97 48 86 55 95 69 79 70 82 85 66 81 60 95 49 86 36 96 31 81 14 83 21 67 5 63 15 50 5 38 22 35 18 19 34 24 35 8Z"/>
        <path fill="#f18239" d="M28 34Q47 11 68 29T72 72Q43 93 23 62Q16 49 28 34Z"/>
        <path stroke="#ffc367" d="m33 35 13-9m-19 18 20-13M64 67l9-10M54 76l9-6"/>
      </g>
      <path fill="#ffe1a2" d="M16 57Q31 54 37 40C62 23 79 58 55 71Q31 83 16 57Z"/>
      <path fill="#382a42" d="M14 54q-6 2 2 9l8-6Z"/>
      <path d="m34 46 10 5m-6 1 1 4m-3 10 7-2" strokeWidth="4"/>
      <path stroke="#df7353" d="m47 59 6-3"/>
    </>}
    {kind==='hare' && <>
      <path fill="#f7fcff" d="M70 53Q94 39 92 59L86 62Q94 77 70 73ZM30 45Q12 1 35 7L48 39Z"/>
      <g transform={`rotate(${kick*16} 52 41)`}>
        <path fill="#fff4e8" d="M43 40Q61-4 78 13Q85 24 56 46Z"/>
        <path stroke="#f08e95" strokeWidth="5" d="m55 36 15-18"/>
      </g>
      <path fill="#f9f5ef" d="M42 58Q76 40 80 67L77 80 86 87Q78 94 58 82L42 77 27 89Q12 87 28 73Z"/>
      <path fill="#19a5a9" d="M39 59Q57 54 68 35L89 33 78 42 89 45 60 54 55 73 37 68Z"/>
      <path fill="#fff9ee" d="M22 44C36 19 74 35 60 60Q50 75 25 65L14 56Z"/>
      <path fill="#fdbe3f" d="m18 44 42-7 3 8-46 6Z"/>
      <path d="m16 55 4 2m9-7 6 3m-4 0v3m14 4 5-2" strokeWidth="4"/>
      <path stroke="#db6e78" d="m42 57 4-2"/>
    </>}
  </svg>
}
