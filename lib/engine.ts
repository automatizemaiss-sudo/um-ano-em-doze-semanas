import type {CompanyFinance} from './company-finance.ts';
import type {FinanceState} from './finance.ts';
import {commercialStats,type CommercialRow,type CommercialData,type CommercialHours} from './commercial.ts';
import {applyStrategy,revisedTotals,type StudySession,type StudyStage,type StudyMaterial,type BodyRecord} from './strategy.ts';
import {trainingGrade,before2330,operationalEntries,addedMetrics,type Training,type Visit,type Meeting,type Horizon} from './rules.ts';
import dailyPatterns from '../config/daily-patterns.json' with {type:'json'};
import commitments from '../config/commitments.json' with {type:'json'};
import metricRoles from '../config/metric-roles.json' with {type:'json'};
import initialPeriod from '../config/initial-period.json' with {type:'json'};
import commercialPlan from '../config/commercial-plan.json' with {type:'json'};
export function isLeadMetric(metric:{id:string}):boolean{return metricRoles[metric.id as keyof typeof metricRoles]!=='tracking';}
export const commercialHorizon={from:'2026-10-26',through:'2026-12-17',companies:160,clients:8,deadline:'2026-12-28'};
export const wakeScheduleStart = '2026-11-26';
export const areas = ['Comercial','Saúde','Estudo','Disciplina'];
export type Metric = {id:string; name:string; area:string; unit:string; target:number; weight:number; active:boolean};
export type ZeusRoutine = {leads:number;scheduled:number;calls:number;sales:number;followupsRequired?:number;followupsCompleted?:number;refusals?:number;answeredCalls?:number};
export type Entry = {zeus?:ZeusRoutine;date:string; leads:number; visits:number; scheduled:number; calls:number; callsWithAppointment?:number; callsWithoutAppointment?:number; reviews:number; minutes:number; updates:boolean; makers:boolean; daily:boolean; responses?:number; sales?:number; channels?:Partial<Record<'online'|'presential',Record<string,number>>>; followupsRequired?:number; followupsCompleted?:number; followupsReviewed?:boolean; followupsDone?:boolean; sugarFree?:boolean; activityDone?:boolean; readingMinutes?:number; sleptOnSchedule?:boolean; sleepTime?:string; wakeTime?:string; wokeOnSchedule?:boolean; p4Planned?:number; p4Done?:number; visitReviews?:number; onlineReviews?:number; nutrition?:boolean; caloriesMet?:boolean; proteinMet?:boolean; abdomenSessions?:number; newsUpdates?:Partial<Record<'news'|'superhuman'|'instagram','Concluído'|'Não realizado'|'Sem edição'>>; trainings:Training[]};
export type Week = {historicalMeetings?:Record<string,{calls:number;withAppointment:number;withoutAppointment:number}>;manualCommercialVersion?:1; previousCommercialEntries?:Entry[];simplificationVersion?:number;previousDashboardRules?:{metrics:Metric[];dailyTargets?:Record<string,number[]>;commercialDays?:{online:number[];presential:number[]}};commercialRows?:CommercialRow[];commercialDates?:string[];commercialReviews?:Record<string,{done:boolean;note:string}>;commercialHours?:CommercialHours[];strategyVersion?:number; commercialVersion?:number; commercialConfirmed?:boolean; studyDates?:string[]; studySessions?:StudySession[]; xSession?:{done:boolean;note:string}; metrics:Metric[]; weights:Record<string,number>; entries:Entry[]; reviewed:boolean; note:string; dailyTargets?:Record<string,number[]>; executionVersion?:number; weeklyPending?:boolean; visitRecords?:Visit[]; meetings?:Meeting[]; commitmentsMet?:boolean; commitmentsAssessed?:boolean; p4Total?:number; p4Completed?:number; commercialDays?:{online:number[];presential:number[]}};
export type Goal = {name:string; area:string; value:number; target:number; initial:number; unit:string; stock:boolean; confirmed?:boolean; initialConfirmed?:boolean};
export type Life = {name:string; vision:string; initial:number|null; final:number|null};
export type Period = {kind?:'recovery';closedAt?:string;books?:{title:string;done:boolean}[];outcomes?:{title:string;done:boolean}[];finance?:FinanceState;commercialScheduleVersion?:number;confirmedWeightsVersion?:number;commercialData?:CommercialData;strategyVersion?:number; studyStages?:Record<number,StudyStage>; studyMaterials?:StudyMaterial[]; bodyRecords?:BodyRecord[]; nutritionPlan?:{calories:string;protein:string;fat:string;meals:string[]}; id:string; name:string; start:string; end:string; weeks:Week[]; goals:Goal[]; life:Life[]; strategies:string; closed:boolean; commercialPlanVersion?:number; areaWeightsVersion?:number; weekOneTargetsVersion?:number; calendarVersion?:number; commitmentPrinciple?:string; commitments?:string[]; perspective?:string; horizons?:Horizon[]};
export type State = {recoveryCycleVersion?:number;recoverySelected?:boolean;companyFinance?:CompanyFinance;periods:Period[]; selected:string; defaults:Metric[]; weights:Record<string,number>; green:number; yellow:number; areaWeightsVersion?:number; executionVersion?:number};
export const defaults:Metric[] = [
 ['leads','Leads prospectados online','Comercial','leads',60,3],['visits','Prospecções presenciais','Comercial','empresas',8,2],['scheduled','Calls agendadas','Comercial','calls',5,2],['calls','Calls realizadas','Comercial','calls',4,2],['reviews','Revisões de call','Comercial','revisões',0,1],
 ['trainings','Treinos realizados','Saúde','treinos',5,1],['strength','Treinos de musculação','Saúde','treinos',3,1],['quality','Treinos com nota ≥ 4','Saúde','treinos',3,1],['perfect','Treinos com nota 5','Saúde','treinos',1,1],
 ['minutes','Horas líquidas de estudo','Estudo','min',300,2],['updates','Atualizações do dia','Estudo','dias',7,1],['makers','AI Makers','Estudo','dias',7,1],['daily','Revisão da programação','Disciplina','dias',7,1],['weekly','Revisão semanal','Disciplina','revisão',1,1]
].map(([id,name,area,unit,target,weight])=>({id:String(id),name:String(name),area:String(area),unit:String(unit),target:Number(target),weight:Number(weight),active:true}));
export const weights={Comercial:45,'Saúde':20,Estudo:25,Disciplina:10};
export const lifeDefaults:Life[]=[
 ['Espiritual','Quero viver “aleluiado”.',6],['Relacionamentos','Quero ter uma esposa e 4 filhos. Melhorar a forma como me relaciono, conquisto e lido com esta fase, acreditando que minha esposa chegará no momento correto.',7],['Familiar','Ter uma relação melhor dentro de casa e dedicar mais atenção à minha família.',6],['Financeira','Ganhar R$10.000 por mês com tranquilidade. Buscar R$3 milhões de patrimônio para renda passiva; no curto prazo, R$50.000.',2],['Estilo de vida','Praticar esporte com sol, ser muito estudioso e, depois dos 30, decidir quantas horas trabalhar.',4],['Saúde','Ótimo shape e longevidade: chegar aos 100 anos ou mais com qualidade de vida. Peso inicial aproximado: 70,25 kg.',6],['Social','Manter meus amigos por toda a vida, agir com lealdade e melhorar minha comunicação com novas pessoas.',8],['Intelectual','Ser formado, com uma bagagem muito maior que a formação acadêmica. Ser inteligente, curioso e estudioso.',6],['Emocional','Quero ser um cara pleno.',null]
].map(([name,vision,initial])=>({name:String(name),vision:String(vision),initial:initial===null?null:Number(initial),final:null}));
export function emptyEntry(date:string):Entry {return {date,leads:0,visits:0,scheduled:0,calls:0,reviews:0,minutes:0,updates:false,makers:false,daily:false,trainings:[]};}
export function makePeriod(name:string,start:string,metrics=defaults,areaWeights:Record<string,number>=weights):Period {
 const end=weekBounds({start} as Period,11).end;
 const period:Period={id:crypto.randomUUID(),name,start,end,closed:false,areaWeightsVersion:2,calendarVersion:1,commitmentPrinciple:commitments.principle,commitments:[...commitments.items],weeks:Array.from({length:12},()=>({metrics:structuredClone(metrics),weights:{...areaWeights},entries:[],reviewed:false,note:''})),goals:[{name:'Clientes fechados',area:'Empresa',value:0,target:8,initial:0,unit:'clientes',stock:false,confirmed:false,initialConfirmed:true},{name:'Caixa da empresa',area:'Empresa',value:0,target:16000,initial:0,unit:'R$',stock:true,confirmed:false,initialConfirmed:false},{name:'Receita nova',area:'Empresa',value:0,target:0,initial:0,unit:'R$',stock:false,confirmed:false,initialConfirmed:true},{name:'Investimentos',area:'Pessoal',value:0,target:25000,initial:0,unit:'R$',stock:true,confirmed:false,initialConfirmed:false},{name:'Peso corporal',area:'Saúde',value:0,target:70,initial:0,unit:'kg',stock:true,confirmed:false,initialConfirmed:false}],life:structuredClone(lifeDefaults),strategies:'Não distribuir lucro.\nViver apenas com pró-labore de R$3.200.\nProspectar consistentemente durante o período.'};
 configureExecution(period,0);applyStrategy(period);period.weeks.forEach((w,i)=>{if(w.commercialVersion===1)w.commercialDates=weekDates(period,i);});applyOptionalMakers(period);return period;
}
// AI Makers is optional from the week beginning 9 November 2026.
export function applyOptionalMakers(period:Period):void {
 period.weeks.forEach((week,index)=>{
  if(weekDates(period,index)[0]<'2026-11-09')return;
  const metric=week.metrics.find(m=>m.id==='makers');
  if(metric)metric.active=false;
 });
}
// Encerrado: o relógio e as metas param em closedAt.
export function cycleClock(period:Period,now:number):number{return period.closedAt?Math.min(now,Date.parse(period.closedAt)-1):now;}
export function virtualTime(period:Period,now:number) {
 now=cycleClock(period,now);const count=period.weeks.length;
 const start=Date.parse(period.start),end=Date.parse(period.end),totalDays=Math.ceil((end-start)/86400000);const progress=period.closed?1:Math.max(0,Math.min(1,(now-start)/(end-start)));
 const dayKey=new Date(now).toLocaleDateString('en-CA',{timeZone:'America/Sao_Paulo'});const index=now>=end?count-1:Math.max(0,weekIndexForDate(period,dayKey));const bounds=weekBounds(period,index);const fraction=Math.max(0,Math.min(1,(now-Date.parse(bounds.start))/(Date.parse(bounds.end)-Date.parse(bounds.start))));const monthStart=Date.UTC(2025,index,1),monthEnd=Date.UTC(2025,index+1,1);
 const virtual=new Date(now>=end?Date.UTC(2025,11,31,23,59):monthStart+fraction*(monthEnd-monthStart));
 return {progress,virtual,future:now<start,ended:period.closed||now>=end,week:now>=end?count:Math.min(count,Math.max(1,weekIndexForDate(period,new Date(now).toLocaleDateString('en-CA',{timeZone:'America/Sao_Paulo'}))+1)),day:Math.min(totalDays,Math.max(1,Math.floor((now-start)/86400000)+1)),totalDays,remaining:period.closed?0:Math.max(0,Math.ceil((end-now)/86400000)),virtualDays:progress*365};
}
export function scoreWeek(week:Week) {
 const total:Record<string,number>={weekly:week.reviewed?1:0};
 for(const e of operationalEntries(week)){for(const source of ['online','presential'] as const){for(const [field,value] of Object.entries(e.channels?.[source]||{})){if(value!==undefined)total[source+'_'+field]=(total[source+'_'+field]||0)+value;}}for(const k of ['leads','visits','scheduled','calls','reviews','minutes','updates','makers','daily','responses','sales']){if((k==='sales'||k==='responses')&&e[k]===undefined&&!Object.values(e.channels||{}).some(c=>c[k]!==undefined))continue;total[k]=(total[k]||0)+Math.max(Number(e[k as keyof Entry]||0),['scheduled','calls','sales','responses'].includes(k)?Object.values(e.channels||{}).reduce((s,c)=>s+(c[k]||0),0):0);}total.sugarFree=(total.sugarFree||0)+Number(e.sugarFree===true);total.activity=(total.activity||0)+Number(e.activityDone===true);total.reading=(total.reading||0)+(e.readingMinutes||0);total.wokeOnSchedule=(total.wokeOnSchedule||0)+Number(e.wokeOnSchedule===true);total.sleptOnSchedule=(total.sleptOnSchedule||0)+Number(e.sleptOnSchedule===true);total.followups=(total.followups||0)+Number(!!e.followupsReviewed&&!!e.followupsDone);total.sleep=(total.sleep||0)+Number(before2330(e.sleepTime));total.p4=(total.p4||0)+(e.p4Done||0);total.visitReviews=(total.visitReviews||0)+(e.visitReviews||0);for(const t of e.trainings){total.trainings=(total.trainings||0)+1;total.strength=(total.strength||0)+(t.type==='Musculação'?1:0);total.quality=(total.quality||0)+(week.executionVersion===1?Number(trainingGrade(t)>=7):Number(t.quality>=4));total.perfect=(total.perfect||0)+(week.executionVersion===1?Number(trainingGrade(t)>=9):Number(t.quality===5));}}
 if(week.executionVersion===1){total.reviews=(total.reviews||0)+(total.visitReviews||0);total.p4=week.p4Completed??total.p4;total.commitments=week.commitmentsAssessed&&week.commitmentsMet?1:0;}
 revisedTotals(week,total);
 const commercial=week.commercialVersion===1&&week.manualCommercialVersion!==1?commercialStats(week):null;
 if(commercial){total.leads=commercial.online;total.visits=commercial.presential;total.followups=commercial.completed.length;total.visitReviews=commercial.visitReviewed;total.meetingReviews=commercial.meetingReviewed;}

 if(week.manualCommercialVersion===1)Object.assign(total,manualCommercialTotals(week));
 const metrics=week.metrics.filter(m=>m.active).map(m=>{const target=week.manualCommercialVersion===1&&m.id==='followups'?total.followupsRequired:commercial&&m.id==='followups'?commercial.planned.length:commercial&&m.id==='visitReviews'?commercial.visits.length:commercial&&m.id==='meetingReviews'?commercial.meetings.length:week.strategyVersion===1&&['studyUpdates','trainingCombined'].includes(m.id)?m.id==='studyUpdates'?100:50:m.id==='reviews'?(total.calls||0)+(week.executionVersion===1?(total.visits||0):0):m.id==='quality'&&week.executionVersion===1?Math.max(total.trainings||0,m.target):m.id==='p4'?(week.weeklyPending?0:(week.p4Total??(week.entries.reduce((s,e)=>s+(e.p4Planned||0),0)||m.target))):m.target;const value=total[m.id]||0;return {...m,target,value,ratio:target>0?value/target:null,overdue:0,dueToday:0};});
 const wakeResponses=week.entries.filter(e=>e.date>=wakeScheduleStart&&typeof e.wokeOnSchedule==='boolean');
 if(wakeResponses.length&&!week.metrics.some(m=>m.id==='wokeOnSchedule')){
  const target=wakeResponses.length,value=wakeResponses.filter(e=>e.wokeOnSchedule===true).length;
  metrics.push({id:'wokeOnSchedule',name:'Acordar no horário da agenda',area:'Disciplina',unit:'dias',active:true,weight:2,target,value,ratio:value/target,overdue:0,dueToday:0});
 }
 const scores:Record<string,number|null>={};for(const area of areas){const applicable=metrics.filter(m=>isLeadMetric(m)&&m.area===area&&m.ratio!==null&&m.weight>0);scores[area]=applicable.length?applicable.reduce((s,m)=>s+Math.min(1,m.ratio!)*m.weight,0)/applicable.reduce((s,m)=>s+m.weight,0):null;}
 if(week.commercialVersion===1&&week.manualCommercialVersion!==1&&!week.commercialConfirmed)scores.Comercial=null;
 const applicable=areas.filter(a=>scores[a]!==null&&week.weights[a]>0);const overall=applicable.length?applicable.reduce((s,a)=>s+scores[a]!*week.weights[a],0)/applicable.reduce((s,a)=>s+week.weights[a],0):null;
 const totalWeight=areas.reduce((s,a)=>s+(week.weights[a]||0),0),knownWeight=applicable.reduce((s,a)=>s+week.weights[a],0);
 return {metrics,scores,overall:week.commercialVersion===1&&week.manualCommercialVersion!==1&&!week.commercialConfirmed?null:overall,partialOverall:totalWeight>0?applicable.reduce((s,a)=>s+scores[a]!*week.weights[a],0)/totalWeight:null,coverage:totalWeight>0?knownWeight/totalWeight:0,total};
}
export function projection(goal:Goal,progress:number){if(progress<=0||goal.unit==='kg'||goal.confirmed===false||(goal.stock&&goal.initialConfirmed===false))return null;return goal.stock?goal.initial+(goal.value-goal.initial)/progress:goal.value/progress;}
export function applyConfirmedWeights(period:Period,now=Date.now()):void {
 if((period.confirmedWeightsVersion??0)>=2||period.closed)return;
 period.weeks.forEach((w,i)=>{if(i<2||Date.parse(weekBounds(period,i).end)<=now)return;w.weights.Comercial=45;w.weights.Disciplina=10;});
 period.confirmedWeightsVersion=2;
}
export function applyConfirmedSchedule(period:Period,now=Date.now()):void {
 if(period.commercialScheduleVersion===1||period.closed)return;
 period.weeks.forEach((w,i)=>{
  if(i<2||w.simplificationVersion===1||w.strategyVersion!==1||Date.parse(weekBounds(period,i).end)<=now)return;
  w.commercialDays={online:[1,5],presential:[2,3,4]};
  // Replace only the superseded automatic allocation; other daily plans stay intact.
  if(w.dailyTargets){delete w.dailyTargets.leads;delete w.dailyTargets.visits;}
 });
 period.commercialScheduleVersion=1;
}
// Approved change: online ends 19/10; new prospecting volume starts 26/10.
// Keep raw entries and a copy of replaced rules; weeks 1–2 are untouched.
export function applySimplifiedDashboard(period:Period):void {
 if(new Date(period.start).toLocaleDateString('en-CA',{timeZone:'America/Sao_Paulo'})!=='2026-10-06')return;
 const retired=new Set(['leads','reviews','visitReviews','meetingReviews','commercialWeekly','weekly','commitments','p4']);
 period.weeks.forEach((w,i)=>{
  if(i<2||w.simplificationVersion===1)return;
  w.previousDashboardRules=structuredClone({metrics:w.metrics,dailyTargets:w.dailyTargets,commercialDays:w.commercialDays});
  const nutrition=w.metrics.find(m=>m.id==='nutrition');
  w.metrics=w.metrics.filter(m=>!retired.has(m.id)&&m.id!=='nutrition');
  const visits=w.metrics.find(m=>m.id==='visits'),followups=w.metrics.find(m=>m.id==='followups');
  if(visits){visits.name='Novas empresas presenciais';visits.unit='empresas';visits.weight=60;visits.active=true;if(i>=3)visits.target=i<=10?20:0;}
  if(followups){followups.name='Follow-ups previstos concluídos';followups.weight=40;followups.active=true;}
  w.commercialDays={online:[],presential:i>=3?[1,2,3,4]:(w.commercialDays?.presential??[2,3,4])};
  if(w.dailyTargets){for(const id of retired)delete w.dailyTargets[id];if(i>=3)delete w.dailyTargets.visits;}
  for(const [id,name] of [['caloriesMet','Calorias dentro da meta'],['proteinMet','Proteínas dentro da meta']]){
   w.metrics.push({id,name,area:'Saúde',unit:'dias',target:nutrition?.target??6,weight:20,active:nutrition?.active??true});
  }
  if(w.dailyTargets?.nutrition){w.dailyTargets.caloriesMet=[...w.dailyTargets.nutrition];w.dailyTargets.proteinMet=[...w.dailyTargets.nutrition];delete w.dailyTargets.nutrition;}
  w.simplificationVersion=1;
 });
 const clients=period.goals.find(g=>g.name==='Clientes fechados');if(clients)clients.target=commercialHorizon.clients;
}
// Counts are entered once per day. Legacy checkboxes and channel totals are not counts.
export function manualCommercialTotals(week:Pick<Week,'entries'>){
 const sum=(key:'visits'|'calls'|'scheduled'|'followupsRequired'|'followupsCompleted'|'callsWithAppointment'|'callsWithoutAppointment')=>week.entries.reduce((total,e)=>total+(Number.isFinite(e[key])?Math.max(0,Math.trunc(e[key]!)):0),0);
 const count=(v:number|undefined)=>Number.isFinite(v)?Math.max(0,Math.trunc(v!)):0;
 const calls=week.entries.reduce((total,e)=>total+Math.max(count(e.calls),count(e.callsWithAppointment)+count(e.callsWithoutAppointment)),0);
 const callsWithAppointment=sum('callsWithAppointment'),callsWithoutAppointment=sum('callsWithoutAppointment');
 return {visits:sum('visits'),calls,callsWithAppointment,callsWithoutAppointment,callsUnclassified:Math.max(0,calls-callsWithAppointment-callsWithoutAppointment),scheduled:sum('scheduled'),followupsRequired:sum('followupsRequired'),followups:sum('followupsCompleted')};
}
export function applyManualCommercial(period:Period,now=Date.now()):void {
 if(period.closed)return;
 period.weeks.forEach((w,i)=>{
  if(i<2||w.simplificationVersion!==1||w.manualCommercialVersion===1||Date.parse(weekBounds(period,i).end)<=now)return;
  w.previousCommercialEntries=structuredClone(w.entries);
  // Preserve confirmed imports as editable daily starting values, without double counting.
  if(w.commercialConfirmed&&w.commercialRows?.length){
   const dates=weekDates(period,i),stats=commercialStats({...w,commercialDates:dates});
   for(const date of dates){
    const daily=commercialStats({...w,commercialDates:[date]});
    const required=stats.planned.filter(r=>(r.original||r.due)===date).length;
    const completed=stats.completed.filter(r=>r.done===date).length;
    let e=w.entries.find(e=>e.date===date);
    if(!e&&!daily.presential&&!daily.meetings.length&&!required&&!completed)continue;
    if(!e){e=emptyEntry(date);w.entries.push(e);}
    e.visits=daily.presential;e.calls=Math.max(e.calls,daily.meetings.length);
    e.followupsRequired??=required;e.followupsCompleted??=completed;
   }
  }
  const followups=w.metrics.find(m=>m.id==='followups');
  if(followups){followups.name='Follow-ups feitos / necessários';followups.unit='follow-ups';followups.target=0;}
  const calls=w.metrics.find(m=>m.id==='calls');if(calls){calls.name='Reuniões realizadas';calls.unit='reuniões';}
  if(w.dailyTargets)delete w.dailyTargets.followups;
  w.manualCommercialVersion=1;
 });
}

