import { getVietnamCatalog } from '@/lib/server/vietnam-data';
import { vietnamDataConfig } from '@project/config/vietnam-data';
export const dynamic = 'force-dynamic';
export async function GET(request: Request) {
  const p = new URL(request.url).searchParams;
  const query = p.get('query') || '',
    offset = Number(p.get('offset') ?? 0),
    limit = Number(p.get('limit') ?? 20),
    exchange = p.get('exchange') || undefined;
  if (
    query.length > 100 ||
    !Number.isInteger(offset) ||
    offset < 0 ||
    offset > vietnamDataConfig.catalog.maxRows ||
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > vietnamDataConfig.catalog.maxResults ||
    (exchange && !['HOSE', 'HNX', 'UPCOM'].includes(exchange))
  )
    return Response.json({ error: 'Tham số tìm kiếm không hợp lệ.' }, { status: 400 });
  return Response.json(await getVietnamCatalog(query, offset, limit, exchange), {
    headers: { 'Cache-Control': 'no-store' },
  });
}
