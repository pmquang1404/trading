# Danh mục nguồn dữ liệu và kết nối

## Bổ sung runtime 27/11/2026: catalog và volume stock

Config `config/vietnam-data.ts`; service `lib/server/vietnam-data.ts`; normalize `lib/domain/vietnam-data.ts`; contracts VietnamStock/VietnamCatalogResponse/StockTradingResponse. Guide [runtime VN](../../human/data/VN_DATA_RUNTIME.md). Các mục khảo sát phía dưới giữ lịch sử; snapshot/catalog mới đã được tích hợp, không còn chỉ là đề xuất.

- `/api/instruments`: DNSE website `/market-api/tickers`, full pagination100rows, max5000/max1MBpage; onlytypeSTOCK/isListed/sànHOSE-HNX-UPCOM. Cache/coalesce24h, failure60s, flagDNSE_EXPERIMENTAL_ENABLED. Kiểm page/count/total ổn định và duplicate stockID; không trả partial hay fallbackstatic. Metadata lookup không tự cấp chart/watchlist/portfolio cho ID động.
- `/api/market/trading?instrumentId=...`: flagVN_TRADING_EXPERIMENTAL_ENABLED, providerexplicitVN_TRADING_SOURCE=dnse|cafef (defaultdnse), không auto fallback. DNSEPOST `/price-api/query` read-onlyGetKrxStockInfoBySymbols board2, whitelistfields/mã từknownstock hoặccatalog. Giá×1000VND, totalVolumeTraded×10CP (chỉ endpoint/board này), tradingTime scalarISO. IgnorechangedRatio khi có thể gắn giá dự khớp; so sánh matchPrice/referencePrice. Không đưa grossTradeAmount chưa xác minh đơn vị vàoUI.
- CafeFoption GETRealtimePricesHeader: giá×1000, VolumeCP giữ nguyên; LastTradeDateyear0001/tươnglai→asOfnull. Đọc được trước đó, probe lại503 nên không mặc định. Không lấy năm0001 làm hôm nay hoặc tự thay nguồn lỗi.
- Snapshot cache30s/provider+ID, browser30svisible, failure60s, oldreceipt<=5min statusstale rồiunavailable; source timestampolder5minstale. Max100KB, HTTP10s và429/418cooldown/Retry-After chung. 401/403/503 không mock/retryloop. Chưa có calendar/sessionpollpolicy.
- UI AppShell tra cứu rộng→chọn1stock→StockTradingSummary; MarketScreenknownstock cósummarygiá/OHL/volume/nhãnthời gian riêng. Chưa thêm dynamicID vàochart/NAV/watchlist. Quote/Candle/valuation cũ không đổi; volume bản tin không điền vàoQuote.volume/RVOL/NAV. Số lượng reported-session/source-reported, chưa khẳng định allboards/oddlot/thỏa thuận.
- Local bậtDNSEcatalog vàVN_TRADING với nguồnDNSE; envexamplefalse. Đã gọi thật snapshot FPT/SSI/PVS/ACV ba sàn. Test `npm run test:vn-data` cho opt-in/coalesce/paginationpartial/retention/recovery; domain tests timestamp/scale/null/unsafevolume và boundedJSON429. Proofignored `artifacts/local/vn-data-integration-2026-11-27.json` bổ sung HTTPsmoke; khôngruntimefixtures.

Quota/SLA/quyền thương mại website chưa xác nhận, không áp quota officialOpenAPI cho các endpoint này. Source/provider/time vẫn trong API; thông tin kỹ thuật chỉ hiển thị Docs/MD. Browser kiểm tra riêng, không suy từ build.

Nguồn chuẩn cho agents, cập nhật 24/11/2026. Hướng dẫn mở tài khoản/lấy key cho người đọc nằm riêng tại [DATA_CONNECTION_GUIDE](../../human/data/DATA_CONNECTION_GUIDE.md). File này mô tả **runtime thực tế**, tách với dịch vụ dự kiến; có key không đồng nghĩa adapter đã được tích hợp.

## 1. Luồng hiện tại

```mermaid
flowchart LR
  UI[Next.js React UI] --> API[Next API routes]
  API --> SVC[Service / cache / validation]
  SVC --> DNSE[DNSE chart thử nghiệm]
  SVC --> BN[Binance public]
  SVC --> GOLD[Gold API]
  SVC --> EIA[EIA daily]
  SVC --> CF[CafeF valuation opt-in]
  API --> CONTRACT[Quote / Candle / PriceHistory / DailySessions / Valuation]
  CONTRACT --> UI
  UI --> RENDER[KLineChart Pro VN / Lightweight overview]
  UI --> WIDGET[TradingView hosted widget, feed riêng]
```