export function initialState(now=Date.now()):State {
 const p=makePeriod(initialPeriod.name,initialPeriod.start);applyCommercialPlan(p);correctWeekOneTargets(p);applyConfirmedWeights(p);applyConfirmedSchedule(p);applySimplifiedDashboard(p);applyManualCommercial(p,now);
 return {periods:[p],selected:p.id,defaults:structuredClone(defaults),weights:{...weights,Disciplina:10},green:85,yellow:70,areaWeightsVersion:2};
}
// Replace only the known demonstration. Preserve existing real periods and user settings.
export function migrateDemoState(state:State,now=Date.now()):State {
 const preserved=state.periods.map(p=>({id:p.id,weeks:structuredClone(p.weeks.slice(0,2))}));
 for(const p of state.periods){if(!p.calendarVersion)migrateSundayCalendar(p);applyStrategy(p);p.weeks.forEach((w,i)=>{if(w.commercialVersion===1)w.commercialDates=weekDates(p,i);});}
 if(state.executionVersion!==1){state.weights={...state.weights,Comercial:45,Disciplina:10};for(const m of state.defaults)updateExecutionMetric(m);for(const m of addedMetrics)if(!state.defaults.some(x=>x.id===m.id))state.defaults.push({...m});state.executionVersion=1;}
 for(const p of state.periods)if(Date.parse(p.start)===Date.parse(initialPeriod.start))correctWeekOneTargets(p);
 for(const p of state.periods){applyConfirmedWeights(p);applyConfirmedSchedule(p);applySimplifiedDashboard(p);applyManualCommercial(p,now);}
 state.weights.Comercial=45;state.weights.Disciplina=10;
 for(const saved of preserved){const p=state.periods.find(p=>p.id===saved.id);if(p){p.weeks[0]=saved.weeks[0];p.weeks[1]=saved.weeks[1];}}
 for(const p of state.periods)applyOptionalMakers(p);
 const real=state.periods.filter(p=>p.name!=='Período demonstrativo');
 if(real.length===state.periods.length){for(const p of real){if(Date.parse(p.start)===Date.parse(initialPeriod.start)&&!p.commercialPlanVersion)applyCommercialPlan(p,true);}return state;}
 if(!real.length){const p=makePeriod(initialPeriod.name,initialPeriod.start,state.defaults,state.weights);applyCommercialPlan(p,true);correctWeekOneTargets(p);applySimplifiedDashboard(p);applyManualCommercial(p,now);return {...state,periods:[p],selected:p.id};}
 return {...state,periods:real,selected:real.some(p=>p.id===state.selected)?state.selected:real[0].id};
}

