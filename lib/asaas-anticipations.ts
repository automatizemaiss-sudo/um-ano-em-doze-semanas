import {cents, isUntouchedAsaasOpeningEntry, validDate, type CompanyFinance} from './company-finance.ts';

export type AsaasAnticipation = {
  id: string; installment: string; due: string; status: string;
  gross: number; processingFee: number; anticipationFee: number; net: number;
};

const normalize = (text: string) => text.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

function reportDate(value: unknown) {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  const text = String(value ?? '').trim();
  const parts = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text);
  return parts ? [parts[3], parts[2], parts[1]].join('-') : text;
}

const headings = [
  'ID da antecipação', 'Tipo', 'Vencimento', 'Situação', 'Valor bruto (R$)',
  'Taxa da cobrança/venda (R$)', 'Taxa de antecipação (R$)', 'Valor a receber (R$)',
].map(normalize);

export function parseAsaasAnticipations(rows: readonly (readonly unknown[])[]) {
  const labels = rows[0]?.map(cell => normalize(String(cell ?? ''))) ?? [];
  const indexes = headings.map(column => labels.indexOf(column));
  if (indexes.some(index => index === -1)) throw new Error('Selecione o relatório de antecipações do Asaas em XLSX.');
  const entries = new Map<string, AsaasAnticipation>();
  for (const [rowIndex, row] of rows.slice(1).entries()) {
    if (row.every(cell => cell == null || cell === '')) continue;
    const [id, installment, rawDue, status, ...values] = indexes.map(index => row[index]);
    const due = reportDate(rawDue);
    const [gross, processingFee, anticipationFee, net] = values.map(value => cents(String(value ?? '')));
    if (!String(id ?? '').trim() || !String(status ?? '').trim() || !validDate(due) ||
        [gross, processingFee, anticipationFee, net].some(value => !Number.isSafeInteger(value) || value < 0) ||
        gross - processingFee - anticipationFee !== net) {
      throw new Error('Confira os valores, o vencimento e a situação na linha ' + (rowIndex + 2) + ' do relatório.');
    }
    const entry = {id: String(id).trim(), installment: String(installment ?? '').trim(), status: String(status).trim(),
      due, gross, processingFee, anticipationFee, net};
    if (entries.has(entry.id)) throw new Error('O relatório contém uma antecipação repetida. Exporte o arquivo novamente.');
    entries.set(entry.id, entry);
  }
  if (!entries.size) throw new Error('O relatório está sem registros de antecipação.');
  return [...entries.values()];
}

export async function readAsaasAnticipations(file: File) {
  if (file.size > 5_000_000) throw new Error('Selecione um relatório de até 5 MB.');
  const {readSheet} = await import('read-excel-file/browser');
  return parseAsaasAnticipations(await readSheet(file));
}

export function asaasAnticipationTotals(entries: AsaasAnticipation[], status: 'credited' | 'review') {
  const matching = entries.filter(entry => normalize(entry.status) === (status === 'credited' ? 'creditado' : 'em analise'));
  return matching.reduce((totals, entry) => ({
    base: totals.base + entry.gross - entry.processingFee,
    cost: totals.cost + entry.anticipationFee,
    net: totals.net + entry.net,
    count: totals.count + 1,
  }), {base: 0, cost: 0, net: 0, count: 0});
}

export function mergeAsaasAnticipations(finance: CompanyFinance, imported: AsaasAnticipation[]): CompanyFinance {
  const merged = new Map((finance.asaasAnticipations ?? []).map(entry => [entry.id, entry]));
  for (const entry of imported) {
    if (normalize(merged.get(entry.id)?.status ?? '') === 'creditado' && normalize(entry.status) === 'em analise') continue;
    merged.set(entry.id, entry);
  }
  const asaasAnticipations = [...merged.values()];
  const opening = finance.entries.filter(isUntouchedAsaasOpeningEntry);
  const credited = opening.filter(entry => entry.id !== 'asaas-analise');
  const analysis = opening.find(entry => entry.id === 'asaas-analise');
  const reportCredit = asaasAnticipationTotals(asaasAnticipations, 'credited');
  const reportReview = asaasAnticipationTotals(asaasAnticipations, 'review');
  const replaced = new Set<string>();
  if (credited.length && reportCredit.count === credited.length &&
      reportCredit.base === credited.reduce((sum, entry) => sum + entry.amount, 0))
    credited.forEach(entry => replaced.add(entry.id));
  if (analysis && reportReview.base === analysis.amount) replaced.add(analysis.id);
  return {
    ...finance, asaasAnticipations,
    entries: finance.entries.map(entry => replaced.has(entry.id) ? {...entry, status: 'cancelled'} : entry),
  };

}
