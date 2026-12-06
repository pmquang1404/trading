# Hợp đồng dữ liệu runtime

## Catalog và bản tin stock — 27/11/2026

VietnamStock/VietnamCatalogResponse là metadata tra cứu, không tự cấp capabilitychart/portfolio. `/api/instruments` query/name/exchange/offset/limit, chỉ STOCK+isListed từ catalog DNSEwebsite phân trang đủ. Có total saufilter/upstreamTotal/receivedAt và statusdisabled/unavailable; không fallbackstatic để giả dữ liệu toàn thị trường. Listed không chứng minh tradable/session.

StockTradingResponse từ `/api/market/trading?instrumentId=...` độc lập Quote: price/ref/open/high/low DecimalVND; volumenullableCP, periodreported-session, scopesource-reported; asOfnullable/observationTimeknown|unknown/receivedAt riêng. Statusok/stale/unavailable/disabled không đồng nghĩa LIVE. VNINDEXkhôngstock. Không tự điền Quote.volume/RVOL/NAV bằng snapshot khác feed/time.

DNSEpriceAPIboard2: giá×1000, totalVolumeTraded×10CP, tradingTime scalarISO. CafeFoption: giá×1000, VolumeCP giữ nguyên, invalidMicrosoftDateyear0001→null. Không áp multiplierDNSEsnapshot cho chartv. Không ghép changedRatio của giá dự khớp với matchPrice. Null/safeinteger/timestamp/range/schema ở domain/vietnam-data. Providerexplicitconfig, không automaticfallback.

Guide [runtime](../../human/data/VN_DATA_RUNTIME.md); config/TTL/limits ở config/vietnam-data.ts. Contract cũ bên dưới giữ nguyên.

Nguồn máy đọc: [domain.ts](../../../contracts/domain.ts), [quote JSON Schema](../../../contracts/market-data.schema.json), [presets](../../../config/screener-presets.json). Đổi field phải cập nhật producer/consumer/schema/test.

## Quote và thời điểm

- Decimal string: price, referencePrice, volume, quoteVolume; thiếu là null. Giá spot phải dương, volume có thể 0.
- instrumentId gồm venue; currency khác nhau không quy đổi ngầm. base volume BTC/ETH không cộng với nhau; quoteVolume cùng USDT có thể tổng hợp.
- mode live nói adapter runtime thật; freshness LIVE/DELAYED/EOD/STALE/UNAVAILABLE mô tả giá, session OPEN/CLOSED/UNKNOWN mô tả phiên.
- UNAVAILABLE có price/changePct null; không nguồn thì feed `unconfigured:stocks-vn`, asOf null. Metadata VN không là giá VN.
- Binance ticker là rolling 24h: volumePeriod=24h, referencePrice=openPrice cửa sổ, asOf=closeTime thống kê; không gọi đó là timestamp giao dịch cuối.
- receivedAt là lúc nhận response, không thay event time để làm dữ liệu trông mới.
- rvol/technicalScore dùng nến ngày đóng; analysisAsOf riêng. Điểm không phải xác suất. Nếu lịch sử thiếu hoặc lỗi thì các trường đó null.

## Nến và chỉ báo

Candle có OHLC decimal, volume base/quote, open time Unix giây, closeTime milliseconds và closed=true. Normalize loại nến closeTime >= server time, reject duplicate/thứ tự sai/OHLC bất hợp lệ. Server time dùng offset từ nguồn.

RVOL = volume nến ngày cuối đã đóng / trung bình 20 nến đóng trước. Không chia volume rolling24h cho nền nến ngày. Cấu hình EMA20/50, lookback, phiên bản quy tắc tại `config/market-data.ts`. Warm-up chưa đủ trả insufficient. Thuật toán rule có reasons và asOf để tái lập.

TechnicalSignal dùng trường `emaFast`, `emaSlow`, `rsi` và object `periods` ghi chu kỳ thực từ config. Warm-up lấy max của các chu kỳ cần thiết. Khi đổi quy tắc, tăng indicatorVersion; không giữ tên trường chứa chu kỳ cũ.

## API

