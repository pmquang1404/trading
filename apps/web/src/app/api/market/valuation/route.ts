import { valuationConfig as config } from '@project/config/valuation';
import { getIndexValuation } from '@/lib/server/valuation-service';
export const dynamic = 'force-dynamic';
export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get('instrumentId');
  if (id !== config.instrumentId)
    return Response.json({ error: 'Định giá hiện chỉ hỗ trợ VNINDEX.' }, { status: 400 });
  return Response.json(await getIndexValuation(), { headers: { 'Cache-Control': 'no-store' } });
}
