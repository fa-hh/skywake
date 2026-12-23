// Single adapter for rules events. Invalid presentation data may skip a
// visual, never hold the controls or change the already resolved command.
import type { Course } from './path'
import type { Pair } from './shop'

const outcomes=['strike','skill','element','return','burn'] as const
const gestures=['aim','guard','center','snip','riposte','interrupt','evade','enemySupport','phaseShift','siphon'] as const
type Target=number
type Hit=[crewIndex:number,damage:number]
type Beat={durationMs:number,impactMs:number}
type Cue={
 n:number,i:Target,title:string,ok:boolean,form?:0|1|2,setup?:number,
 enemyId?:string,cue?:string,area?:number[],phase?:number,targets?:number[],
 intentId?:string,variant?:string,sequence?:string,beat?:number,beats?:number,shape?:string,
 timing?:Beat,chain?:Target[],chainDamage?:Record<Target,number>,arcDamage?:number,
 dmg?:number,element?:number,protect?:number,struck?:Hit[],to?:number,from?:number
}
export type CombatCue=Cue & (
 | {op:'foe'|'trap',struck:Hit[]}
 | {op:'walk',from:number,to:number}
 | {op:typeof outcomes[number],dmg:number}
 | {op:typeof gestures[number]}
)
export type Phase=CombatCue & {road?:Course,line?:number,defeated?:Target[]}
const index=(x:number,count:number)=>Number.isInteger(x)&&x>=0&&x<count
const amount=(x:number|undefined)=>typeof x==='number'&&Number.isFinite(x)&&x>=0

export function playable(value:unknown,crew:number,foes:number):value is CombatCue{
 if(!value||typeof value!=='object')return false
 const p=value as Partial<CombatCue>
 if(typeof p.title!=='string'||typeof p.ok!=='boolean'||!index(p.n!,crew)||!index(p.i!,foes))return false
 if(p.form!==undefined&&!index(p.form,3))return false
 if(p.intentId!==undefined&&typeof p.intentId!=='string')return false
 if(p.timing&&(!Number.isFinite(p.timing.durationMs)||p.timing.durationMs<=0||
     p.timing.impactMs!==p.timing.durationMs/2))return false
 if(p.chain&&(!Array.isArray(p.chain)||!p.chain.every(i=>index(i,foes))))return false
 if(p.op==='walk')return index(p.from!,8)&&index(p.to!,8)
 if(p.op==='foe'||p.op==='trap')return Array.isArray(p.struck)&&p.struck.every(
  (hit:Pair)=>Array.isArray(hit)&&index(hit[0],crew)&&amount(hit[1]))
 return gestures.some(op=>p.op===op)||outcomes.some(op=>p.op===op)&&amount(p.dmg)
}