Không lấy báo giá từ iframe TradingView. Pro iframe cùng origin là renderer nội bộ, khác widget hosted. Giá vốn/holdings/drawings giữ local, không có broker sync hoặc trading API trong runtime.

## 2. API nội bộ

| Route GET | Consumer | Contract / hành vi |
| --- | --- | --- |
| `/api/market` | MarketProvider, báo giá/watchlist/danh mục | MarketSnapshot: quote, signals, provider status, generatedAt |
| `/api/market/candles?instrumentId=...&interval=1d` | Chart kỹ thuật, indicators server | CandleResponse: closed OHLCV, source/asOf, history quality |
| `/api/market/history?instrumentId=...` | MarketOverviewChart | PriceHistoryResponse: chuỗi giá ngày dài, không ép EIA thành nến |
| `/api/market/sessions?instrumentId=...` | RecentSessions cuối trang market | DailySessionsResponse: tối đa10phiên đóng mới nhất trước, OHLCV/%vsclose trước |
| `/api/market/valuation?instrumentId=HOSE:VNINDEX` | IndexValuation ở tổng quan | IndexValuationResponse: PE/PB/vốn hóa VND, nguồn độc lập, không LIVE |
| `/api/documents?id=...` | Docs hub | Markdown whitelist ở config/documentation.ts; không đọc đường dẫn tùy ý |

instrumentId whitelist tại config/instruments.ts. Query không nhận URL upstream. Thiếu dữ liệu trả unavailable/null/rows[] theo contract, không dùng fixtures hoặc số0 để lấp. Bảng10phiên không thêm ngày nghỉ; crypto là ngày UTC, cổ phiếu/index hiển thị theo Asia/Ho_Chi_Minh.

## 3. Upstream đang gọi

### DNSE chart thử nghiệm — đang bật local theo yêu cầu

- Base `https://api.dnse.com.vn`.
- `GET /chart-api/v2/ohlcs/stock`: SSI, VCI, FPT, HPG, MWG, VCB, PVS, VNM, ACV.
- `GET /chart-api/v2/ohlcs/index`: VNINDEX.
- Query symbol/resolution/from/to; resolution1D/1, from/to Unix giây. JSON t/o/h/l/c/v là các mảng song song; nextTime hiện quan sát0.
- Không key/cookie; opt-in server `DNSE_EXPERIMENTAL_ENABLED`. Đây **không phải** LightSpeed/OpenAPI chính thức.
- Cổ phiếu raw nghìnVND×1000 bằng Decimal; index POINT×1; volume không scale. Turnover/reference không có thì null. Index volume là source-aggregate chưa xác minh phạm vi, không gọi CP.
- Daily from0: toàn bộ nguồn khả dụng, max20000rows. Minute lookback10ngày, chart tối đa300nến đóng. Daily cache5phút, quote/minute15giây; browserpoll20giây khi visible.
- Quote lấy close phút có thể còn forming, DELAYED/sessionUNKNOWN; chart/analytics chỉ closed. asOf nguồn khác receivedAt. Bỏ riêng daily OHLC invalid có omittedBars/omittedDates; cấu trúc/order/time invalid vẫn fail.
- Chưa có P/E, P/B, EPS, BVPS, ROE, báo cáo tài chính, số dư hoặc giao dịch tài khoản trong adapter này. Không suy định giá từ OHLCV.
- Code: `lib/server/providers/dnse.ts`, `lib/domain/dnse.ts`, config/market-data.ts.dnse. Xem [chi tiết chart](CHART_DATA_INTEGRATION.md).

### Binance spot public — đang dùng

