import {test} from 'node:test';
import assert from 'node:assert/strict';
import {initialState,migrateDemoState,scorePeriod,scoreWeekToDate,weekDates,weekIndexForDate,emptyEntry,virtualTime,type State} from './engine.ts';
import {applyRecoveryCycle,recoveryCycle,closePeriod,setRecoveryEnd,inheritedMeasures,finalMeasuresPending} from './recovery.ts';
const at=(s:string)=>Date.parse(s+'-03:00');
const day22=at('2026-12-22T12:00:00');
function filled():State{const s=initialState(day22),p=s.periods[0];p.weeks.forEach((w,i)=>weekDates(p,i).forEach(d=>{if(d<='2026-12-22')w.entries.push({...emptyEntry(d),minutes:60,visits:5,caloriesMet:true,sleepTime:'22:30'});}));return s;}
const load=(s:State,now:number)=>applyRecoveryCycle(migrateDemoState(structuredClone(s),now),now);
test('fecha o Período 1 em 22/12 sem mudar registros nem a nota até o dia',()=>{
 const s=filled(),before=scorePeriod(migrateDemoState(structuredClone(s),day22).periods[0],day22);
 const next=load(s,day22),p=next.periods[0];
 assert.equal(p.closed,true);assert.deepEqual(p.weeks.map(w=>w.entries),s.periods[0].weeks.map(w=>w.entries));
 for(const now of [day22,at('2026-12-26T12:00:00'),at('2027-03-01T12:00:00')]){assert.equal(scorePeriod(p,now).overall,before.overall);assert.equal(scoreWeekToDate(p,11,now).overall,scoreWeekToDate(p,11,day22).overall);assert.equal(virtualTime(p,now).week,12);}
 assert.equal(next.selected,p.id);
});
test('férias entram uma única vez, assumem o placar em 23/12 e sobrevivem à recarga',()=>{
 let s=load(filled(),day22);s=load(s,at('2026-12-23T08:00:00'));
 assert.equal(s.selected,recoveryCycle.id);assert.equal(s.periods.length,2);
 const f=s.periods[1];assert.deepEqual(f.weeks.map((_,i)=>[weekDates(f,i)[0],weekDates(f,i).at(-1)]),[['2026-12-23','2026-12-27'],['2026-12-28','2027-01-03'],['2027-01-04','2027-01-10']]);
 assert.equal(weekIndexForDate(f,'2027-01-10'),2);assert.equal(weekIndexForDate(f,'2027-01-11'),-1);
 s.selected=s.periods[0].id;f.weeks[0].entries.push({...emptyEntry('2026-12-23'),sugarFree:true});
 const again=load(s,at('2026-12-28T08:00:00'));assert.equal(again.selected,s.periods[0].id);assert.deepEqual(again.periods[1],f);
});
test('dia completo vale 100% e Comercial não participa',()=>{
 const f=load(filled(),day22).periods[1],now=at('2026-12-23T22:00:00');
 const entry={...emptyEntry('2026-12-23'),sugarFree:true,activityDone:true,readingMinutes:60,wokeOnSchedule:true,sleptOnSchedule:true,newsUpdates:{news:'Concluído' as const,superhuman:'Concluído' as const,instagram:'Concluído' as const}};
 f.weeks[0].entries=[entry];f.weeks[0].xSession={done:true,note:''};
 assert.ok(Math.abs(scorePeriod(f,now).overall!-1)<1e-9);assert.ok(Math.abs(scoreWeekToDate(f,0,now).overall!-1)<1e-9);assert.equal(scorePeriod(f,now).scores.Comercial,null);
 const half=scorePeriod(f,at('2026-12-24T22:00:00'));assert.equal(half.metrics.find(m=>m.id==='reading')!.target,120);assert.equal(half.scores['Saúde'],.5);assert.equal(half.metrics.filter(m=>m.id==='wokeOnSchedule').length,1);
});
test('medidas finais servem de início para férias e próxima temporada',()=>{
 const s=load(filled(),day22),[p,f]=s.periods;assert.equal(finalMeasuresPending(p),true);
 p.bodyRecords=[{id:'peso',date:'2026-12-22',weight:67}];assert.equal(finalMeasuresPending(p),true);
 p.bodyRecords.push({id:'m',date:'2026-12-22',weight:67,waist:80});assert.equal(finalMeasuresPending(p),false);
 assert.equal(inheritedMeasures(s.periods,f)!.id,'m');
 const next={...structuredClone(f),id:'n',start:'2027-01-11T00:00:00-03:00'};assert.equal(inheritedMeasures([...s.periods,next],next)!.id,'m');
});
test('fim das férias pode mudar sem apagar registros; encerrar congela à meia-noite',()=>{
 const f=load(filled(),day22).periods[1];setRecoveryEnd(f,'2027-01-15');assert.equal(f.weeks.length,4);assert.equal(weekDates(f,3).at(-1),'2027-01-17');
 f.weeks[3].entries.push(emptyEntry('2027-01-12'));assert.throws(()=>setRecoveryEnd(f,'2027-01-10'));assert.equal(f.weeks.length,4);
 closePeriod(f,at('2027-01-12T15:00:00'));assert.equal(Date.parse(f.closedAt!),at('2027-01-13T00:00:00'));
});
