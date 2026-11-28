import assert from 'node:assert/strict';
import {test} from 'node:test';
import {asaasQuoteValid, asaasReceivables, businessEffect, entriesThrough, invoiceDate, openInvoices, snapshot, validateEntry, type CashEntry, type CompanyFinance} from './company-finance.ts';
import {asaasAnticipationTotals, mergeAsaasAnticipations, parseAsaasAnticipations} from './asaas-anticipations.ts';
import {readStatement} from './finance-statement.ts';

const opening = (): CompanyFinance => ({
  version: 1,
  cutoff: '2026-11-28',
  openingDebt: 10000,
  accounts: [
    {id: 'a', name: 'Empresa A', business: true, opening: 20000},
    {id: 'b', name: 'Empresa B', business: true, opening: 10000},
    {id: 'pf', name: 'Pessoal', business: false, opening: 30000},
  ],
  card: {closingDay: 17, paymentDay: 24, limit: 50000},
  entries: [], recurring: [], reconciled: {},
});

test('transferências preservam caixa consolidado e adiantamentos/devoluções atualizam a dívida', () => {
  const finance = opening();
  finance.entries = [
    {id: 'historical', kind: 'transfer', date: '2026-11-25', status: 'confirmed', from: 'a', to: 'b', name: 'Histórico', amount: 9999},
    {id: 'transfer', kind: 'transfer', date: '2026-12-01', status: 'confirmed', from: 'a', to: 'b', name: 'Entre contas da empresa', amount: 4000},
    {id: 'advance', kind: 'advance', date: '2026-12-01', status: 'confirmed', from: 'pf', to: 'a', name: 'Adiantamento', amount: 6000},
    {id: 'refund', kind: 'refund', date: '2026-12-02', status: 'confirmed', from: 'b', to: 'pf', name: 'Devolução', amount: 2000},
    {id: 'expense', kind: 'personalExpense', date: '2026-12-03', status: 'confirmed', from: 'pf', name: 'Despesa pela titular', amount: 1250},
  ];
  for (const entry of finance.entries) validateEntry(entry, finance.accounts);
  assert.deepEqual(snapshot(finance, finance.cutoff).balances.map(item => item.balance), [20000, 10000, 30000]);
  assert.equal(businessEffect(finance, finance.entries[1]), 0);
  assert.deepEqual(snapshot(finance, '2026-12-03').balances.map(item => item.balance), [22000, 12000, 24750]);
  assert.equal(snapshot(finance, '2026-12-03').cash, 34000);
  assert.equal(snapshot(finance, '2026-12-03').debt, 15250);
});

test('a compra gera fatura e só o pagamento tira dinheiro do caixa', () => {
  const finance = opening();
  assert.equal(invoiceDate(finance.card, '2026-12-17'), '2026-12-24');
  assert.equal(invoiceDate(finance.card, '2026-12-18'), '2027-01-24');
  const purchase: CashEntry = {id: 'purchase', date: '2026-12-09', amount: 9000, kind: 'card', status: 'confirmed', name: 'Compra'};
  const payment: CashEntry = {id: 'payment', date: '2026-12-24', invoice: '2026-12-24', amount: 9000, kind: 'cardPayment', status: 'confirmed', name: 'Pagamento', from: 'a'};
  finance.entries = [purchase, payment];
  const entries = entriesThrough(finance, '2027-01-01');
  assert.equal(openInvoices(entries, '2026-12-23')[0].open, 9000);
  assert.equal(openInvoices(entries, '2026-12-24')[0].open, 0);
  assert.equal(snapshot(finance, '2026-12-23').cash, 30000);
  assert.equal(snapshot(finance, '2026-12-24').cash, 21000);
});

test('a baixa com valor líquido substitui a parcela projetada sem duplicar a recorrência', () => {
  const finance = opening();
  finance.recurring = [{id: 'sale', start: '2026-12', day: 20, kind: 'receipt', amount: 10000, name: 'Parcela de teste'}];
  const planned = entriesThrough(finance, '2026-12-31')[0];
  const entry: CashEntry = {...planned, amount: 9000, status: 'confirmed', date: '2026-12-12', to: 'a', gross: 10000, fee: 600, anticipation: 400};
  validateEntry(entry, finance.accounts);
  finance.entries = [entry];
  assert.deepEqual(entriesThrough(finance, '2026-12-31'), [entry]);
  assert.equal(snapshot(finance, '2026-12-31').cash, 39000);
  assert.throws(() => validateEntry({...entry, amount: 9900}, finance.accounts), /bruto menos as taxas/);
});