- `GET /api/market`: MarketSnapshot gồm quotes, signals, providers, generatedAt và coverage.
- `GET /api/market/sessions?instrumentId=...`: DailySessionsResponse, tối đa config.market-overview.recentSessions=10 phiên đóng hợp lệ, mới nhất trước. Gồm OHLC/volume decimal string, time Unix giây, changePct với close phiên trước thực (kể cả phiên thứ11 ngoài bảng), currency/source/asOf/receivedAt, omittedBars và volumeUnit. Index dùng source-aggregate chưa xác minh đơn vị/phạm vi; không label CP hoặc tự tính turnover. Không sinh thứbảy/chủnhật, không dùng open làm nền so sánh. Nguồn không có OHLC trả unavailable/rows[], không dựng nến từ observations giá.
- `GET /api/market/history?instrumentId=...`: PriceHistoryResponse gồm points[{time Unix giây,value decimal string}], currency/source/status/asOf/receivedAt, firstAvailableAt/lastAvailableAt, omittedBars, adjustment unknown. Đây là chuỗi giá ngày chỉ xem cho tổng quan, không phải Candle/OHLCV. DNSE dùng close nến đóng; crypto phân trang daily từ nguồn; dầu dùng observations EIA, được phép giá âm lịch sử, không đổi quy tắc giá quote/ledger.
- `GET /api/market/candles?instrumentId=...&interval=1d`: whitelist instrument và 1h/4h/1d; không cho URL upstream tùy ý. Unknown/invalid trả 400; mã VN chưa có feed trả unavailable với danh sách nến trống.
- Provider 429/418 đọc Retry-After, có cooldown; timeout/5xx giữ giá cũ có nhãn trong staleMaxAge hoặc null. Không retry loop hoặc đổi nguồn âm thầm.
- Overview lịch sử chỉ tải mã được chọn, cache server theo nguồn và coalesce; max rows/pages/ranges ở config/market-overview.ts. Trang lỗi ở giữa phải trả unavailable thay vì gắn nhãn toàn bộ cho phần đã tải. Binance cursor = last raw openTime milliseconds+1; EIA offset theo hàng gốc, null được bỏ qua nhưng vẫn tính offset. Thiếu lịch sử vàng/Dow cash không lấy iframe/giá lặp hoặc tạo dữ liệu thay thế.
- Source status phải nêu lỗi/không cấu hình. Không gộp provider error thành dữ liệu thật mới.
- Browser mất kết nối xóa signals/RVOL/score ngay; giá giữ nhãn STALE tối đa staleMaxAgeMs tính từ receivedAt ban đầu, sau đó null/UNAVAILABLE. Kiểm tra lại khi polling và khi tab hiện trở lại; không gia hạn timestamp.

## Danh mục local

Số dư đầu kỳ do người dùng nhập, không có fixture vị thế. Currency VND/USDT tách danh mục; price currency khác làm thành phần chưa định giá. Decimal.js precision hiện 48 cho phép tính. NAV chỉ có giá trị khi mọi vị thế cùng tiền báo cáo có quote; trả missing/stale để UI giải thích.

LocalStorage có schema version2; parse lỗi không ghi đè. Lưu local không có mã hóa, auth hoặc bảo đảm đa người dùng. Sổ giao dịch/fee/dòng tiền/corporate actions và quyền workspace là module backend riêng, chưa được thay bằng local holdings.

## Filter

Điều kiện AND; null không qua gte/lte. Stale/unavailable bị loại mặc định, trừ preset kiểm tra nguồn. Universe chỉ các mã được cấu hình, không tự gọi toàn thị trường.

Preset volume cổ phiếu 1 triệu CP không áp cho crypto. Bộ lọc có numeric value hữu hạn/đơn vị phù hợp; score/RVOL có timestamp phân tích. Thêm trường mới cần nguồn và ngữ nghĩa null, không chỉ thêm control UI.

## Kiểm chứng

Zod normalize upstream; AJV kiểm tra quote against schema trong test; test dùng response Binance đã thu thật và ca biên ở tests. Runtime không import tests/fixtures hoặc archive. Lệnh verify:api gọi mạng thật; unit test mặc định offline.


## Mở rộng đa nguồn v0.3

Instrument có provider/apiHistory/widget/kind/priceUnit/description riêng. `config/markets.ts` cấu hình tab và popular links. Không suy từ providerSymbol sang khả năng lấy OHLC của Binance; route nến chỉ mở khi apiHistory=true.

Quote bổ sung `changePeriod`: 24h / previous-observation / null. Gold giữ USD, updatedAt nguồn và DELAYED; không có change/volume/OHLC thì null. EIA giữ USD/thùng, ngày quan sát00:00Z (UI hiển thị ngày), EOD, so với quan sát hợp lệ trước; volumeUnit=none. Chỉ số currency=POINT, không phải VND/USD; không nhập chỉ số làm vị thế cổ phiếu.

