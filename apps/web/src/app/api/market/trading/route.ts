import { getStockTrading } from '@/lib/server/vietnam-data';
export const dynamic = 'force-dynamic';
export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get('instrumentId') || '';
  if (!/^(HOSE|HNX|UPCOM):[A-Z0-9]{1,12}$/.test(id))
    return Response.json({ error: 'Mã cổ phiếu không hợp lệ.' }, { status: 400 });
  return Response.json(await getStockTrading(id), { headers: { 'Cache-Control': 'no-store' } });
}