export function applyCommercialPlan(period:Period,preserveCustom=false):void {
 period.weeks.forEach((w,i)=>{
  if(w.entries.length||w.reviewed||w.strategyVersion===1)return;
  for(const m of w.metrics){
   if(!['leads','visits'].includes(m.id))continue;
   if(preserveCustom&&m.target!==defaults.find(d=>d.id===m.id)?.target)continue;
   m.target=m.id==='leads'?commercialPlan[i].leads:commercialPlan[i].visits;
  }
 });
 period.commercialPlanVersion=1;
}

// Apply the requested distribution once, without changing recorded historical weeks.
export function applyRequestedWeights(state:State,now=Date.now()):void {
 if((state.areaWeightsVersion??0)>=2)return;
 state.weights.Estudo=25;state.weights.Disciplina=5;state.areaWeightsVersion=2;
 for(const p of state.periods){
  if((p.areaWeightsVersion??0)>=2)continue;
  const activeIndex=virtualTime(p,now).week-1;
  if(!p.closed&&now<Date.parse(p.end)){
   p.weeks.forEach((w,i)=>{if(i<activeIndex)return;w.weights.Estudo=25;w.weights.Disciplina=5;});
  }
  p.areaWeightsVersion=2;
 }
}

export function correctWeekOneTargets(period:Period):void {
 if(period.weekOneTargetsVersion===1)return;
 for(const m of period.weeks[0].metrics){if(m.id==='scheduled')m.target=1;if(m.id==='calls')m.target=0;}
 period.weekOneTargetsVersion=1;
}

