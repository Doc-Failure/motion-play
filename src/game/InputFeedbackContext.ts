import { createContext } from 'react'
import type { MotionInputEvent } from '../input/MotionProcessor'
export const InputFeedbackContext = createContext<{events: MotionInputEvent[]; playerCount: number; aspectRatio?: number; manualMode?: boolean; readyGateActive?:boolean; requestReadyGate?:()=>void; workshopHud?:{title:string;exit():void}}>({events:[],playerCount:1})
