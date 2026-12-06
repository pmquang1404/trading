import { marketDataConfig as config } from '@project/config/market-data';
export class ProviderError extends Error {
  constructor(
    message: string,
    public kind: 'unavailable' | 'rate-limited' | 'invalid-data' = 'unavailable',
    public retryAt: string | null = null,
  ) {
    super(message);
  }
}
const blockedOrigins = new Map<string, number>();
async function requestResponse(
  url: URL,
  accept = 'application/json',
  jsonBody?: unknown,
): Promise<Response> {
  const now = Date.now(),
    blocked = blockedOrigins.get(url.origin) || 0;
  if (blocked > now)
    throw new ProviderError(
      'Nguồn tạm giới hạn yêu cầu.',
      'rate-limited',
      new Date(blocked).toISOString(),
    );
  let response: Response;
  try {
    response = await fetch(url, {
      cache: 'no-store',
      signal: AbortSignal.timeout(config.timeoutMs),
      headers: {
        Accept: accept,
        ...(jsonBody === undefined ? {} : { 'Content-Type': 'application/json' }),
      },
      ...(jsonBody === undefined ? {} : { method: 'POST', body: JSON.stringify(jsonBody) }),
    });
  } catch {
    throw new ProviderError('Chưa kết nối được nguồn dữ liệu. Kiểm tra mạng hoặc thử lại sau.');
  }
  if (response.status === 429 || response.status === 418) {
    const receivedAt = Date.now();
    const retry = response.headers.get('retry-after'),
      seconds = retry && /^\d+$/.test(retry) ? Number(retry) : null;
    const until =
      seconds !== null
        ? receivedAt + Math.max(1, seconds) * 1000
        : retry && Number.isFinite(Date.parse(retry))
          ? Math.max(receivedAt + 1000, Date.parse(retry))
          : receivedAt + 60_000;
    const blockedUntil = Math.max(blockedOrigins.get(url.origin) || 0, until);
    blockedOrigins.set(url.origin, blockedUntil);
    throw new ProviderError(
      'Nguồn đang giới hạn tần suất. Ứng dụng sẽ chờ trước khi gọi lại.',
      'rate-limited',
      new Date(blockedUntil).toISOString(),
    );
  }
  if (!response.ok)
    throw new ProviderError(
      response.status === 451
        ? 'Nguồn chưa khả dụng từ vị trí máy chủ hiện tại.'
        : `Nguồn dữ liệu trả lỗi HTTP ${response.status}.`,
    );
  return response;
}
export async function requestJSON(url: URL): Promise<unknown> {
  const response = await requestResponse(url);
  try {
    return await response.json();
  } catch {
    throw new ProviderError('Nguồn trả dữ liệu không hợp lệ.', 'invalid-data');
  }
}

/** Public JSON with a streamed byte limit before parsing. Same timeout/cooldown policy. */
export async function requestBoundedJSON(
  url: URL,
  maxBytes: number,
  jsonBody?: unknown,
): Promise<unknown> {
  const response = await requestResponse(url, 'application/json', jsonBody);
  const bytes = await readBoundedResponse(response, maxBytes);
  try {
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    throw new ProviderError('Nguồn trả dữ liệu không hợp lệ.', 'invalid-data');
  }
}

/** Bounded public files only; preserves the same HTTP timeout and Retry-After policy. */
export async function requestBytes(url: URL, maxBytes: number): Promise<Uint8Array> {
  const response = await requestResponse(
    url,
    'application/vnd.ms-excel, application/octet-stream;q=0.9, */*;q=0.8',
  );
  return readBoundedResponse(response, maxBytes);
}
async function readBoundedResponse(response: Response, maxBytes: number): Promise<Uint8Array> {
  const reader = response.body?.getReader();
  if (!reader) throw new ProviderError('Tệp dữ liệu trống.', 'invalid-data');
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    if (Number(response.headers.get('content-length')) > maxBytes) throw new Error('OVERSIZED');
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) throw new Error('OVERSIZED');
      chunks.push(value);
    }
  } catch {
    await reader.cancel().catch(() => {});
    throw new ProviderError(
      'Chưa nhận được tệp dữ liệu hợp lệ trong giới hạn cho phép.',
      'invalid-data',
    );
  } finally {
    reader.releaseLock();
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return bytes;
}