export type DateRange = {start:string;end:string};

export function scorePeriod(period:Period,now=Date.now(),range?:DateRange) {
 now=cycleClock(period,now);
 const inRange=(date:string)=>!range||(date>=range.start&&date<=range.end);
 const last=virtualTime(period,now).week-1;
 const included=period.weeks.slice(0,last+1).map((w,i)=>{const plan=dailyTargets(period,i),dates=weekDates(period,i),today=new Date(now).toLocaleDateString('en-CA',{timeZone:'America/Sao_Paulo'});return {...w,commercialDates:dates.filter(d=>d<=today&&inRange(d)),studyDates:dates.filter(d=>d<=today&&inRange(d)),studySessions:w.studySessions?.filter(e=>e.date<=today&&inRange(e.date)),p4Total:inRange(dates[dates.length-1])?w.p4Total:undefined,p4Completed:inRange(dates[dates.length-1])?w.p4Completed:undefined,weeklyPending:(dates[dates.length-1]>today||!inRange(dates[dates.length-1]))&&!(w.reviewed&&inRange(dates[dates.length-1])),visitRecords:(w.visitRecords||[]).filter(v=>v.date<=today&&inRange(v.date)),meetings:(w.meetings||[]).filter(m=>m.date<=today&&inRange(m.date)),entries:w.entries.filter(e=>e.date<=today&&inRange(e.date)),metrics:w.metrics.map(m=>({...m,target:w.reviewed&&inRange(dates[dates.length-1])&&['weekly','p4','commitments','commercialWeekly'].includes(m.id)?m.target:dates.reduce((s,d,j)=>s+(d<=today&&inRange(d)?plan[m.id]?.[j]||0:0),0)})),reviewed:w.reviewed&&inRange(dates[dates.length-1])};}).filter((_,i)=>!range||weekDates(period,i).some(inRange));
 if(!included.length)return scoreWeekToDate(period,0,now,'9999-12-31');
 const combined:Week={metrics:[],weights:{...included[0].weights},executionVersion:included.some(w=>w.executionVersion===1)?1:undefined,visitRecords:included.flatMap(w=>(w.visitRecords||[]).filter(v=>v.date<=new Date(now).toLocaleDateString('en-CA',{timeZone:'America/Sao_Paulo'}))),meetings:included.flatMap(w=>(w.meetings||[]).filter(m=>m.date<=new Date(now).toLocaleDateString('en-CA',{timeZone:'America/Sao_Paulo'}))),entries:included.flatMap(w=>w.entries.filter(e=>Date.parse(e.date+'T00:00:00-03:00')<=now)),reviewed:false,note:''};
 const byId=new Map<string,Metric>();
 for(const w of included){for(const m of w.metrics){if(!m.active)continue;const existing=byId.get(m.id);if(existing){existing.target+=m.target;existing.weight+=m.weight;existing.name=m.name;if(existing.unit!==m.unit)existing.unit='registros';}else byId.set(m.id,{...m});}}
 combined.metrics=[...byId.values()].map(m=>({...m,weight:m.weight/included.length}));
 for(const a of areas)combined.weights[a]=included.reduce((s,w)=>s+w.weights[a],0)/included.length;
 const result=scoreWeek(combined);
 const weekly=result.metrics.find(m=>m.id==='weekly');if(weekly){weekly.value=included.filter(w=>w.reviewed).length;weekly.ratio=weekly.target>0?weekly.value/weekly.target:null;}
 for(const a of areas){const ms=result.metrics.filter(m=>isLeadMetric(m)&&m.area===a&&m.ratio!==null&&m.weight>0);result.scores[a]=ms.length?ms.reduce((s,m)=>s+Math.min(1,m.ratio!)*m.weight,0)/ms.reduce((s,m)=>s+m.weight,0):null;}
 for(const id of result.metrics.map(m=>m.id)){const metric=result.metrics.find(m=>m.id===id);if(metric){const components=included.map(w=>scoreWeek(w).metrics.find(m=>m.id===id)).filter(Boolean);metric.target=components.reduce((s,m)=>s+m!.target,0);metric.value=components.reduce((s,m)=>s+m!.value,0);metric.ratio=metric.target>0?metric.value/metric.target:null;}}
 for(const a of areas){const ms=result.metrics.filter(m=>isLeadMetric(m)&&m.area===a&&m.ratio!==null&&m.weight>0);result.scores[a]=ms.length?ms.reduce((s,m)=>s+Math.min(1,m.ratio!)*m.weight,0)/ms.reduce((s,m)=>s+m.weight,0):null;}
 const eligible=areas.filter(a=>result.scores[a]!==null&&combined.weights[a]>0);
 result.overall=eligible.length?eligible.reduce((s,a)=>s+result.scores[a]!*combined.weights[a],0)/eligible.reduce((s,a)=>s+combined.weights[a],0):null;
 if(included.some(w=>w.strategyVersion===1)){
  const snapshots=included.map(w=>scoreWeek(w));
  result.partialOverall=snapshots.reduce((s,v)=>s+(v.overall??v.partialOverall??0),0)/snapshots.length;
  result.coverage=snapshots.reduce((s,v)=>s+v.coverage,0)/snapshots.length;
  for(const a of ['Comercial','Saúde','Estudo',...(included.some(w=>w.simplificationVersion===1)?['Disciplina']:[])]){const valid=snapshots.map(s=>s.scores[a]).filter((v):v is number=>v!==null);result.scores[a]=valid.length?valid.reduce((s,v)=>s+v,0)/valid.length:null;}
  const eligible=areas.filter(a=>result.scores[a]!==null&&combined.weights[a]>0);
  result.overall=!eligible.length||snapshots.some((s,i)=>s.scores.Comercial===null&&included[i].weights.Comercial>0)?null:eligible.reduce((s,a)=>s+result.scores[a]!*combined.weights[a],0)/eligible.reduce((s,a)=>s+combined.weights[a],0);
  for(const key of new Set(snapshots.flatMap(s=>Object.keys(s.total))))result.total[key]=snapshots.reduce((sum,s)=>sum+(s.total[key]||0),0);
 }
 const today=new Date(now).toLocaleDateString('en-CA',{timeZone:'America/Sao_Paulo'});
 for(const m of result.metrics){let past=0;let dueToday=0;period.weeks.slice(0,last+1).forEach((w,i)=>{const plan=dailyTargets(period,i),dates=weekDates(period,i);dates.forEach((d,j)=>{if(d<today&&inRange(d))past+=plan[m.id]?.[j]||0;if(d===today&&inRange(d))dueToday+=plan[m.id]?.[j]||0;});});if(m.id==='reviews'){past=scoreWeek({...combined,entries:combined.entries.filter(e=>e.date<today)}).total.calls||0;dueToday=(result.total.calls||0)-past;}m.overdue=Math.max(0,past-m.value);m.dueToday=dueToday;}
 return {...result,weights:{...period.weeks[last].weights},entries:combined.entries};
}

