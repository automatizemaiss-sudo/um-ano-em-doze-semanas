'use client';
import {useState} from 'react';
import {weekDates,weekIndexForDate,type Period} from '../lib/engine';
import {months} from '../lib/strategy';
import {addFinancePayment,currency,emptyFinanceMonth,financeClients,financeDisplayMonth,financeDisplayTotals,financeEditable,financeObjective,financeState,financeTotals,monthFinancials,remuneration,setFinanceMonth,type FinanceMonth,type FinancePolicy} from '../lib/finance';
const money=(n:number|null)=>(n??0).toLocaleString('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:2});
const read=(f:FormData,key:string):number|null=>String(f.get(key)??'').trim()===''?0:currency(Number(f.get(key)));
const fields:[keyof Omit<FinanceMonth,'payments'|'note'|'closedAt'|'policySnapshot'>,string,string][]=[
 ['revenue','Faturamento realizado','Receita da operação gerada neste mês, mesmo que ainda não recebida.'],
 ['received','Recebimentos da operação','Valores efetivamente recebidos neste mês, inclusive de faturamento de meses anteriores.'],
 ['operatingCosts','Demais custos e despesas incorridos','Inclua tributos e custos operacionais. Exclua a remuneração e seus encargos, informados separadamente.'],
 ['operatingPaid','Pagamentos de custos e despesas','Saídas efetivas para custos operacionais e tributos, inclusive de meses anteriores. Exclua remuneração e seus encargos.'],
 ['ownerCharges','Encargos da remuneração incorridos','Custo efetivo da empresa além do valor transferido ao proprietário.'],
 ['ownerChargesPaid','Encargos da remuneração pagos','Valor desses encargos já pago neste mês.'],
 ['cashAvailable','Caixa disponível na PJ','Saldo real disponível após as movimentações já registradas. Novos pagamentos ao proprietário serão descontados ao serem registrados.'],
 ['ownerDebt','Empréstimos pendentes com o proprietário','Saldo do principal ainda devido. Devoluções reduzem este saldo e o caixa real; não são despesa nem reduzem o lucro.'],
 ['obligations','Obrigações a reservar','Conforme o alcance definido na política. Exclua remuneração, encargos da remuneração e capital de giro: já são considerados à parte.']
];
const statuses={historical:'Histórico anterior à nova política',missing:'Não liberada: faltam dados ou configuração',result:'Não liberada: resultado abaixo de R$ 3.000',cash:'Não liberada por insuficiência de caixa',released:'Remuneração liberada pela política gerencial',paid:'Faixa do mês já paga'};
type Props={period:Period;index:number;setIndex:(i:number)=>void;update:(f:(p:Period)=>void)=>void;message:(s:string)=>void;now:number};
export function Finance({period:p,index,setIndex,update,message,now}:Props){
 const [paymentNote,setPaymentNote]=useState('');
 const [contractEdit,setContractEdit]=useState<{periodId:string;id:string;date:string}|null>(null);
 const finance=financeState(p),month=finance.months[index]??emptyFinanceMonth(),dates=weekDates(p,index),editable=financeEditable(p,index,now),pay=remuneration(finance,index),summary=financeDisplayTotals(finance,index),current=monthFinancials(financeDisplayMonth(month)),today=new Date(now).toLocaleDateString('en-CA',{timeZone:'America/Sao_Paulo'}),clients=financeClients(finance,dates.at(-1)!<today?dates.at(-1)!:today);
 const run=(fn:(period:Period)=>void)=>{try{const draft=structuredClone(p);fn(draft);update(target=>{target.finance=draft.finance;});message('Dados financeiros salvos.');return true;}catch(error){message(error instanceof Error?error.message:'Não foi possível salvar.');return false;}};
 const activeIndex=weekIndexForDate(p,today),canConfigure=activeIndex>=2&&financeEditable(p,activeIndex,now);
 const contractMinDate=weekDates(p,0)[0],contractEndDate=weekDates(p,p.weeks.length-1).at(-1)!;
 const contractMaxDate=contractEndDate<today?contractEndDate:today;
 const validateContractDate=(period:Period,date:string)=>{
  const week=weekIndexForDate(period,date);
  if(!Number.isInteger(week)||week<0||date>contractMaxDate||!weekDates(period,week).includes(date))throw new Error('Escolha uma data do ciclo até hoje.');
 };
 const cards:[string,number|null,number,string][]=[['Novos clientes conquistados',(clients.historical??0)+clients.newCount,8,'clientes'],['Faturamento acumulado',summary.revenue,25000,'R$'],['Custos totais',summary.costs,8000,'limite'],['Lucro acumulado',summary.profit,17000,'R$'],['Caixa empresarial líquido',current.netCash,15000,'R$'],['Capacidade de remuneração do mês',pay.authorized===null?0:pay.status==='released'||pay.status==='paid'?pay.band:0,3200,'R$']];
 return <div className="strategy-page finance-page"><section className="card prose"><h2>Automatize Mais · sustentabilidade financeira</h2><p>{financeObjective}</p><p>Empresa e finanças acompanham resultados comerciais e ficam fora do score de execução. Todo lucro excedente permanece na empresa.</p><label>Mês operacional<select aria-label="Mês financeiro" value={index} onChange={e=>setIndex(Number(e.target.value))}>{months.map((name,i)=><option key={name} value={i}>{name} · semana {i+1}</option>)}</select></label><p>{dates[0].split('-').reverse().join('/')} a {dates.at(-1)!.split('-').reverse().join('/')} · segunda 00h a domingo 23h59. Janeiro = semana 1, fevereiro = semana 2.</p></section>
 {index<2?<section className="card"><h2>Histórico preservado</h2><p>A nova política inicia em 19/10/2026, na semana 3. Os valores antigos não são reclassificados automaticamente.</p></section>:<><div className="goal-grid">{cards.map(([label,value,target,unit])=><section className="card goal-card" key={label}><div className="goal-top">{label}</div><div className="goal-number">{unit==='clientes'?(value??0):money(value)}<small>{unit==='limite'?'Orçamento máximo: ':unit==='clientes'?'Meta: ':'Meta: '}{unit==='clientes'?target:money(target)}</small></div>{value!==null&&<><div className="track"><i style={{width:Math.min(100,Math.max(0,value/target*100))+'%',background:unit==='limite'&&value>target?'#b64545':undefined}}/></div><p>{unit==='limite'?value>target?'Acima do orçamento':`Disponível no orçamento: ${money(target-value)}`:`${(value/target*100).toLocaleString('pt-BR',{maximumFractionDigits:2})}% da meta`}</p></>}{label==='Capacidade de remuneração do mês'&&<small>Marco intermediário: R$ 2.000</small>}<a className="text-button" href={label==='Novos clientes conquistados'?'#finance-clients':label==='Capacidade de remuneração do mês'?'#finance-config':'#finance-month'}>Editar</a></section>)}</div>

 <section className="card" id="finance-month"><h2>Controle do mês operacional</h2>{!editable&&<p className="amber">Mês encerrado ou futuro: consulta dos registros preservados.</p>}<form key={p.id+index+JSON.stringify(month)} action={f=>{const m=structuredClone(month);for(const [key] of fields)m[key]=read(f,key);m.note=String(f.get('note')||'');run(p=>setFinanceMonth(p,index,m,now));}}><fieldset disabled={!editable}><div className="form-grid">{fields.map(([key,label,hint])=><label key={key}>{label}<input name={key} type="number" step="0.01" min="0" defaultValue={month[key]??0}/><small>{hint}</small></label>)}</div><label>Observações do fechamento<textarea name="note" defaultValue={month.note}/></label><button className="primary">Salvar totais do mês</button></fieldset></form><div className="quality-grid">{[['Recebido da operação no ciclo',summary.received],['Custos do mês com remuneração e encargos',current.costs],['Lucro gerencial do mês',current.profit]].map(([label,value])=><div key={String(label)}><span>{label}</span><strong>{money(value as number|null)}</strong></div>)}</div><p>Lucro = faturamento realizado − custos totais. Caixa líquido = caixa disponível na PJ − principal dos empréstimos pendentes. Devolução do principal não é custo e não é deduzida do lucro.</p></section> <section className="card"><h2>Remuneração · {months[index]}</h2>{pay.status!=='missing'&&<p role="status" className={pay.status==='released'?'green':'amber'}>{statuses[pay.status]}</p>}<div className="quality-grid">{[['Resultado antes da remuneração',pay.resultBefore],['Faixa pelo resultado',pay.band],['Já pago neste mês',pay.paid],['Saldo da faixa do mês',pay.remaining],['Autorizado para pagamento agora',pay.authorized],['Caixa próprio da operação',pay.ownCash],['Caixa após reservas',pay.available]].map(([label,value])=><div key={String(label)}><span>{label}</span><strong>{money(value as number|null)}</strong></div>)}</div>{pay.overpaid!==null&&pay.overpaid>0&&<p className="amber">Pagamentos registrados excedem a faixa atual em {money(pay.overpaid)}. O registro real é preservado.</p>}<p>Resultado abaixo de R$ 3.000: R$ 0. De R$ 3.000 a R$ 5.199,99: R$ 2.000. A partir de R$ 5.200: R$ 3.200.</p><p>A disponibilidade considera o menor valor entre caixa líquido de empréstimos e caixa próprio gerado pela operação, descontando obrigações, encargos ainda não pagos e capital de giro. Empréstimos e aportes não aumentam o faturamento nem o caixa próprio da operação.</p><p>Autorizar não registra pagamento. Salve os totais do mês antes de registrar pagamentos. Ao registrar um pagamento realizado, o valor sai do caixa informado; não o desconte novamente. Os valores abaixo são registros gerenciais de pagamentos efetivamente feitos, inclusive parciais.</p><form action={f=>{const payment={id:crypto.randomUUID(),date:String(f.get('date')),amount:Number(f.get('amount')),note:paymentNote};if(run(p=>addFinancePayment(p,index,payment,now)))setPaymentNote('');}}><fieldset disabled={!editable}><div className="form-grid"><label>Data do pagamento<input type="date" name="date" min={dates[0]} max={dates.at(-1)!<today?dates.at(-1):today} required defaultValue={dates.includes(today)?today:dates[0]}/></label><label>Valor transferido ao proprietário<input type="number" name="amount" min="0.01" step="0.01" required/></label><label>Observação<input value={paymentNote} onChange={e=>setPaymentNote(e.target.value)}/></label></div><button className="primary">Registrar pagamento realizado</button></fieldset></form><small>Os encargos efetivos são registrados separadamente. O valor recebido pelo proprietário não representa sozinho o custo total da empresa.</small>{month.payments.map(payment=><div className="strategy-row" key={payment.id}><span>{payment.date} · {money(payment.amount)} · {payment.note}</span><button disabled={!editable} onClick={()=>run(p=>{const m=structuredClone(p.finance!.months[index]);m.payments=m.payments.filter(x=>x.id!==payment.id);if(m.cashAvailable!==null)m.cashAvailable=currency(m.cashAvailable+payment.amount);setFinanceMonth(p,index,m,now);})}>Excluir registro incorreto</button></div>)}</section>
</>}
 <section className="card" id="finance-clients">
  <h2>Contratos assinados</h2>
  <p>Somente novos clientes com contrato assinado no ciclo. Histórico confirmado: {clients.historical??0} · novos registros: {clients.newCount}. Não repita os clientes incluídos no histórico.</p>
  <form key={p.id} action={f=>{
   const date=String(f.get('date')),name=String(f.get('name')).trim();
   if(!name){message('Informe o nome do cliente.');return;}
   run(p=>{
    validateContractDate(p,date);
    p.finance=structuredClone(financeState(p));
    if(p.finance.contracts.some(c=>c.name.toLocaleLowerCase()===name.toLocaleLowerCase()))throw new Error('Este cliente já possui contrato registrado.');
    p.finance.contracts.push({id:crypto.randomUUID(),name,date});
   });
  }}>
   <fieldset disabled={contractMinDate>contractMaxDate}>
    <div className="form-grid">
     <label>Cliente<input name="name" required/></label>
     <label>Data da assinatura<input type="date" name="date" required min={contractMinDate} max={contractMaxDate} defaultValue={contractMaxDate}/></label>
    </div>
    <button className="primary">Registrar contrato assinado</button>
   </fieldset>
  </form>
  {finance.contracts.map(c=>{
   const editing=contractEdit?.periodId===p.id&&contractEdit.id===c.id?contractEdit:null;
   return <div key={c.id} className="strategy-row">
    <span>{c.date} · {c.name}</span>
    {editing?<form onSubmit={event=>{
     event.preventDefault();
     if(run(p=>{
      validateContractDate(p,editing.date);
      p.finance=structuredClone(financeState(p));
      const contract=p.finance.contracts.find(contract=>contract.id===c.id);
      if(!contract)throw new Error('Contrato não encontrado.');
      contract.date=editing.date;
     }))setContractEdit(null);
    }}>
     <label>Data da assinatura de {c.name}<input type="date" required min={contractMinDate} max={contractMaxDate} value={editing.date} onChange={e=>setContractEdit({...editing,date:e.target.value})}/></label>
     <button className="primary">Salvar data</button>
     <button type="button" onClick={()=>setContractEdit(null)}>Cancelar</button>
    </form>:<button onClick={()=>setContractEdit({periodId:p.id,id:c.id,date:c.date})}>Editar data</button>}
    <button disabled={!canConfigure||weekIndexForDate(p,c.date)!==activeIndex} onClick={()=>run(p=>{
     p.finance=structuredClone(financeState(p));
     p.finance.contracts=p.finance.contracts.filter(x=>x.id!==c.id);
    })}>Excluir registro incorreto</button>
   </div>;
  })}
 </section>
 <section className="card" id="finance-config"><details open><summary>Configuração da política e saldos históricos</summary><form key={JSON.stringify(finance.policy)} action={f=>{const policy:FinancePolicy={workingCapital:read(f,'workingCapital'),initialOperatingCash:read(f,'initialOperatingCash'),obligationScope:String(f.get('obligationScope')) as FinancePolicy['obligationScope']};run(p=>{if(!canConfigure)throw new Error('Configure a política durante um mês operacional aberto.');p.finance=structuredClone(financeState(p));p.finance.policy=policy;const m=p.finance.months[activeIndex];if(m)m.policySnapshot=structuredClone(policy);});}}><fieldset disabled={!canConfigure}><div className="form-grid"><label>Capital de giro mínimo<input name="workingCapital" type="number" min="0" step="0.01" defaultValue={finance.policy.workingCapital??0}/></label><label>Caixa próprio da operação no início da semana 3<input name="initialOperatingCash" type="number" min="0" step="0.01" defaultValue={finance.policy.initialOperatingCash??0}/><small>Saldo já gerado pela operação em 19/10/2026. Exclua empréstimos e aportes pessoais.</small></label><label>Obrigações a reservar<select name="obligationScope" defaultValue={finance.policy.obligationScope}><option value="">A definir</option><option value="all">Todas as obrigações lançadas e não pagas</option><option value="month">Obrigações que vencem no mês operacional</option></select></label></div><button className="primary">Salvar política</button></fieldset></form><p>Cada mês salva a política utilizada. Alterações posteriores não substituem as regras dos meses encerrados.</p>
 <h3>Saldos anteriores a 19/10/2026</h3><p>Edite os saldos iniciais do acompanhamento financeiro.</p><form key={JSON.stringify(finance.opening)+finance.legacyClients} action={f=>{run(p=>{if(!canConfigure)throw new Error('Confirme saldos durante um mês operacional aberto.');p.finance=structuredClone(financeState(p));p.finance.opening={revenue:read(f,'openingRevenue'),received:read(f,'openingReceived'),costs:read(f,'openingCosts'),paid:read(f,'openingPaid')};const count=String(f.get('legacyClients'));if(count!=='')p.finance.legacyClients=Number(count);});}}><fieldset disabled={!canConfigure}><div className="form-grid">{[['openingRevenue','Faturamento realizado'],['openingReceived','Recebido da operação'],['openingCosts','Custos totais, incluindo remuneração e encargos'],['openingPaid','Remuneração efetivamente paga']].map(([name,label])=><label key={name}>{label}<input name={name} type="number" min="0" step="0.01" defaultValue={finance.opening[{openingRevenue:'revenue',openingReceived:'received',openingCosts:'costs',openingPaid:'paid'}[name] as keyof typeof finance.opening]??0} required/></label>)}<label>Clientes já conquistados<input name="legacyClients" type="number" min="0" step="1" defaultValue={finance.legacyClients??0} required/></label></div><button className="primary">Salvar saldos iniciais</button></fieldset></form>
 <h3>Registros anteriores preservados</h3>{finance.legacyGoals.filter(g=>g.area==='Empresa'&&g.confirmed!==false).map(g=><p key={g.name}>{g.name}: {g.unit==='R$'?money(g.value):g.value} · classificação original, não convertida automaticamente.</p>)}<p>A antiga meta de investimentos pessoais foi retirada do acompanhamento ativo. Os dados originais permanecem no backup.</p></details></section></div>;
}
