# Danh mục cổ phiếu và dữ liệu giao dịch Việt Nam đã tích hợp

Cập nhật **27/11/2026**. Đây là trạng thái triển khai, bổ sung cho [khảo sát website](REFERENCE_WEBSITE_DATA_ARCHITECTURE.md). Nguồn website là **thử nghiệm opt-in**, chưa xác nhận quota/SLA/quyền thương mại. Không có API key hoặc WebSocket chính thức mới được tích hợp.

## Cách sử dụng

1. Bấm **Tìm mã tài sản** hoặc phím `/`, nhập mã/tên. Phần tài sản đã hỗ trợ vẫn mở chart như trước. Phần **Tra cứu cổ phiếu Việt Nam** tìm trong danh mục API, hỗ trợ tên không dấu.
2. Chọn kết quả để xem tên, sàn, ngày niêm yết, giá và volume. Chỉ mã đã cấu hình chart mới có nút mở chart. Catalog rộng hơn capability chart/watchlist/portfolio; chưa tự thêm mọi mã vào các tính năng đó.
3. Ở **Thị trường**, chọn stock Việt Nam để xem thẻ **Giao dịch gần nhất**: giá khớp, so sánh tham chiếu, volume, mở cửa và cao/thấp của cùng bản tin. VNINDEX là index nên không dùng thẻ stock này.
4. Thẻ **Phiên gần nhất đã đóng** và bảng10 phiên cũ vẫn riêng. Volume một nến, volume phiên đóng và volume lũy kế bản tin không được trộn nhau.

Nguồn/API chỉ ghi ở Docs và Markdown. UI giữ đơn vị, thời điểm, nhãn cũ/có thể trễ/thiếu; không có mock fallback.

## Cấu hình

Trong `apps/web/.env.local` (không commit), sau đó khởi động lại Next.js:

```dotenv
DNSE_EXPERIMENTAL_ENABLED=true
VN_TRADING_EXPERIMENTAL_ENABLED=true
VN_TRADING_SOURCE=dnse
```

Local hiện đã bật theo yêu cầu. `.env.example` mặc định tắt feed thử nghiệm. `VN_TRADING_SOURCE` nhận `dnse` hoặc `cafef`, mặc định `dnse`; không tự đổi nguồn khi lỗi. CafeF có bản tin hợp lệ nhưng trả503 trong lần kiểm tra lại nên không là mặc định. `CAFEF_EXPERIMENTAL_ENABLED` cũ chỉ điều khiển định giá VNINDEX, độc lập với volume.

## API danh mục

```http
GET /api/instruments?query=fpt&exchange=HOSE&offset=0&limit=20
```

Query mã/tên tối đa100 ký tự; exchange tùy chọn HOSE/HNX/UPCOM; offset0–5000; limit1–100. Query rỗng dùng để phân trang. Response `status/source/receivedAt/items/total/upstreamTotal/offset/limit/message`; total sau lọc khác upstreamTotal nhiều loại tài sản. Item có id/symbol/name/exchange/kind/currency/listed/listedDate/chartSupported. Listed chưa bảo đảm đang được phép giao dịch trong phiên.

Upstream:

```http
GET https://api.dnse.com.vn/market-api/tickers?_start=0&_end=100&include_delisted_stock=false
```

Adapter tải hết các trang100 hàng, giới hạn5000 hàng nguồn và1MB/trang. Kiểm tra vị trí, số hàng, tổng ổn định, ID stock không trùng. Trang lỗi/thiếu trả unavailable, không nhận phần tải dở là danh mục đầy đủ. Chỉ nhận typeSTOCK+isListedtrue và sàn hợp lệ; groupTypeSTOCK vẫn có thể chứa chứng quyền nên không dùng làm điều kiện duy nhất. ETF/FU/index/delisted không vào tập stock mới.

Cache/coalesce metadata theo process24h, cooldown lỗi60s; không có kho DB bền vững. Adapter đã tải đủ danh mục nguồn báo2142 mã nhiều loại trong lần kiểm tra; số stock sau lọc trả runtime, không hardcode thành tổng chính thức của sở. Search nội bộ debounce300ms, không quét upstream mỗi phím gõ.

## API bản tin stock

```http
GET /api/market/trading?instrumentId=HOSE:FPT
```

Chỉ nhận ID sàn/mã chuẩn của stock đã cấu hình hoặc tồn tại trong catalog đã xác minh. Không nhận URL nguồn/GraphQL từ người dùng. Mã ngoài chart catalog có thể tra bản tin, chưa có capability chart/NAV/watchlist tự động.

DNSE mặc định:

```http
POST https://api.dnse.com.vn/price-api/query
Content-Type: application/json

{
  "query": "{ GetKrxStockInfoBySymbols(symbols: [\"FPT\"], board: 2) { si { symbol referencePrice matchPrice totalVolumeTraded tradingTime openPrice highestPrice lowestPrice } } }",
  "variables": {}
}
```

Đây là query đọc, không đặt lệnh. `tradingTime` là scalar ISO UTC ở API GraphQL này, không phải subfields seconds/nanos như proto stream. GraphQL errors, row khác symbol/nhiều row hoặc schema sai đều bị từ chối.