export function weekBounds(period:Pick<Period,'start'>,index:number):{start:string;end:string}{
 const startDay=new Date(period.start).toLocaleDateString('en-CA',{timeZone:'America/Sao_Paulo'});
 const weekday=new Date(startDay+'T12:00:00-03:00').getUTCDay();
 const firstEnd=Date.parse(startDay+'T00:00:00-03:00')+(7-(weekday+6)%7)*86400000;
 return {start:index===0?period.start:new Date(firstEnd+(index-1)*604800000).toISOString(),end:new Date(firstEnd+index*604800000).toISOString()};
}
export function weekIndexForDate(period:Period,date:string):number {
 if(date<new Date(period.start).toLocaleDateString('en-CA',{timeZone:'America/Sao_Paulo'}))return -1;
 const time=Date.parse(date+'T12:00:00-03:00');
 if(time>=Date.parse(period.end))return -1;
 const firstEnd=Date.parse(weekBounds(period,0).end);
 return time<firstEnd?0:Math.min((period.weeks?.length??12)-1,Math.floor((time-firstEnd)/604800000)+1);
}
export function weekDates(period:Period,index:number):string[]{const bounds=weekBounds(period,index);const startDay=new Date(bounds.start).toLocaleDateString('en-CA',{timeZone:'America/Sao_Paulo'});const first=Date.parse(startDay+'T00:00:00-03:00');return Array.from({length:Math.ceil((Date.parse(bounds.end)-first)/86400000)},(_,d)=>new Date(first+d*86400000).toLocaleDateString('en-CA',{timeZone:'America/Sao_Paulo'}));}
export function migrateSundayCalendar(period:Period):void {
 if(period.calendarVersion===1)return;
 const entries=period.weeks.flatMap(w=>w.entries);
 // Keep the original snapshots as an archive, then remap daily targets by date.
 const old=structuredClone(period.weeks);
 (period as Period&{previousCalendarWeeks?:Week[]}).previousCalendarWeeks=old;
 period.end=weekBounds(period,11).end;
 period.weeks.forEach((w,index)=>{
  w.entries=[];
  if(!old.some(w=>w.dailyTargets))return;
  const dates=weekDates(period,index);const targets:Record<string,number[]>={};
  for(const m of w.metrics){targets[m.id]=dates.map(date=>{
   const offset=Math.floor((Date.parse(date+'T12:00:00-03:00')-Date.parse(period.start))/86400000);
   const oldWeek=old[index],day=offset-index*7;
   return day>=0&&day<7?(oldWeek?.dailyTargets?.[m.id]?.[day]??0):0;
  });
  if(targets[m.id].reduce((s,v)=>s+v,0)===0&&m.target>0)delete targets[m.id];
  }
  w.dailyTargets=targets;
 });
 for(const e of entries){const index=weekIndexForDate(period,e.date);if(index>=0)period.weeks[index].entries.push(e);else{const extended=period as Period&{unassignedEntries?:Entry[]};extended.unassignedEntries=[...(extended.unassignedEntries||[]),e];}}
 period.calendarVersion=1;
}

