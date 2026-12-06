import { instrumentById } from '@project/config/instruments';
import { getPriceHistory } from '@/lib/server/price-history';
export const dynamic = 'force-dynamic';
export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get('instrumentId') || '';
  if (!instrumentById(id)) return Response.json({ error: 'Mã chưa được hỗ trợ.' }, { status: 400 });
  return Response.json(await getPriceHistory(id), { headers: { 'Cache-Control': 'no-store' } });
}