- Base `https://data-api.binance.vision`.
- `GET /api/v3/ticker/24hr?symbols=...`: lastPrice/openPrice, change%, base/quotevolume24h, closeTime.
- `GET /api/v3/klines?symbol=...&interval=...&limit=...`: OHLCV, open/close timestamps milliseconds; app time giây, closeTime milliseconds.
- `GET /api/v3/time`: source serverTime/offset để loại forming bars.
- Không key, không cần tài khoản sàn cho các endpoint này. Chỉ crypto configured, cặp USDT không mặc định USD.
- Nến chart ngắn dùng historyLimit120, cache5phút. Overview dài phân trang daily startTime0/endTime=serverTime/limit1000, cursor last raw openTime+1, maxpages20/maxrows20000; cache15phút. Không trả partial như complete nếu trang sau lỗi.
- Code: providers/binance.ts, providers/long-history.ts, server/price-history.ts. Tài liệu nguồn: https://developers.binance.com/docs/binance-spot-api-docs/rest-api/market-data-endpoints.

### Gold API — đang dùng giá hiện tại

- `GET https://api.gold-api.com/price/XAU`, không key trong tích hợp hiện tại.
- Vàng quốc tế XAU bằng USD/troyoz; không phải SJC. Giữ updatedAt nguồn, DELAYED/STALE theo contract, cache30giây.
- Không có history/volume/changePct/OHLC được cấp bởi adapter này. Không tự lấy dữ liệu OANDA widget bù vào.
- Code providers/global.ts; config.market-data.gold. Nguồn: https://gold-api.com/docs.

### EIA dầu spot ngày — đang dùng

- `GET https://api.eia.gov/v2/petroleum/pri/spt/data/`.
- Query api_key, frequency=daily, data[0]=value, facets[series][]=RWTC/RBRTE, sort period desc. Quote lấy12rows gộp2series; history phân trang length5000/offset cho từngseries.
- `EIA_API_KEY` là tùy chọn cho REST API. Nếu thiếu, quote/history dùng file XLS công khai chính thức RWTCd.xls/RBRTEd.xls của EIA, không dùng DEMO_KEY ở route runtime, kể cả production. Xem bổ sung nguồn published bên dưới.
- USD/barrel; asOf date-only00:00Z, EOD, %so với quan sát trước; không gắn realtime. Cache6giờ. Không OHLC/volume; historical observation có thể âm, không đổi positive-price rules của ledger/quote.
- Code providers/global.ts và providers/long-history.ts; config.market-data.eia, config.market-overview.ts. Nguồn: https://www.eia.gov/opendata/documentation.php.

### CafeF VNINDEX valuation — đã tích hợp thử nghiệm opt-in

- `GET https://cafef.vn/du-lieu/Ajax/PageNew/FinanceData/GetDataChartPE.ashx`, website JSON, không API key/cookie trong lần kiểm chứng 24/11/2026. Context VNINDEX xác minh từ JavaScript trang https://cafef.vn/du-lieu.chn; response không có field symbol, nên không mở route cho mã khác.
- Opt-in server `CAFEF_EXPERIMENTAL_ENABLED=true`; `.env.example` mặc định false, local đã bật theo yêu cầu tích hợp. Không phải API được cam kết hỗ trợ hoặc quyền thương mại đã xác minh.
- `NowDataFinance.PE/PB` → decimal string theo đơn vị lần. `MaketCap` → marketCap VND, chỉ nhận positive safe integer; UI chia Decimal 1e9 hiển thị tỷ VND. Giá trị null/không dương giữ thiếu; sai schema/Success=false không tạo fallback. ROA/ROE0 chưa xác minh nên bỏ.
- `asOf=null`, observationTime/methodology unknown. `receivedAt` chỉ thời điểm nhận HTTP; `referenceDate` chỉ ngày record cuối chuỗi PE khi hai timestamp cùng ngày, không tương đương ngày chốt PB/cap. Time/TimeStamp lệch khoảng7h, không gán UTC tùy ý. Không xuất lịch sử PB.
- Cache30phút, coalesce, browserpoll5phút khi visible, reload khi quay lại tab. Lỗi cooldown60giây hoặc Retry-After dài hơn, giữ STALE tối đa6giờ từ receivedAt ban đầu rồi null/UNAVAILABLE; không gia hạn timestamp. Tắt flag không gọi upstream.
- Cấu hình `config/valuation.ts`; provider `providers/cafef.ts`; normalizer `domain/valuation.ts`; service `server/valuation-service.ts` và `valuation-cache.ts`. Cache in-process, cần shared cache/quota trước scale.
- Không dùng định giá này làm quote DNSE, tính NAV, tự suy dự báo hoặc truyền vị thế lên CafeF. Quota/SLA/tần suất cập nhật/quyền lưu-hiển thị-chia sẻ chưa được xác nhận. Trao đổi với mục Liên hệ dữ liệu CafeF trước tổ chức/thương mại.