export function dailyTargets(period:Period,index:number):Record<string,number[]>{
 const week=period.weeks[index],dates=weekDates(period,index),result:Record<string,number[]>={};
 for(const m of week.metrics){
  if(week.manualCommercialVersion===1&&m.id==='followups'){result[m.id]=dates.map(date=>manualCommercialTotals({entries:week.entries.filter(e=>e.date===date)}).followupsRequired);continue;}
  const stored=week.dailyTargets?.[m.id];
  const sum=stored?.reduce((s,v)=>s+v,0)||0;
  if(stored&&stored.length===dates.length&&Math.abs(sum-m.target)<.00001){result[m.id]=[...stored];continue;}
  if(stored&&stored.length===dates.length&&sum>0){result[m.id]=stored.map(v=>v*m.target/sum);continue;}
  const weekdays=dates.map(d=>new Date(d+'T12:00:00-03:00').getUTCDay());
  let days:number[];
  if(m.id==='leads')days=week.commercialDays?.online??(index===1&&Date.parse(period.start)===Date.parse(initialPeriod.start)?dailyPatterns.initialPeriodWeek2.online:dailyPatterns.online);
  else if(m.id==='visits')days=week.commercialDays?.presential??(index===1&&Date.parse(period.start)===Date.parse(initialPeriod.start)?dailyPatterns.initialPeriodWeek2.presential:dailyPatterns.presential);
  else if(['weekly','p4','commitments','commercialWeekly'].includes(m.id)||(m.id==='perfect'&&week.executionVersion===1))days=[weekdays[weekdays.length-1]];
  else if(['caloriesMet','proteinMet'].includes(m.id))days=[1,2,3,4,5,6];
  else if(['updates','makers','daily','followups','sleep','sugarFree','reading','wokeOnSchedule','sleptOnSchedule'].includes(m.id))days=weekdays;
  else days=weekdays.slice(0,5);
  const slots=weekdays.map((day,i)=>days.includes(day)?i:-1).filter(i=>i>=0);
  result[m.id]=Array(dates.length).fill(0);
  if(slots.length)slots.forEach((i,j)=>{result[m.id][i]=Number.isInteger(m.target)?Math.floor(m.target/slots.length)+(j<m.target%slots.length?1:0):m.target/slots.length;});
 }
 return result;
}
export function scoreWeekToDate(period:Period,index:number,now=Date.now(),day?:string){
 now=cycleClock(period,now);
 const source=period.weeks[index],dates=weekDates(period,index),today=new Date(now).toLocaleDateString('en-CA',{timeZone:'America/Sao_Paulo'}),plan=dailyTargets(period,index);
 const selected=dates.map((d,i)=>(day?d===day:d<=today)?i:-1).filter(i=>i>=0);
 const week:Week={...source,commercialDates:selected.map(i=>dates[i]),studyDates:selected.map(i=>dates[i]),studySessions:source.studySessions?.filter(e=>day?e.date===day:e.date<=today),weeklyPending:!selected.includes(dates.length-1)&&!source.reviewed,visitRecords:(source.visitRecords||[]).filter(v=>day?v.date===day:v.date<=today),meetings:(source.meetings||[]).filter(m=>day?m.date===day:m.date<=today),p4Total:selected.includes(dates.length-1)||source.reviewed?source.p4Total:undefined,p4Completed:selected.includes(dates.length-1)||source.reviewed?source.p4Completed:undefined,metrics:source.metrics.map(m=>({...m,target:!day&&source.reviewed&&['weekly','p4','commitments','commercialWeekly'].includes(m.id)?m.target:selected.reduce((s,i)=>s+(plan[m.id]?.[i]||0),0)})),entries:source.entries.filter(e=>day?e.date===day:e.date<=today),reviewed:source.reviewed&&(!day||selected.includes(dates.length-1))};
 const result=scoreWeek(week);for(const m of result.metrics){let past=selected.reduce((s,i)=>s+(dates[i]<today?plan[m.id]?.[i]||0:0),0);if(m.id==='reviews')past=scoreWeek({...week,entries:week.entries.filter(e=>e.date<today)}).total.calls||0;m.overdue=Math.max(0,past-m.value);m.dueToday=selected.reduce((s,i)=>s+(dates[i]===today?plan[m.id]?.[i]||0:0),0);}
 return {...result,entries:week.entries,weights:week.weights};
}

