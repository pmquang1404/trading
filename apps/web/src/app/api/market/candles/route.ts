import { getCandleResponse } from '@/lib/server/market-service';
import { instrumentById } from '@project/config/instruments';
import { marketDataConfig, type ChartInterval } from '@project/config/market-data';
export const dynamic = 'force-dynamic';
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams,
    id = params.get('instrumentId') || '',
    interval = params.get('interval') || '1d';
  const instrument = instrumentById(id);
  if (
    !instrument ||
    !(marketDataConfig.intervals as readonly string[]).includes(interval) ||
    (instrument.apiIntervals && !(instrument.apiIntervals as readonly string[]).includes(interval))
  )
    return Response.json({ error: 'Mã hoặc khung thời gian không được hỗ trợ.' }, { status: 400 });
  return Response.json(await getCandleResponse(id, interval as ChartInterval), {
    headers: { 'Cache-Control': 'no-store' },
  });
}
