import { getMarketSnapshot } from '@/lib/server/market-service';
export const dynamic = 'force-dynamic';
export async function GET() {
  return Response.json(await getMarketSnapshot(), { headers: { 'Cache-Control': 'no-store' } });
}
