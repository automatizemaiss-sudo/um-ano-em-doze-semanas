import {createClient} from '@supabase/supabase-js';

const paymentId = /^pay_[a-zA-Z0-9_-]{1,80}$/;
const pageSize = 50;
const quoteLimit = 25;

function json(data: unknown, status = 200) {
  return Response.json(data, {status, headers: {'Cache-Control': 'private, no-store'}});
}

async function authorizedKey(request: Request) {
  const secret = process.env.ASAAS_API_KEY?.trim();
  const owner = process.env.ASAAS_DASHBOARD_USER_ID?.trim();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const publicKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!secret || !owner || !url || !publicKey)
    return json({error: 'A consulta ao Asaas precisa ser configurada no servidor.'}, 503);

  const token = /^Bearer ([^\s]+)$/.exec(request.headers.get('authorization') ?? '')?.[1];
  if (!token) return json({error: 'Conecte sua sessão do dashboard para consultar o Asaas.'}, 401);
  const client = createClient(url, publicKey, {
    auth: {persistSession: false, autoRefreshToken: false},
    global: {fetch: (input, options) => fetch(input, {...options, signal: AbortSignal.timeout(5000)})},
  });
  const {data, error} = await client.auth.getUser(token);
  return !error && data.user?.id === owner ? secret :
    json({error: 'Esta sessão do dashboard não está autorizada a consultar a conta Asaas.'}, 403);
}

async function asaas(path: string, secret: string, payment?: string) {
  return fetch('https://api.asaas.com/v3/' + path, {
    headers: {access_token: secret, 'User-Agent': 'Financeiro-12-Semanas', 'Content-Type': 'application/json'},
    method: payment ? 'POST' : 'GET', body: payment ? JSON.stringify({payment}) : undefined,
    cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(6000),
  });
}

function money(value: unknown) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? Math.round(value * 100) : NaN;
}

export async function GET(request: Request) {
  try {
    const secret = await authorizedKey(request);
    if (typeof secret !== 'string') return secret;
    const offset = Number(new URL(request.url).searchParams.get('offset') ?? 0);
    if (!Number.isSafeInteger(offset) || offset < 0) return json({error: 'Página inválida.'}, 400);
    const response = await asaas('lean/payments?anticipable=true&anticipated=false&limit=' + pageSize + '&offset=' + offset, secret);
    if (!response.ok) return json({error: 'O Asaas não retornou a lista de recebíveis disponíveis.'}, 502);
    const page = await response.json();
    if (!Array.isArray(page.data)) return json({error: 'A lista retornada pelo Asaas tem um formato inesperado.'}, 502);
    const items = page.data.map(item => {
      const gross = money(item?.value);
      if (typeof item?.id !== 'string' || !paymentId.test(item.id) || !Number.isSafeInteger(gross)) return null;
      return {
        id: item.id, gross,
        name: typeof item.description === 'string' && item.description.trim() ? item.description : 'Cobrança ' + item.id,
        due: typeof item.dueDate === 'string' ? item.dueDate : '',
      };
    });
    if (items.includes(null)) return json({error: 'O Asaas retornou um recebível incompleto. Tente atualizar a lista.'}, 502);
    return json({items, next: page.hasMore === true ? offset + pageSize : null});
  } catch {
    return json({error: 'Não foi possível consultar o Asaas agora.'}, 502);
  }
}

export async function POST(request: Request) {
  try {
    const secret = await authorizedKey(request);
    if (typeof secret !== 'string') return secret;
    const body = await request.json().catch(() => null);
    const ids: unknown = body?.ids;
    if (!Array.isArray(ids) || ids.length < 1 || ids.length > quoteLimit ||
        ids.some(id => typeof id !== 'string' || !paymentId.test(id)) || new Set(ids).size !== ids.length)
      return json({error: 'Selecione de 1 a 25 recebíveis para simular.'}, 400);

    const results = await Promise.all(ids.map(async (id: string) => {
      try {
        const response = await asaas('anticipations/simulate', secret, id);
        if (!response.ok) return {id, unavailable: true};
        const quote = await response.json();
        const gross = money(quote.totalValue);
        const net = money(quote.netValue);
        return Number.isSafeInteger(gross) && Number.isSafeInteger(net) && gross > 0 && net <= gross
          ? {id, gross, net, documentation: quote.isDocumentationRequired === true}
          : {id, unavailable: true};
      } catch {
        return {id, unavailable: true};
      }
    }));
    return json({results, quotedAt: new Date().toISOString()});
  } catch {
    return json({error: 'Não foi possível simular a antecipação agora.'}, 502);
  }
}