### TradingView — widget/renderer, không là API xuất giá cho app

- Script hosted: `https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js`.
- Browser tải script để hiển thị chart có feed TradingView riêng. Giữ attribution, không đọc iframe lấy dữ liệu/đưa giá vốn vào widget.
- Pro0.1.1/core9.8.12 dùng cho VN nhận dữ liệu app; Lightweight5.3 cho overview/API chart khác. Không bundle proprietary Advanced Charts.
- Gold/Oil/Dow mapping có thể khác công cụ gốc (CFD); Dow cash quote vẫn thiếu. Không dùng FX:US30 làm quote DJ cash.

## 4. Chưa tích hợp — cần quyền/credentials hoặc xác minh thêm

| Nguồn | Cách truy cập | Trạng thái trong dự án |
| --- | --- | --- |
| DNSE LightSpeed/OpenAPI | Tài khoảnDNSE ACTIVE, API Key/Secret, HTTP signature | Chưa có adapter; `/price/ohlc` chính thức khác endpointchart đang dùng |
| SSI FastConnect V3 | Tài khoảnSSI, dịch vụAPI, key/secret → Bearer token, scope data | Chưa có adapter; chưa xác minh endpointfundamentals cụ thể |
| VNDIRECT MCP | Tài khoảnVNDIRECT, OAuth trong AI client hỗ trợ | Chưa kết nối; không mặc định là REST backendfeed cho Next.js |
| Vnstock Analytics | Entitlement Bronze trở lên theo docs | Chưa cài/kết nối, không đi vòng quyền |

Thử khôngđăngnhập24/11: VNDRESTratios403, Simplizepage403, VNDMCP401. 403 không chứng minh nguyên nhân hoặc giấy phép. Source/claim chi tiết tại [nghiên cứu định giá](../../human/data/VNINDEX_VALUATION_RESEARCH.md).

Khảo sát CafeF mới: [chi tiết](../../human/data/CAFEF_VALUATION_RESEARCH.md), proof artifacts/local/cafef-valuation-research.json không runtimeimport. Cổ phiếu CafeF hiển thị ratios qua tính toánJS từ price/fundamentals, không parse nhầm pe/pb rỗng trong rawHTML hoặc ratio của bảng cùng ngành.

## 5. Ranh giới kết nối tương lai

Browser → Next server → credential/token store → authorized provider adapter → normalize → cache/stream → contract → UI. Không gọi broker từ client với APISecret. Dùng một broker marketdata trước, giữ nguồn định giá độc lập khi broker không cấp fundamentals. Các biến DNSE_API_KEY/SSI_API_KEY nếu đề xuất trong guide **chưa được runtime tiêu thụ**; thêm vào env chưa làm tích hợp hoạt động.

Lưu riêng providerSymbol/currency/priceScale, quote/calendar/day range, valuation metric/methodology (TTM/forward, index/stock), asOf/receivedAt/freshness. Cacheclock/quota/reconnect/429 phía server, không mở một upstreamWS cho mỗi browser. Cơ chế quyền chia sẻ cho nhóm/thương mại là task riêng, không suy từ key cá nhân.

Broker account data là dữ liệu riêng: cần authenticated app/backend, ownership và consent trước khi lưu/stream holdings hoặc lịch sử lệnh. VNDIRECT MCP hiện công bố chỉ đọc marketdata, không truy cập số dư/danh mục/lịch sử giao dịch tài khoản. Không thêm endpoints đặt/hủy lệnh trong task mở rộng marketdata.

Gate: test mapping/scale/null/forming/ordering, auth expiry/revoke, 401/403/429, stream reconnect; fixture có nguồn gốc, verify thật có quyền; không log key/signature/token. Update sourcecatalog/contracts/human guide và config khi đổi provider.


## Trình bày thông tin nguồn và catalog chart — cập nhật UI

Metadata nguồn vẫn giữ trong mọi API/contract nhưng tên nhà cung cấp/API/cache chỉ hiển thị tại /docs#system-data và các Markdown này. SystemDataDetails chứa provider health/polling và MarketFeedMonitor theo mã; đã chuyển ra khỏi Settings/Chart. IndexValuation giữ hệ số, trạng thái có thể trễ/stale và lần tải gần nhất, không tên CafeF trên market. Attribution cần thiết không bị che.

