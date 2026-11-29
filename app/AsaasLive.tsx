'use client';

import {useState} from 'react';
import {supabase} from '../lib/repository';

type Item = {id: string; name: string; gross: number; due: string};
type Result = {id: string; gross?: number; net?: number; unavailable?: boolean; documentation?: boolean};
export type AsaasFullQuote = {net: number; quotedAt: string};
type Quote = {results: Result[]; quotedAt: string};
const endpoint = '/api/asaas/anticipation';
const currency = (amount: number) => (amount / 100).toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'});

async function query<T>(path: string, ids?: string[]): Promise<T> {
  const session = await supabase?.auth.getSession();
  const token = session?.data.session?.access_token;
  if (!token) throw new Error('Conecte sua sessão do dashboard para consultar o Asaas.');
  const response = await fetch(path, {
    headers: {Authorization: 'Bearer ' + token, 'Content-Type': 'application/json'},
    method: ids ? 'POST' : 'GET', body: ids ? JSON.stringify({ids}) : undefined, cache: 'no-store',
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Não foi possível consultar o Asaas.');
  return data;
}

export function AsaasLive({onFullQuote}: {onFullQuote: (quote: AsaasFullQuote | null) => void}) {
  const [items, setItems] = useState<Item[] | null>(null);
  const [next, setNext] = useState<number | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const successful = quote?.results.filter(result => !result.unavailable) ?? [];
  const missing = (quote?.results.length ?? 0) - successful.length;
  const selectedGross = items?.reduce((sum, item) => sum + (selected.includes(item.id) ? item.gross : 0), 0) ?? 0;

  async function load(offset: number) {
    setError('');
    setBusy(true);
    if (!offset) {
      setItems(null);
      setNext(null);
      setSelected([]);
      setQuote(null);
      onFullQuote(null);
    }
    try {
      const page = await query<{items: Item[]; next: number | null}>(endpoint + '?offset=' + offset);
      setItems(previous => offset ? [...new Map([...(previous ?? []), ...page.items].map(item => [item.id, item])).values()] : page.items);
      setNext(page.next);
      if (!offset && page.next === null && page.items.length === 0) {
        onFullQuote({net: 0, quotedAt: new Date().toISOString()});
      }
    } catch (error) {
      setError((error as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function simulate(ids: string[]) {
    setError('');
    setQuote(null);
    setBusy(true);
    try {
      const results: Result[] = [];
      let quotedAt = '';
      for (let offset = 0; offset < ids.length; offset += 25) {
        const batch = await query<Quote>(endpoint, ids.slice(offset, offset + 25));
        results.push(...batch.results);
        quotedAt = batch.quotedAt;
      }
      const result = {results, quotedAt};
      setQuote(result);
      if (next === null && ids.length === items?.length &&
          result.results.length === ids.length &&
          result.results.every(item => !item.unavailable && typeof item.net === 'number')) {
        onFullQuote({net: result.results.reduce((sum, item) => sum + item.net!, 0), quotedAt: result.quotedAt});
      }
    } catch (error) {
      setError((error as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return <section>
    <h3>Disponível para antecipar</h3>
    <p>Consulte o Asaas e selecione os recebíveis que você quer simular.</p>
    <div className="cf-toolbar">
      <button type="button" className="primary" disabled={busy} onClick={() => void load(0)}>Consultar disponíveis no Asaas</button>
      {items && items.length > 0 && <button type="button" className="secondary" disabled={busy || selected.length === 0}
        onClick={() => void simulate(selected)}>Simular hoje ({selected.length})</button>}
      {items && items.length > 0 && next === null && <button type="button" className="secondary" disabled={busy}
        onClick={() => void simulate(items.map(item => item.id))}>Simular todos os disponíveis</button>}
    </div>
    {(busy || error) && <p role="status">{busy ? 'Consultando o Asaas…' : error}</p>}
    {items?.length === 0 && <p>Nenhum recebível elegível retornado pelo Asaas.</p>}
    {items && items.length > 0 && <>
      <p>{selected.length ? 'Bruto selecionado ' + currency(selectedGross) + '.' : 'Selecione até 25 recebíveis por simulação.'}</p>
      {items.length <= 25 && <button type="button" className="secondary" disabled={busy} onClick={() => {
        setSelected(selected.length === items.length ? [] : items.map(item => item.id));
        setQuote(null);
      }}>{selected.length === items.length ? 'Limpar seleção' : 'Selecionar todos os exibidos'}</button>}
      <div className="cf-table"><table>
        <thead><tr><th scope="col">Selecionar</th><th scope="col">Recebível</th><th scope="col">Vencimento</th><th scope="col">Bruto</th><th scope="col">Líquido simulado</th></tr></thead>
        <tbody>{items.map(item => {
          const result = quote?.results.find(result => result.id === item.id);
          return <tr key={item.id}>
            <td><input type="checkbox" aria-label={'Selecionar ' + item.name} checked={selected.includes(item.id)}
              disabled={busy || (selected.length >= 25 && !selected.includes(item.id))}
              onChange={event => {
                setSelected(event.target.checked ? [...selected, item.id] : selected.filter(id => id !== item.id));
                setQuote(null);
              }}/></td>
            <td>{item.name}</td><td>{item.due ? item.due.split('-').reverse().join('/') : '—'}</td><td>{currency(item.gross)}</td>
            <td>{result?.unavailable ? 'Indisponível' : result?.net !== undefined ? currency(result.net) : '—'}
              {result?.documentation && <small>Asaas exige documentação para solicitar</small>}</td>
          </tr>;
        })}</tbody>
      </table></div>
      {next !== null && <button type="button" className="secondary" disabled={busy} onClick={() => void load(next)}>Carregar mais recebíveis</button>}
    </>}
    {quote && <div aria-live="polite">
      {successful.length > 0 && <p><strong>Líquido simulado {currency(successful.reduce((sum, item) => sum + (item.net ?? 0), 0))}</strong>
        {' em ' + new Date(quote.quotedAt).toLocaleString('pt-BR', {timeZone: 'America/Sao_Paulo'})}.
        {' Soma das simulações individuais.'}</p>}
      {missing > 0 && <p>O Asaas não retornou uma cotação válida para {missing} dos {quote.results.length} recebíveis consultados.</p>}
    </div>}
  </section>;
}