test('conciliação lê CSV e OFX e mantém identificadores estáveis', async () => {
  const csv = new File(['Data;Valor;Identificador;Descrição\r\n01/12/2026;-5,20;1;"Nome; detalhe"\r\n02/12/2026;50,55;2;Pix\r\n'], 'teste.csv');
  const ofx = new File(['<OFX><STMTTRN>\n<DTPOSTED>20261203\n<TRNAMT>-12.34\n<FITID>abc\n<NAME>Pix\n</STMTTRN></OFX>'], 'teste.ofx');
  const parsed = await readStatement(csv);
  assert.deepEqual(parsed.map(({date, name, value}) => ({date, name, value})), [
    {date: '2026-12-01', name: 'Nome; detalhe', value: -520},
    {date: '2026-12-02', name: 'Pix', value: 5055},
  ]);
  assert.deepEqual(await readStatement(csv), parsed);
  assert.equal((await readStatement(ofx))[0].value, -1234);
});

test('uma despesa recorrente sem valor fica agendada e só afeta o caixa quando efetivada', () => {
  const finance = opening();
  finance.recurring = [{id: 'expense', start: '2026-12', day: 1, kind: 'expense', amount: 0, name: 'Despesa recorrente'}];
  const plans = entriesThrough(finance, '2027-01-31');
  assert.deepEqual(plans.map(item => item.date), ['2026-12-01', '2027-01-01']);
  validateEntry(plans[0], finance.accounts);
  assert.equal(businessEffect(finance, plans[0]), 0);
  assert.throws(() => validateEntry({...plans[0], status: 'confirmed', from: 'a'}, finance.accounts), /valor positivo/);
  finance.entries = [{...plans[0], status: 'confirmed', from: 'a', amount: 5000}];
  assert.equal(entriesThrough(finance, '2027-01-31').length, 2);
  assert.equal(snapshot(finance, '2026-12-01').cash, 25000);
  assert.equal(snapshot(finance, '2026-12-01').debt, 10000);
});

test('recebíveis manuais excluem estimativas iniciais, valores efetivados e outras contas', () => {
  const original: CashEntry = {id: 'asaas-parcela-1', name: 'Parcela', amount: 7500, date: '2027-03-01', kind: 'receipt', status: 'planned', to: 'asaas'};
  const entries: CashEntry[] = [
    original,
    {...original, id: 'asaas-analise', date: '', amount: 27500},
    {...original, id: 'credit-new', asaasStatus: 'awaiting'},
    {...original, id: 'asaas-parcela-2', status: 'confirmed'},
    {...original, id: 'asaas-parcela-3', asaasStatus: 'other'},
    {...original, id: 'asaas-parcela-4', status: 'cancelled'},
    {...original, id: 'deposit', to: 'a'},
  ];
  const summary = asaasReceivables(entries);
  assert.deepEqual(summary.awaiting.map(entry => entry.id), ['credit-new']);
  assert.equal(summary.total, 7500);
});

test('a cotação preserva bruto e líquido e rejeita um líquido superior ao bruto', () => {
  const quote = {gross: 120000, net: 103000, due: '2026-12-02', quotedOn: '2026-11-28'};
  assert.equal(asaasQuoteValid(quote), true);
  assert.equal(asaasQuoteValid({...quote, net: 130000}), false);
  assert.equal(asaasQuoteValid({...quote, due: '2026-12-41'}), false);
});

test('reimportar o XLSX atualiza por ID, sem duplicar nem alterar o caixa', () => {
  const header = ['ID da antecipação', 'Tipo', 'Vencimento', 'Situação', 'Valor bruto (R$)', 'Taxa da cobrança/venda (R$)', 'Taxa de antecipação (R$)', 'Valor a receber (R$)'];
  const row = ['id-1', 'Parcela 1 de 2', '15/01/2027', 'Em análise', 'R$ 155,00', 'R$ 5,00', 'R$ 3,00', 'R$ 147,00'];
  const pending = parseAsaasAnticipations([header, row]);
  const credited = parseAsaasAnticipations([header, [...row.slice(0, 3), 'Creditado', ...row.slice(4)]]);
  const finance = opening();
  const initial = mergeAsaasAnticipations(finance, pending);
  const updated = mergeAsaasAnticipations(initial, credited);
  const repeated = mergeAsaasAnticipations(updated, pending);
  assert.deepEqual(repeated, updated);
  assert.equal(updated.asaasAnticipations.length, 1);
  assert.deepEqual(asaasAnticipationTotals(updated.asaasAnticipations, 'credited'), {base: 15000, cost: 300, net: 14700, count: 1});
  assert.equal(snapshot(updated, '2027-01-15').cash, snapshot(finance, '2027-01-15').cash);
});
