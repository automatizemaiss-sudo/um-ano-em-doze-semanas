'use client';
import type React from 'react';
import {DailyStudyUpdates} from './DailyStudyUpdates';
import type {Entry,Period} from '../lib/engine';
import {setRecoveryEnd} from '../lib/recovery';
type Update=(fn:(p:Period)=>void)=>void;
type XSession={done:boolean;note:string};
export function RecoveryEntry({entry,setEntry,xSession,setXSession}:{entry:Entry;setEntry:(e:Entry)=>void;xSession:XSession;setXSession:(x:XSession)=>void}){
 const check=(key:'sugarFree'|'activityDone'|'wokeOnSchedule'|'sleptOnSchedule',label:string)=><label className="check-label"><input type="checkbox" checked={entry[key]===true} onChange={e=>setEntry({...entry,[key]:e.target.checked})}/> {label}</label>;
 return <><h3>Saúde</h3>{check('sugarFree','Não comi açúcar')}{check('activityDone','Fiz atividade física')}
  <h3>Leitura</h3><label>Minutos de leitura · meta de 60<input type="number" min="0" step="1" value={entry.readingMinutes??0} onChange={e=>setEntry({...entry,readingMinutes:Math.max(0,Math.trunc(Number(e.target.value)||0))})}/></label>
  <h3>Sono</h3>{check('wokeOnSchedule','Acordei no horário da agenda')}{check('sleptOnSchedule','Dormi no horário da agenda')}
  <DailyStudyUpdates entry={entry} setEntry={setEntry} xSession={xSession} setXSession={setXSession}/></>;
}
function Rows({period,update,field,label}:{period:Period;update:Update;field:'books'|'outcomes';label:string}){
 return <>{(period[field]??[]).map((b,i)=><div key={i} style={{display:'flex',alignItems:'center',gap:12,marginTop:14}}><input type="checkbox" style={{width:18,height:18,flex:'none'}} aria-label={'Concluir '+b.title} checked={b.done} onChange={e=>{const value=e.target.checked;update(p=>{p[field]![i].done=value;});}}/><textarea rows={1} style={{flex:1,minWidth:0,padding:10,border:'1px solid var(--border)',borderRadius:8,font:'inherit',color:'inherit',minHeight:0,resize:'vertical',fieldSizing:'content'} as React.CSSProperties} aria-label={label+' '+(i+1)} value={b.title} onChange={e=>{const value=e.target.value;update(p=>{p[field]![i].title=value;});}}/></div>)}</>;
}
export function FinalGoals({period,update}:{period:Period;update:Update}){
 const books=period.books??[],outcomes=period.outcomes??[],read=books.filter(b=>b.done).length,booksDone=books.length>0&&read===books.length;
 return <><section className="card" style={{marginTop:20}}><div className="section-title"><h2>Objetivos finais</h2><span>{outcomes.filter(o=>o.done).length+Number(booksDone)} de {outcomes.length+1}</span></div>
  <div style={{display:'flex',alignItems:'center',gap:12,marginTop:14}}><input type="checkbox" style={{width:18,height:18,flex:'none'}} aria-label="Todos os livros lidos" checked={booksDone} disabled readOnly/><span style={{padding:10}}>Ler {books.length} livros · {read} de {books.length}</span></div>
  <Rows period={period} update={update} field="outcomes" label="Objetivo"/></section>
 <section className="card" style={{marginTop:20}}><div className="section-title"><h2>Livros para finalizar</h2><span>{read} de {books.length}</span></div>
  <div className="track"><i className="bg-green" style={{width:books.length?read/books.length*100+'%':0}}/></div>
  <Rows period={period} update={update} field="books" label="Livro"/></section></>;
}
export function RecoveryEnd({period,update,message}:{period:Period;update:Update;message:(s:string)=>void}){
 const last=new Date(Date.parse(period.end)-1).toLocaleDateString('en-CA',{timeZone:'America/Sao_Paulo'});
 return <label>Último dia das férias<input type="date" value={last} onChange={e=>{if(!e.target.value)return;const next=structuredClone(period);try{setRecoveryEnd(next,e.target.value);}catch(error){message(error instanceof Error?error.message:'Data inválida.');return;}update(p=>{p.weeks=next.weeks;p.end=next.end;});message('Fim das férias ajustado para o domingo dessa semana.');}}/></label>;
}