| Trường nguồn | Contract | Chuẩn hóa |
| --- | --- | --- |
| matchPrice/referencePrice | price/referencePrice | NghìnVND×1000, Decimalstring |
| openPrice/highestPrice/lowestPrice | open/high/low | NghìnVND×1000; range lỗi để null |
| totalVolumeTraded của website board2 | volume | ×10 sang CP; không áp cho chartv/API khác |
| tradingTime | asOf | Giữ thời gian nguồn |
| Lúc nhận response xong | receivedAt | ISO UTC riêng |

Đối chiếu DNSE/CafeF: FPT raw1208190 tương ứng12081900CP; SSI1216420→12164200CP; PVS508900→5089000CP trong cửa sổ đo. Hệ số10 chỉ dành endpoint/board đã kiểm chứng. `volumePeriod=reported-session`, `volumeScope=source-reported`, `volumeUnit=share`; chưa xác nhận tổng mọi board/lô lẻ/thỏa thuận. `grossTradeAmount` đọc được nhưng chưa đưa vào contract vì cần xác nhận đơn vị/phạm vi. Không tính GTGD bằng giá cuối×volume.

Trong ATO/ATC, changedRatio có thể đi với giá dự khớp khác matchPrice. Adapter tính so sánh từ matchPrice/referencePrice cùng row, không ghép tỷ lệ của giá dự khớp vào giá đã khớp.

CafeF tùy chọn dùng `GET https://cafef.vn/du-lieu/Ajax/PageNew/RealtimePricesHeader.ashx?symbols=FPT`: giá×1000; Volume giữ CP, không nhân10. LastTradeDate dạng MicrosoftDate: năm0001/tương lai/không hợp lệ thành asOfnull và observationTimeunknown. UI không gán volume đó cho hôm nay. Nguồn này có thể503; không tự fallback sang DNSE.

## Cache và giới hạn

- Snapshot cache/coalesce30s theo provider+ID, browserpoll30s khi tab hiển thị. Chỉ mã đang xem hoặc một mã mở rộng trong search. Chưa có policy lịch nghỉ/đóng cửa tự động, không gọi quote toàn catalog.
- Snapshot tối đa100KB; HTTPtimeout10s. Helper boundedJSON chung đọc stream giới hạn bytes trước parse. POST chỉ là query cố định do server dựng từ mã đã xác minh.
- 429/418 theo Retry-After/cooldown; lỗi snapshot cooldown60s. Giữ bản tin cũ tối đa5phút từ receivedAt gốc, statusstale, sau đó unavailable. Không gia hạn timestamp khi trả cache; timestamp nguồn cũ hơn5phút cũng stale.
- Volume thiếu/âm/lẻ/unsafeinteger để null; zero thật giữ0. Giá không hữu hạn/không dương để null. Timestamp thiếu giữ null, không lấy lúc fetch thay asOf. Volume×10 phải còn safeinteger trước khi chuyển chuỗi.
- Không gắn LIVE từ timestamp gần, giá đổi hoặc poll30s. Chưa đo latency so với event sở.
- StockTradingResponse độc lập Quote: không tự đưa volume mới vào RVOL, score, NAV/ledger. Volume chart và10 phiên vẫn từ OHLCV cũ.

## File và kiểm tra

Config: `config/vietnam-data.ts`. Contracts: VietnamStock/VietnamCatalogResponse/StockTradingResponse trong `contracts/domain.ts`. Normalize/search: `lib/domain/vietnam-data.ts`. Adapter/cache: `lib/server/vietnam-data.ts`. Routes: `app/api/instruments`, `app/api/market/trading`. UI: VietnamCatalogSearch/StockTradingSummary, nối AppShell/MarketScreen.

Chạy `npm test`, `npm run test:vn-data`, `npm run typecheck`, `npm run check`, `npm run build`. Testserver dùng điều kiện react-server, giữ marker server-only. Fixture chỉ ở tests, không runtime fallback. Bằng chứng adapter thật/HTTPsmoke ghi ở `artifacts/local/vn-data-integration-2026-11-27.json`; unit test không thay phép đo live/browser.

## Kết quả kiểm tra local production

HTTPsmoke lúc14:48 ngày27/11: catalog lọc1518stock từ2142mã nguồn, queryFPT trả5kết quả, querykhôngdấu “chung khoan” trênHOSE trả21kết quả. Snapshot FPT/SSI/PVS/ACV/VIC trảok; VNINDEXđúngunavailable trongAPIstock; IDchènký tự/limit101 trả400. Market/Docs/downloadguide trả200. Mẫu volume: FPT12431700CP, SSI16797600CP, PVS5396300CP, ACV348200CP; đây là giá trị tại lần đo, không hardcode vào app.

70domain tests và1serverboundarytestPASS; typecheck/check/buildPASS. Browserhostkhôngkhảdụng nên chưa quan sát layout/keyboard thực tế trên cácviewport. Server3139 chỉ phục vụ smoke tạm, không thay devserver3000.