export function updateExecutionMetric(m:Metric):void {
 const ws:Record<string,number>={visits:4,leads:3,reviews:1,minutes:3,updates:2,makers:1,daily:2,weekly:1};if(m.id in ws)m.weight=ws[m.id];
 if(m.id==='reviews')m.name='Revisões de prospecções e calls';
 if(m.id==='quality'){m.name='Todos os treinos com nota ≥ 7';m.target=5;}
 if(m.id==='perfect'){m.name='Treinos com nota 9 ou 10';m.target=1;}
}
export function configureExecution(period:Period,from:number):void {
 period.weeks.forEach((w,i)=>{if(i<from||w.executionVersion===1)return;w.weights={...w.weights,Comercial:45,Disciplina:10};w.metrics.forEach(updateExecutionMetric);for(const m of addedMetrics)if(!w.metrics.some(x=>x.id===m.id))w.metrics.push({...m,target:['followups','sleep'].includes(m.id)?weekDates(period,i).length:m.target});w.executionVersion=1;});
}


export function commercialSummaryTotals(period:Period,index:number,scope:string,now=Date.now(),range?:DateRange){
 const today=new Date(now).toLocaleDateString('en-CA',{timeZone:'America/Sao_Paulo'});
 const entries=period.weeks.flatMap((w,i)=>w.manualCommercialVersion===1&&((scope==='period'||scope==='custom')?weekDates(period,i)[0]<=today:i===index)?w.entries.filter(e=>scope==='day'?e.date===today:e.date<=today&&(!range||(e.date>=range.start&&e.date<=range.end))):[]);
 const manual=manualCommercialTotals({entries});
 const execution=(scope==='period'||scope==='custom')?scorePeriod(period,now,range):scoreWeekToDate(period,index,now,scope==='day'?today:undefined);
 // Both views must use the same historical + current count of companies.
 // Legacy follow-up checkboxes are days, so they remain outside the manual task counts.
 const allEntries=period.weeks.flatMap((w,i)=>((scope==='period'||scope==='custom')?weekDates(period,i)[0]<=today:i===index)?w.entries.filter(e=>scope==='day'?e.date===today:e.date<=today&&(!range||(e.date>=range.start&&e.date<=range.end))):[]);
 const classified=manualCommercialTotals({entries:allEntries}),calls=execution.total.calls||0;
 let correctedCalls=calls,withAppointment=classified.callsWithAppointment,withoutAppointment=classified.callsWithoutAppointment;
 for(const [i,w] of period.weeks.entries()){
  if(scope!=='period'&&scope!=='custom'&&i!==index)continue;
  for(const [date,correction] of Object.entries(w.historicalMeetings||{})){
   if((range&&(date<range.start||date>range.end))||date>today||(scope==='day'&&date!==today))continue;
   const original=w.entries.find(e=>e.date===date);
   correctedCalls+=correction.calls-(original?.calls||0);
   withAppointment+=correction.withAppointment-(original?.callsWithAppointment||0);
   withoutAppointment+=correction.withoutAppointment-(original?.callsWithoutAppointment||0);
  }
 }
 return {...manual,visits:execution.total.visits||0,calls:correctedCalls,callsWithAppointment:withAppointment,callsWithoutAppointment:withoutAppointment,callsUnclassified:Math.max(0,correctedCalls-withAppointment-withoutAppointment)};
}

