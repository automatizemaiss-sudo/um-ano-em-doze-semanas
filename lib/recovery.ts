import {weekBounds,weekDates,type Metric,type Period,type State,type Week} from './engine.ts';
import type {BodyRecord} from './strategy.ts';
// Ciclo de férias: mesmo formato de semanas, só com hábitos de recuperação.
// Início, fim e livros seguem a agenda do Matheus (viagem em 23/12, "Planejar a volta" em 10/01).
export const recoveryCycle={id:'ferias-2026-27',name:'Férias 2026/27',start:'2026-12-23T00:00:00-03:00',end:'2027-01-11T00:00:00-03:00',books:['A Morte de Ivan Ilitch','Cabeça Fria, Coração Quente','Ultra-aprendizado','O Poder do Subconsciente'],outcomes:['Corpo: voltar com medidas iguais ou melhores que as do fechamento do Período 1','2027 planejado e definido: caminho, mentor e sócio (com ou sem)','Descanso: voltar bem revigorado']};
const DAY=86400000;
export const isRecovery=(p:Period)=>p.kind==='recovery';
const spDate=(t:number)=>new Date(t).toLocaleDateString('en-CA',{timeZone:'America/Sao_Paulo'});
// O dia do encerramento ainda conta; o score para à meia-noite seguinte.
export function closePeriod(p:Period,now=Date.now()){p.closed=true;p.closedAt??=new Date(Date.parse(spDate(now)+'T00:00:00-03:00')+DAY).toISOString();}
export function recoveryWeek(period:Period,index:number):Week{
 const dates=weekDates(period,index),days=dates.length;
 const metric=(id:string,name:string,area:string,unit:string,target:number,weight:number):Metric=>({id,name,area,unit,target,weight,active:true});
 // Treinos da agenda: todos os dias da viagem; depois três por semana.
 const weekday=(d:string)=>new Date(d+'T12:00:00-03:00').getUTCDay();
 const activity=dates.map(d=>Number(index===0||(index===1?[1,2,3]:[1,3,5]).includes(weekday(d))));
 return {metrics:[
  metric('sugarFree','Não comer açúcar','Saúde','dias',days,50),
  metric('activity','Atividade física','Saúde','dias',activity.reduce((s,v)=>s+v,0),50),
  metric('reading','Leitura · 1 hora por dia','Estudo','min',60*days,70),
  metric('studyUpdates','Atualizações','Estudo','%',100,30),
  metric('wokeOnSchedule','Acordei no horário da agenda','Disciplina','dias',days,50),
  metric('sleptOnSchedule','Dormi no horário da agenda','Disciplina','dias',days,50),
 ],weights:{Comercial:0,'Saúde':40,Estudo:40,Disciplina:20},dailyTargets:{activity},entries:[],reviewed:false,note:'',strategyVersion:1,executionVersion:1,simplificationVersion:1,manualCommercialVersion:1};
}
export function makeRecoveryPeriod():Period{
 const p:Period={id:recoveryCycle.id,kind:'recovery',name:recoveryCycle.name,start:recoveryCycle.start,end:recoveryCycle.end,closed:false,weeks:[],goals:[],life:[],strategies:'',commitmentPrinciple:'',commitments:[],books:recoveryCycle.books.map(title=>({title,done:false})),outcomes:recoveryCycle.outcomes.map(title=>({title,done:false})),
  // Marcam as migrações do ciclo comercial como já resolvidas.
  calendarVersion:1,strategyVersion:1,areaWeightsVersion:2,confirmedWeightsVersion:2,commercialScheduleVersion:1,commercialPlanVersion:1,weekOneTargetsVersion:1};
 setRecoveryEnd(p,spDate(Date.parse(p.end)-1));
 return p;
}
// O último dia vai até o domingo da semana escolhida, como nos outros ciclos.
export function setRecoveryEnd(p:Period,lastDay:string){
 const target=Date.parse(lastDay+'T00:00:00-03:00');
 if(!Number.isFinite(target)||target<Date.parse(p.start))throw new Error('Escolha uma data depois do início das férias.');
 let count=1;while(Date.parse(weekBounds(p,count-1).end)<=target)count++;
 if(count>12)throw new Error('O ciclo de férias pode ter no máximo 12 semanas.');
 if(p.weeks.slice(count).some(w=>w.entries.length||w.note||w.xSession?.done))throw new Error('Há registros depois dessa data. Escolha um fim posterior.');
 p.weeks=p.weeks.slice(0,count);p.end=weekBounds(p,count-1).end;
 while(p.weeks.length<count)p.weeks.push(recoveryWeek(p,p.weeks.length));
}
// Roda uma vez por documento: fecha o Período 1 e cria as férias, sem tocar nos registros.
export function applyRecoveryCycle(state:State,now=Date.now()):State{
 const first=state.periods.find(p=>spDate(Date.parse(p.start))==='2026-10-06');
 if(!first)return state;
 if(!first.closedAt&&state.recoveryCycleVersion!==1){first.closed=true;first.closedAt=recoveryCycle.start;}
 if(state.recoveryCycleVersion!==1&&!state.periods.some(p=>p.id===recoveryCycle.id))state.periods.push(makeRecoveryPeriod());
 state.recoveryCycleVersion=1;
 // No último dia o Período 1 continua aberto na tela; as férias entram a partir do início.
 if(!state.recoverySelected&&now>=Date.parse(recoveryCycle.start)&&state.periods.some(p=>p.id===recoveryCycle.id)){state.selected=recoveryCycle.id;state.recoverySelected=true;}
 return state;
}
const measured=(r:BodyRecord)=>r.waist!==undefined;
export function previousPeriod(periods:Period[],p:Period):Period|undefined{
 return periods.filter(x=>Date.parse(x.start)<Date.parse(p.start)).sort((a,b)=>Date.parse(b.start)-Date.parse(a.start))[0];
}
// Medida de fechamento de um ciclo é a inicial do seguinte, sem duplicar o registro.
export function inheritedMeasures(periods:Period[],p:Period):BodyRecord|undefined{
 const previous=previousPeriod(periods,p);if(!previous)return;
 return [...(previous.bodyRecords||[])].filter(measured).sort((a,b)=>a.date.localeCompare(b.date)).at(-1)??inheritedMeasures(periods,previous);
}
export function finalMeasuresPending(p:Period|undefined):boolean{
 return !!p&&p.closed&&!isRecovery(p)&&!(p.bodyRecords||[]).some(r=>measured(r)&&r.date>=weekDates(p,p.weeks.length-1)[0]);
}
