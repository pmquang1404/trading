import { instrumentById } from '@project/config/instruments';
import type { DailySessionsResponse } from '@project/contracts/domain';
import { getCandleResponse } from '@/lib/server/market-service';
import { dailySessionRows } from '@/lib/domain/daily-sessions';
export const dynamic = 'force-dynamic';
export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get('instrumentId') || '';
  const instrument = instrumentById(id);
  if (!instrument) return Response.json({ error: 'Mã chưa được hỗ trợ.' }, { status: 400 });
  const base: DailySessionsResponse = {
    instrumentId: id,
    currency: instrument.currency,
    source: instrument.provider || 'unconfigured',
    status: 'unavailable',
    asOf: null,
    receivedAt: null,
    volumeUnit: instrument.kind === 'index' ? 'source-aggregate' : instrument.volumeUnit,
    rows: [],
    omittedBars: 0,
    message: null,
  };
  if (!instrument.apiHistory)
    return Response.json({
      ...base,
      message: 'Nguồn hiện tại chưa cung cấp dữ liệu mở/cao/thấp/đóng và khối lượng cho mã này.',
    });
  const payload = await getCandleResponse(id, '1d');
  try {
    const rows = dailySessionRows(payload);
    return Response.json(
      {
        ...base,
        source: payload.source,
        status: rows.length ? 'ok' : 'unavailable',
        asOf: payload.asOf,
        receivedAt: payload.receivedAt || null,
        rows,
        omittedBars: payload.history?.omittedBars || 0,
        message: rows.length ? null : 'Chưa tải được lịch sử phiên. Hãy thử lại sau.',
      },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch {
    return Response.json({ ...base, message: 'Dữ liệu phiên chưa hợp lệ. Hãy thử lại sau.' });
  }
}