US AAPL/MSFT/NVDA và Forex EURUSD/GBPUSD/USDJPY mới có mapping widget, chartOnly=true; chưa thêm provider/API/NAV. Market snapshot giữ universe báo giá cũ. Mapping đã đối chiếu trang primary TradingView: [AAPL](https://www.tradingview.com/symbols/NASDAQ-AAPL/), [MSFT](https://www.tradingview.com/symbols/NASDAQ-MSFT/), [NVDA](https://www.tradingview.com/symbols/NASDAQ-NVDA/), [EURUSD](https://www.tradingview.com/symbols/OANDA-EURUSD/), [GBPUSD](https://www.tradingview.com/symbols/OANDA-GBPUSD/), [USDJPY](https://www.tradingview.com/symbols/OANDA-USDJPY/). Trang Forex có redirect sang symbol tổng hợp trong công cụ tra cứu; mapping OANDA trong widget chưa quan sát browser. widget undefined, không suy trang symbol thành quyền/khả năng embed.


## Sửa lịch sử vàng/dầu/Dow — 24/11/2026

Chẩn đoán runtime: Gold quote200, Gold history chưa hỗ trợ; dầu quote EOD còn cache nhưng history REST429 vì DEMO_KEY; Dowcash chưa có API. Không gộp thành lỗi kết nối chung.

- EIA public downloads: [WTI history](https://www.eia.gov/dnav/pet/hist/RWTCd.htm) → `/dnav/pet/hist_xls/RWTCd.xls`; [Brent history](https://www.eia.gov/dnav/pet/hist/RBRTEd.htm) → `/dnav/pet/hist_xls/RBRTEd.xls` trên www.eia.gov. Đã HTTP200, CFB XLS khoảng470/450KB. Đây là download chính thức, không cookie/token/quota API DEMO. Không né rate limit của cùng endpoint: route mới lấy tài nguyên published riêng, vẫn xử lý429/Retry-After nếu server file trả.
- config.market-data.eia giữ whitelist URLs/max2MB/cache6h. requestBytes dùng HTTP timeout/cooldown chung và giới hạn stream. Parser server-only SheetJS CE0.20.3 từ tarball chính thức, không dùng bản npm cũ. domain/eia-published kiểm CFBmagic, Data1, Sourcekey RWTC/RBRTE, Dollars per Barrel, date1900 integer/order/duplicate/future, boundedrows; không chạy formula/VBA. Null giá bỏ qua, zero/negative historical giữ đúng; không dựng OHLC/volume.
- Không key: providers/eia-published.ts cache/coalesce cả giá và history; global.fetchOil lấy2quan sát cuối làm QuoteEOD, giữ receivedAt của file; giá quote dương, so sánh null nếu nền không dương. price-history trả toàn bộ points và receivedAt gốc. Có EIA_API_KEY: vẫn REST API như trước. Live WTIfull9547mốc từ1986, Brent9132mốc từ1987; cuối17/11/2026, không suy thành realtime24/11.
- Gold [FAQ](https://gold-api.com/faqs): current /price không key; /history và /ohlc cần key freeaccount, dùng chung quota10req/h theo docs tại ngày kiểm tra. App chưa có key/adapter goldhistory, không báo gói này bắt buộc trả phí. Trang market thay ô trống bằng ReferenceOverviewChart mapping OANDA:XAUUSD; app quote vẫn GoldAPI, khác nguồn chart, có notice.
- Dowcash vẫn null/unconfigured. ReferenceOverviewChart dùng FX:US30 CFD có notice rõ, không chuyển thành quote DJ:DJI hoặc dùng tính NAV. Header/row nói xem US30 thay vì hiểu ô trống là hệ thống lỗi.
- ReferenceOverviewChart dùng hosted Symbol Overview, không Pro/Advanced toolbar, dateRanges chỉ1range đang chọn (mặc định12m|1D, có3m/5y/all), không đọc iframe hoặc sinh min/max từ widget. Link mởtab và attribution giữ. Config ở market-overview.ts.referenceCharts/referenceWidget. Căn cứ [demo chính thức](https://www.tradingview.com/widget-docs/widgets/charts/symbol-overview/demos/indices-overview/).

Live API oil history khôi phục, Gold price hoạt động; browser widget chưa quan sát nếu CUAunavailable. HTTP/configuration không chứng minh widget đã nhận giá.


## Kiểm tra bỏ sót widget Việt Nam — 24/11/2026

Đã phát hiện6mã metadata HPG/MWG/VCB/PVS/VNM/ACV chưa có providermapping nên default widget; 4mã cũ cũng còn nút Biểu đồ cho phép chọn hostedview. DNSE daily các6mã mới HTTP200, sau đó verify cả1m/1d bằng adapterthật trước khi kết luận.

config/market-data.dnse.instruments và instruments.ts hiện nối10ID (9stock+VNINDEX), stockendpoint áp cảHOSE/HNX/UPCOM, currencyVND/scale1000; indexPOINT/scale1. Market universe/watchlists/Pro symbolpicker dùng cùng danh sách. Chỉ10mã trong catalog, không nhận định có nguồn toàn thị trường. Quote/closedhistory/quality/cooldown giữ quy tắc cũ.

chart-routing.chartDataMode bắt mọi market=stocks-vn vàoapi nếu có adapter, hoặcunavailable nếu thiếu; không fallbackwidget dù requested=tradingview. ChartScreen bỏ nút hostedview cho VN và ép viewAPI ngay từ render để không lóe iframe mã cũ khi điều hướng. Mapping tradingViewSymbol vẫn giữ cho link/metadata, không phải nguồn runtime VN. Tài liệu hoặc chữghi công Lightweight/TradingView không đồng nghĩa gọi TradingViewdata.


## Kiểm tra trong phiên 26/11/2026
Đã lấy3mẫu trực tiếp endpointDNSE1m cho VNINDEX/SSI/FPT lúc14:42:41,14:43:02,14:43:22 giờViệtNam và mẫu sauATC14:45:10. Mốc/giá vẫn giữ nguyên trong cửa sổ đo: VNINDEX1643.01điểm, nến14:29; SSI18950VND, nến14:28; FPT45050VND, nến14:28. Tất cả timestamp thuộc26/11 nên có dữ liệu trong ngày; chưa quan sát thay đổi giá/mốc nến qua các mẫu, không kết luận tickrealtime hoặc độ trễ lasttrade.
Theo [quy định HOSE trên trang SSI](https://www.ssi.com.vn/khach-hang-ca-nhan/quy-dinh-giao-dich-tai-hsx),14:30–14:45 là khớp lệnh định kỳ đóng cửa. Việc nến phút giữ mốc cuối continuous trongATC không tự chứng minh feedhỏng; cũng không chứng minh feedđã cập nhật giá đóng cửa sau14:45. Cần đo thêm ở phiên liên tục/đối chiếu nguồn giao dịch cùngthờiđiểm để xác nhận độtrễ.
Không đổi freshnessDELAYED/sessionUNKNOWN hoặc gán asOf=receivedAt. App vẫnpoll20s/cachequote15s, không phải streaming. Đồ thị1D chỉnếnđóng nên chưa vẽ formingday là chínhsách hiện tại. Cổnglocal3000 khônglistening lúcđo; kết quả này là kiểmtranguồn trực tiếp, khôngphải browser/end-to-endapp. Proofignored: artifacts/local/vn-intraday-2026-11-26.json.

## Khảo sát danh mục mã và cadence — 27/11/2026

Chi tiết endpoint, quyền, quota, bằng chứng và đề xuất: [Danh mục mã và cập nhật](../../human/data/VN_SYMBOLS_AND_UPDATE_CADENCE.md). Chỉ nghiên cứu, chưa thêm adapter/search hoặc đổi polling runtime.

- CafeF `/Search/company.json` trên cafefnew.mediacdn.vn: 200 không key, 3.133 hồ sơ gồm OTC/ETF và trạng thái chưa xác minh. CenterId 1/2/9/8 đối chiếu đường dẫn HOSE/HNX/UPCOM/OTC; không đồng nghĩa universe đang giao dịch. Response no-store; chưa tự xây persisted catalog/cache. Screener nhúng 1.554 hàng riêng, không coi đó là số chính thức toàn sàn. Website snapshot `RealtimePricesHeader.ashx?symbols=FPT;SSI` gọi được không key; quota/quyền/SLA chưa xác nhận. Không thay quote DNSE trước khi có mapping đơn vị, timestamp, board và review chất lượng.
- FireAnt restv2 `/symbols/search` và `/symbols/FPT`: 401 không Authorization. Không dùng token nhúng/session làm entitlement. MetaKit có dữ liệu liên tục theo tài liệu nhưng là sản phẩm trả hội viên cho AmiBroker, không xác nhận quyền API của web app này.
- Simplize api2 `/api/search/company/suggestions`: 200, 15 gợi ý mặc định, chưa get-all. Header limit 2000 không đủ xác định đơn vị/cửa sổ quota. `/api/company/se/market/tickers?tickers=FPT,SSI` trả 403 Cloudflare, dừng; không vượt chặn. Điều khoản cần xác nhận quyền tích hợp ngoài.
- DNSE official `/market/instruments`: 401 thiếu X-API-Key. Official quota theo key/endpoint: instruments 1000/h & 10000/day; OHLC 50000/h & 100000/day; latest trades/quotes 10000/h & 100000/day; index 1000/h & 10000/day. Không áp các mức này cho chart thử nghiệm. Official market WebSocket công bố tick theo sự kiện, index5s; chưa tích hợp/đo stream bằng key.
- DNSE chart thử nghiệm lấy mẫu 10:12:09–10:14:50 VN: nến mới nhất tiến 10:11→10:13; VNINDEX1660.86→1661.44, FPT45000→45050VND, SSI19200VND giữ giá nhưng volume nến thay đổi. Chứng minh cập nhật trong phiên, chưa tick realtime/SLA. Tuổi đầu nến70–110s không phải last-trade latency. Giữ freshness/poll hiện tại.
- Đề xuất chưa triển khai: collector có ngân sách/shared cache theo quyền; poll giá20–30s cho mã đang xem, phút30–60s, danh mục1lần/ngày chỉ khi được phép lưu/cache; giảm theo phiên/visibility, 429 Retry-After/reset/backoff, 401/403 dừng. 2000mã×180poll/h=360000req/h nếu một request/mã, không quét bằng feed thử nghiệm.

Proofignored: `artifacts/local/vn-sources-research-2026-11-27.json` và `vn-source-cadence-2026-11-27.json`. Không runtimeimport. Browser/end-to-end và quyền thương mại chưa nghiệm thu.

CafeF snapshot hai request bắt đầu10:15:58/10:16:28: FPT Price45 giữ nguyên, Volume5125400→5133400; SSI Price19.2 giữ nguyên, Volume3116700→3117900; LastTradeDate tiến. Có cập nhật snapshot, không đo được độ trễ tick/sàn. Proof dùng requestedAt cho lúc bắt đầu HTTP, không gọi đó là receivedAt.

## Phân tích client dataflow các web tham khảo — 27/11/2026

[Báo cáo human](../../human/data/REFERENCE_WEBSITE_DATA_ARCHITECTURE.md), [ranh giới triển khai cho agents](REFERENCE_DATA_FLOW.md), [API registry nghiên cứu](../research/reference-websites-api-map.json). Chưa đổi runtime/provider/search.

Phát hiện bổ sung quan trọng: đọc bundle EntradeX xác định GET `https://api.dnse.com.vn/market-api/tickers` với `_start/_end`, `symbol`, `include_delisted_stock`, và POST `/tickers/_suggest_all` body{text}. Hai trang0–5/5–10 và filterFPT, suggestFPT đều200 không key. total2142 gồm FU/STOCK/chứng quyền..., chưa tải hết. FilterFPT cótypeSTOCK/floorHOSE/isListedtrue. Không dùng groupTypeSTOCK thay typeSTOCK. Đây là websiteAPI experimental, khác officialOpenAPIinstruments401; quota/SLA/quyền chưa xác minh.

Code client: FireAntSignalR/MessagePack + GetBars/SubscribeQuotes, batchcallback33ms/refcount và hủygrace5s; SimplizeWSSTOCK_RETIME_LIST/refcount/queue; CafeFHTMLkhởi tạoSignalRDirect + snapshotreconcile30s/rAFrender, không coi GraphQLsubscriptioncommented là luồngactive; DNSEchartgetBars táchsubscribeBars, socketworker/topicpool, URLpublic/privatetách nhau. Không kết nối hub hoặc nghiệm thu ticklatency từ code tĩnh. SH403 nên không có APImới xác minh. Không suy cơ sở dữ liệu/backend/entitlement từ bundler/comment.

Proofignored `artifacts/local/reference-websites-2026-11-27.json` chứa URLs/hash/characteroffsets và HTTPprobes, không token/rawbundles. URL/API của web khác không import vào runtime từ registrydocs.