Mỗi provider có cache/coalescing và failure riêng. Gold TTL30s; EIA TTL6h, retention6h+5min từ receivedAt để cache ngày không bị hết hạn như ticker. Không kéo dài asOf/receivedAt khi trả cache. Client cũng dùng retention theo feed; mất kết nối luôn xóa analytics. Ảnh hưởng một nguồn không làm mất toàn bộ quote của nguồn khác.

Cập nhật24/11: EIA không có EIA_API_KEY dùng download XLS công khai chính thức cho quote ngày và lịch sử ở cả dev/production; không còn phụ thuộc DEMO_KEY trong các route này. Có key riêng thì giữ REST API. XLS parser bounded2MB/20000rows, đúng Sourcekey/units/date1900/order/future; quote và history dùng chung cache6h, giữ receivedAt ban đầu. Khi scale cần shared cache/quota và kiểm chứng điều kiện sử dụng.

TradingView OANDA:XAUUSD, TVC:USOIL/UKOIL có feed riêng. Dầu CFD chỉ để tham khảo chart, không phải giá spot EIA. DJ:DJI và HOSE:VNINDEX/SSI đã thử widget ngày22/11/2026 và nhận thông báo chỉ có trên TradingView. Chart Dow ánh xạ FX:US30 (nguồn FXCM), ghi rõ CFD khác cash index; quote DJ:DJI vẫn null. VN-Index/SSI mở trực tiếp và có nút thử nhúng lại. `widget=false` là giới hạn embed quan sát được, undefined là chưa phân loại; không suy từ apiHistory/provider sang khả năng xem chart.

## Watchlist và chart cá nhân

Watchlist có contract Zod tại lib/domain/watchlists.ts, config/watchlists.ts là nguồn limits/keys. Version3 chứa activeId, lists[{id,name,instrumentIds}] và trash nullable{list,index}. Nhóm mặc định luôn tồn tại; membership/order riêng; group ID và mã không trùng trong phạm vi tương ứng. Migration chỉ xảy ra khi key mới chưa tồn tại; array key v2 được dedupe/mapping và giữ nguyên bản gốc. Dữ liệu key mới lỗi không được thay bằng v2 hoặc empty fallback rồi ghi đè.

WatchlistProvider ở workspace giữ state chung, mutation đọc lại document mới nhất từ localStorage. Storage event cập nhật tab khác. Đây không phải giao dịch atomic hoặc đồng bộ backend đa thiết bị. Xóa nhóm giữ một tombstone gần nhất để khôi phục; không có trash nhiều phiên bản.

CostBasis là projection local từ holdings v2: chỉ cùng instrumentId/currency, averageCost=sum(remainingCost)/sum(quantity) bằng Decimal48. Khác currency trả currency-mismatch; không có vị thế là empty. Zero cost hợp lệ. Không đọc từ quote/iframe để suy ra vốn. Dùng Number có guard overflow/underflow chỉ khi vẽ; thẻ số liệu giữ decimal gốc. Đường ngang không là lịch sử giao dịch.

Chart preferences schema tại lib/domain/chart-preferences.ts, version1. Store chứa kiểu nến/line và checkbox, không chứa vị thế. API request chart chỉ có instrumentId/interval. CostBasis không được đưa vào fetch, URL, telemetry hoặc script/props của TradingViewEmbed; chỉ truyền cho MarketChart local. Callback autoscale có thể bao giá vốn/giá API, không cập nhật vốn trong portfolio.

EMA overlay dùng khung nến đang xem; score/rvol của snapshot thị trường vẫn dùng1D như contract trước. Khi vị thế mất/đổi mã/currency không khớp thì bỏ cost line; source API lỗi vẫn hiển thị trạng thái thật.

## DNSE chart và lịch sử Việt Nam v0.7

Xem [kiến trúc tích hợp](CHART_DATA_INTEGRATION.md). Candle.quoteVolume nullable; CandleResponse nhận receivedAt và history{range,firstAvailableAt,lastAvailableAt,count,adjustment,omittedBars,omittedDates}. Nhóm VN hỗ trợ1m/1d theo apiIntervals;1d không cắt300,1m giữ gần đây. Cổ phiếu VND nhân1000, index POINT nhân1. Invalid historical OHLC bị loại có metadata, minute strict; structure/time invalid luôn fail. Không gọi tên nguồn công khai truy cập được là OpenAPI chính thức.