export function classifyPastMeetings(period:Period,date:string,withAppointment:number,withoutAppointment:number){
 const index=weekIndexForDate(period,date),entry=period.weeks[index]?.entries.find(e=>e.date===date);
 if(!entry)throw new Error('Não há registro diário nesta data.');
 if([withAppointment,withoutAppointment].some(v=>!Number.isInteger(v)||v<0))throw new Error('Informe quantidades inteiras não negativas.');
 if(withAppointment+withoutAppointment>entry.calls)throw new Error(`A classificação não pode ultrapassar as ${entry.calls} reuniões já registradas neste dia.`);
 entry.callsWithAppointment=withAppointment;entry.callsWithoutAppointment=withoutAppointment;
}


export function meetingEntryForDate(period:Period,date:string):Entry{
 const w=period.weeks[weekIndexForDate(period,date)],e=structuredClone(w?.entries.find(e=>e.date===date)??emptyEntry(date)),correction=w?.historicalMeetings?.[date];
 if(correction){e.calls=correction.calls;e.callsWithAppointment=correction.withAppointment;e.callsWithoutAppointment=correction.withoutAppointment;}
 return e;
}
export function saveHistoricalMeetings(period:Period,date:string,calls:number,withAppointment:number,withoutAppointment:number,now=Date.now()){
 const index=weekIndexForDate(period,date);
 if(index<0||date>new Date(now).toLocaleDateString('en-CA',{timeZone:'America/Sao_Paulo'}))throw new Error('Escolha uma data passada dentro do ciclo.');
 if([calls,withAppointment,withoutAppointment].some(v=>!Number.isInteger(v)||v<0)||withAppointment+withoutAppointment>calls)throw new Error('Informe quantidades inteiras; a classificação não pode ultrapassar o total.');
 const w=period.weeks[index];w.historicalMeetings??={};w.historicalMeetings[date]={calls,withAppointment,withoutAppointment};
}