## Định giá VNINDEX CafeF thử nghiệm

`GET /api/market/valuation?instrumentId=HOSE:VNINDEX` trả IndexValuationResponse, config/valuation.ts là nguồn endpoint/flag/timing. Mã khác hoặc thiếu instrumentId trả400, không proxy upstream theo input. Runtime chuẩn hóa bằng Zod; source/URL/context cố định cho VNINDEX, không giả định endpoint hỗ trợ VN30 hoặc cổ phiếu.

- pe/pb: decimal string dương, đơn vị lần; null/không dương để null. marketCap: decimal string VND chỉ khi số nguyên nguồn dương và safeinteger; JSON number mất precision bị từ chối ở field này. Không giả làm ledger chính xác. Các số liệu không dùng tính NAV hoặc cập nhật Quote.
- asOf=null, observationTime=unknown, methodology=unknown. receivedAt là lúc fetch thành công, giữ nguyên qua cache/stale. referenceDate là ngày record mới nhất chuỗi PE khi Time/TimeStamp cùng ngày và không tương lai; thiếu/khác ngày trảnull. Không lấy mốc PE làm ngày chốt PB/cap.
- status ok/stale/unavailable/disabled; freshness DELAYED/STALE/UNAVAILABLE, không LIVE. disabled/unavailable có cả ba metric null. Success=false/sai schema không nhập cache. Không lấy ROA/ROE0 hoặc PastDataFinance thành chỉ số hiện tại. Không cung cấp chuỗi PB do nguồn chưa có.
- TTL30phút, coalesce, browserpoll5phút khi visible và khi quay lại tab; failurecooldown60giây hoặc Retry-After dài hơn. Stale tối đa6giờ từ receivedAt, kiểm tra cả khi đang cooldown và khi client hết hạn; hết hạn null/unavailable. Không giữ snapshot fixture để chạy offline.
- Flag CAFEF_EXPERIMENTAL_ENABLED phải là true mới gọi nguồn; .env.example false, local true theo yêu cầu tích hợp. Cache in-process; scale cần shared cache/quota và quyền sử dụng.

Test thực tế nguồn gốc tại tests/fixtures/cafef; test biên cố ý thay đổi null/schema/timestamp/precision; kiểm tra opt-in, cache/coalescing/Retry-After/retention/recovery tại tests/valuation.test.ts.


## Catalog chartOnly và trình bày nguồn

Instrument.chartOnly=true dành cho mã chỉ mở biểu đồ nhúng (AAPL/MSFT/NVDA, ba cặp Forex ban đầu). Không gán provider/apiHistory/apiIntervals hoặc tạo quote/analytics cho những mã này; market snapshot, universe tổng quan và form danh mục loại chúng. Không suy quote từ iframe. kind có thêm forex; USDJPY quote currency JPY, không mặc định USD. Watchlist vẫn kiểm tra ID từ catalog chung. Các field feed/source/asOf/receivedAt của contract không bị xóa khi UI ẩn tên nguồn; Docs/SystemDataDetails hiển thị diagnostics.

## Projection danh mục — 05/12/2026

portfolioOverview nhận Holding[], Quote[], cash/currency; nhóm cùng ID trong một currency thành row hiển thị, không sửa storage. Mọi tiền/lượng/giá vốn/P&L/percent/weights là Decimal string. valuePositions không nhận quoteUNAVAILABLE dù cònprice. Thiếu/currency mismatch giữ rowvalue/pnlnull, fullNAV/pnlnull và tất cảweightnull. knownHoldings/knownPnl/knownNav chỉ là phần có giá và phải ghi một phần, không dùng thay số đầy đủ.

Tỷ trọng = rowvalue/NAV×100, có tiền mặt trong NAV, chỉ khi complete và NAV>0; cashWeight riêng. PnLpercent theo vốn vị thế, không có mẫu vốn thìnull. Gộp hiển thị không hợp thức hóa mã/currency hoặc quyền giao dịch. Bổ sung số dư qua mergeOpeningBalance; replaceOpeningBalance chỉ thay đúngID+currency, giữ ID đầu của tập cũ. editedBalanceCost dùng tỉ lệ tổng vốn/lượng cũ khi average không đổi để không làm trôi vốn do số thập phân tuần hoàn. Không có realizedPnL, dailyPnL, phí/dòng tiền/FX hoặc NAV history mới.
