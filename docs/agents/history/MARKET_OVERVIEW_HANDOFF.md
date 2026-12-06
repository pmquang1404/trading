# Bàn giao Market overview và tài liệu riêng — 24/11/2026

## Thay đổi

MarketScreen được viết lại cho luồng xem nhanh: quick cards/list chọn mã trên cùng route, VNINDEX mặc định, area history read-only/all, ranges và range stats, table5cột, tab favorites dùng context watchlist hiện có. Không đọc holdings, không Pro/InstrumentChart, không bảng kỹ thuật nhiều cột hoặc API banner. AppShell gỡ technical copy khỏi sidebar/home; docs navigation mới và settings link tới docs.

Source chính: config/market-overview.ts, domain/market-overview.ts, hooks/usePriceHistory.ts, components/market/MarketOverviewChart.tsx, features/market/MarketScreen.tsx; server/price-history.ts, providers/long-history.ts, api/market/history/route.ts và PriceHistoryResponse trong contracts/domain.ts. UI height từ tokens, generated layout/theme được sinh lại.

Docs hub: features/docs/DocumentationScreen.tsx, route /docs, config/documentation.ts và /api/documents. Downloads chỉ6file cấu hình sẵn; query đường dẫn tùy ý không được đọc. Human hướng dẫn MARKET_OVERVIEW.md; agent spec MARKET_OVERVIEW_SPEC.md, DataContracts/UIArchitecture/modulemap/root AGENTS đã cập nhật. Không có deployment, auth hay credential mới.

## Data

DNSE sử dụng daily candle service cũ (closed, omitted disclosure). Crypto phân trang1000rows/startTime0, cursor lastopen+1, source serverTime loạiforming; EIA phân trang5000rows/offset, rawrowcountpagination, giữ signed price/nullskip/series/units. Không sửa quote/ledger rules cho historical oil. Maxrows/pages, cache và failurecooldown config hóa; không cache partial thành full khi trang sau lỗi. Gold/Dow không giả lịch sử.

## Kiểm chứng

Check187source/docfiles + typecheck và42unit tests PASS;4tests mới cho long pagination, repeated/failed page, signed/null oil, range summary. Production build Next16.4.6 PASS, gồm các route /docs,/api/documents,/api/market/history. API history VNINDEX đo thực6341điểm, first2000-07-28,last2026-11-23, omitted29; BTC3386điểm, first2017-08-17,last2026-11-23; WTI10296điểm, first1986-01-02,last2026-11-17. Gold trả unavailable/0points đúng phạm vi nguồn. /market,/market?market=crypto,/docs và download market-guide HTTP200; query ../../.env HTTP404. API HTTP200 không chứng minh canvas hoặc browser responsive.

## Phạm vi giới hạn

Browser QA NOT RUN: lần thử CUA getBrowser cho /market trả “The browser access host is unavailable”; đã gửi completion_summary. Chưa quan sát canvas, responsive360/768/1440 và keyboard trong browser; không dùng browser-control khác để vượt giới hạn.

Chỉ full available source history, không cam kết lịch sử niêm yết/corporate actions hoặc tick realtime. EIA source demo local có quota/production cầnEIA_API_KEY như trước. Dữ liệu historical dầu có thể âm nên ở PriceHistoryResponse, không OHLC/giá ledger dương. Cache in-process chưa sharedmultiinstance.

## 10 phiên và khảo sát định giá — cập nhật sau phản hồi người dùng

HeaderPulse chuyển từ absolute% sang flex gap thật giữa left/right, SVG giữ tỷ lệ, height32/maxwidth640 token, giảm glow, ẩn mobile; không thay freshness. Table mã cuối trang đã thay bằng RecentSessions theo mã hiện tại; api/market/sessions dùng getCandleResponse1d và domain/daily-sessions.ts. Config.recentSessions=10, response DailySessionsResponse rõ đơn vị/thời gian/source, %dựa close thực trước, không lấp ngày nghỉ. Nến provisional loại khỏi bảng. Index volume là source-aggregate, chưa gọi CP.

P/E/P/B chưa fetch được không đăng nhập: VNDREST403, Simplize403, VNDMCP401. Official VNDIRECT MCP công bố miễn phí cần tài khoản/OAuth; Vnstock Analytics cần entitlement Bronze. Không tạo login/account/đi vòng403 hoặc dùng số bài báo. config/valuation.ts biểu đạt capability null; IndexValuation chỉ hiển thị trạng thái chưa kết nối, docs#valuation và research Markdown có nguồn/điều kiện rõ, thêm download whitelist.

PASS46tests, typecheck/build/check195files. API thật trả10rows choVNINDEX/SSI/VCI/FPT vàBTC; Gold unavailable0rows. HTTP200 /market,/docs, researchdownload; SSR header pulse đúng thứ tự left/pulse/right, table cũ đã bỏ. StockgiữVND đầy đủ, volumegiữnguồn. Không tuyên bố đã có feed định giá. Docnguồn: docs/human/data/VNINDEX_VALUATION_RESEARCH.md.

## Mặc định 1 năm và kiểm tra CafeF

User yêu cầu stocks mặc định1năm: config/chart.ts.initialRanges là nguồn chung (stocks-vn=1y/365days, crypto/global=all/null), overview khởi tạo theo instrument.market, Pro daily fit1year sau load/restore, Lightweight VN fallback tương tự. Chỉ đổi viewport, không cắt request/cache/fullhistory; 1m không đổi độ phủ. Pro dùng plotwidth thực trừ offset phải để fit, nút range có pressed/active. Query đổi mã resetdefault theo component key; thao tác người dùng vẫn chọn All/5y/3m được.

CafeF research HTTP200/Success=true không key/cookie tại /du-lieu/Ajax/PageNew/FinanceData/GetDataChartPE.ashx. Có NowDataFinance PE/PB/MaketCap và DataChart2510mốcPE; PE13.63/PB1.85 là snapshot nghiên cứu, không config/livefallback. NowDataFinance thiếu timestamp riêng; Time và TimeStamp trong history lệch~7h cần đốichiếu. Stockpages raw ratios rỗng rồi tính ởJS, không suy có cùng JSONAPI cho SSI/VCI/FPT. Chưa có CafeF runtimeadapter/defaultprovider. Research docs/human/data/CAFEF_VALUATION_RESEARCH.md; evidence artifacts/local/cafef-valuation-research.json ignored. Đã cập nhật catalog/DocsHub/sourcecapability links, không thay nullPEPB runtime.

PASS build/check198files/typecheck/46tests. HTTP SSR FPT,VNINDEX aria-pressed1năm=true/all=false; BTC all=true. ResearchdownloadHTTP200. Không suy SSR hoặc schema từ API thành browser QA canvas; lần này không đo trực quan trong browser.

## Tích hợp CafeF theo yêu cầu người dùng — 24/11/2026

Đã thay capability null bằng provider CafeF websiteJSON thử nghiệm opt-in cho VNINDEX. config/valuation.ts giữ endpoint/flag/cache/polling/retention; .env.example false, local CAFEF_EXPERIMENTAL_ENABLED=true theo yêu cầu tích hợp. Không có key/account mới. Provider cafef.ts gọi requestJSON chung, domain/valuation.ts dùng Zod; valuation-service.ts/valuation-cache.ts coalesce, TTL30phút, failure60giây hoặc Retry-After dài hơn, giữ STALE6giờ từ receivedAt rồi null ngay cả trong cooldown. Tắt flag không gọi nguồn.

API GET /api/market/valuation chỉ nhận instrumentId=HOSE:VNINDEX. IndexValuationResponse riêng: pe/pb decimal string lần, marketCap safeinteger decimalstring VND, UI chia Decimal 1e9 để hiển thị tỷVND. asOf=null/observationTime=unknown/methodology=unknown vì NowDataFinance không có timestamp hệ số. referenceDate chỉ khi hai timestamp record cuối chuỗi PE trùng calendar date, không gán làm PB/cap asOf. Không đưa ROA/ROE0, lịch sử PB, stockratios hoặc số fixture vào runtime. Schema/Success sai không nhập cache; nullable/nonpositive metrics để null, unsafe cap để null.

UI thẻ VNINDEX có 3số liệu, link nguồn thử nghiệm, nút refresh tôn trọng cache, trạng thái lỗi/đã lưu và details thời điểm. Poll5phút khi visible/quay lại tab, abort cleanup, hẹn hết hạn receipt để không giữ metric cũ vô hạn khi offline. Không thay giá DNSE, NAV hoặc chartfeed. Docs human/agents cập nhật riêng, download CafeFguide hiện có, rootAGENTS/modulemap cập nhật.

PASS52tests (thêm6test valuation thực/biên/cache/disabled/429expiry/recovery), typecheck, build; projectcheck206files trước cập nhật handoff. Live HTTP200 APIlocal đối chiếu trực tiếp upstream200: PE13.63/PB1.85/marketCap8176699330000000VND. Cache giữ nguyên receivedAt giữa hai request; mã FPT/URL/thiếuID trả400. /market,/docs và hai Markdowndownload HTTP200. Proof artifacts/local/cafef-integration-proof.json; fixture tests/fixtures/cafef là subset thu thật, không runtimefallback. Không coi các giá trị proof là giá cố định.

Browser QA NOT RUN: CUAgetBrowser trả “The browser access host is unavailable”, đã completion_summary; chưa quan sát layout/click/keyboard/mobile trong browser. HTTP/SSR không thay browser QA. Nguồn chưa có supportedAPIcontract/quota/SLA/quyền tổ chức-thương mại; timestamp/methodology vẫn unknown, không gắn LIVE. Cache in-process chưa shared. P/E/P/B từng cổ phiếu và lịch sử PB vẫn chưa tích hợp; DNSE/SSI authorized vẫn chưa triển khai.

## Tách thông tin kỹ thuật khỏi UI và phân nhóm chart — 24/11/2026

Theo yêu cầu người dùng: tên nhà cung cấp/API/cache/kiến trúc chuyển vào Docs/Markdown; main giữ freshness/time/units, missing/stale, gap disclosure và sự khác biệt CFD/cash/spot. Đã bỏ source banner/footer copy, providerID trong DataStatus, CafeF label/details trên IndexValuation, data tab/monitor trên Chart và giải thích nguồn trong Pro/MarketChart. Giữ attribution cần thiết Lightweight/TradingView, bảng10nến và công cụ phân tích. Giá vốn vẫn local. Settings giữ dữ liệu cá nhân và link docs; SystemDataDetails tại /docs#system-data chứa health/polling cũ và MarketFeedMonitor theo mã (không mất chức năng kiểm tra).

Chart grouping mới ở config/chart-groups.ts, thay chartConfig.groups. Nhóm VN/Mỹ/Forex/Coin/Hàng hóa và Yêu thích riêng; controls/search cố định, chỉ rows scope hiện tại cuộn. Search trong scope; WatchlistPicker chỉ khi Yêu thích. Symbol/list/group trên URL, group không tương thích được xác định lại theo symbol. Mobile modal height100dvh theo token, chọn nhóm giữ cửa sổ, chọn row đóng/returnfocus. Mọi row/star tiếp tục dùng WatchlistProvider chung; không migration/reset storage.

Catalog thêm NASDAQ AAPL/MSFT/NVDA và OANDA EURUSD/GBPUSD/USDJPY, chartOnly=true, provider/providerSymbol/API history chưa có. Widget undefined vì chưa quan sát embed trong browser, không đánh dấu supported/realtime từ trang symbol. Snapshot quote/mainscreen market/formportfolio loại chartOnly để giữ universe báo giá cũ; watchlist/search vẫn mở được chart. USDJPYcurrencyJPY; không lấy giá iframe cho NAV. Dow/Dầu CFD có nhãn công cụ riêng, không đổi identity cash/spot.

Cập nhật AGENTS, config/architecture, UI_ARCHITECTURE, DATA_CONTRACTS, DATA_SOURCES, design specs và hướng dẫn human riêng. Guide mới CHART_NAVIGATION.md tải qua whitelist chart-navigation. Guide hiện tại trỏ health/monitor sang Docs, không Settings/Chart. API/contract source metadata vẫn giữ.

PASS55tests gồm3test mới kiểm tra group disjoint/coverage/defaults, route/list/favorites/wronggroup và chartOnly capabilities. Typecheck/build PASS; check210files PASS. HTTP/SSR5scope chart, market/settings/portfolio/watchlist/screener/docs và guidedownload đều200; parser chỉ vùng nav.explorer-results xác nhận scope không lẫn rows nhóm khác. Source providerlabels không có trong HTML nội dung của màn hình đầu tư; Docs còn source và diagnostics. /api/market coverage20 (13available/7unavailable lúc kiểm chứng), không NASDAQ/OANDA chartOnly quotes. Proof artifacts/local/chart-navigation-proof.json, không runtime fallback.

Browser QA NOT RUN: CUAgetBrowser trả “The browser access host is unavailable”, completion_summary đã gửi. Chưa quan sát thao tác chọn tab/keyboard/modal/viewport hoặc widget Mỹ/FX thực; HTML/CSS/test không thay bằng chứng browser. Không dừng dev server người dùng, không deploy.

## Trang chủ theo nhu cầu quan sát của nhà đầu tư — 24/11/2026

Đã chuyển market sang4thẻ tham chiếu cố định (VNINDEX/BTC/vàng/WTI) + danh sách mã trái/chi tiết phải. Không nhân đôi4cổ phiếu đang theo dõi thành dãy quickcards phía trên. Tab thị trường VN/Coin/Global, danh sách có tìm mã, Yêu thích và ngôi sao áp watchlist chung; row có giá/biến động biết được, currency/unit và trạng thái thiếu/cũ. chartOnly favorite chỉ mở /charts, không giả có giá. Main hiện mã/tên/giá/thời điểm/CTA, chartread-only và thông tin phiên/định giá, không provider labels.

Desktop list sticky, maxheight viewport/token, rows scroll riêng. Tablet/mobile dùng native details Đang xem/Đổi mã đóng mặc định trước chart, clickrow đóng và trả focus summary. Quickcards mobile2x2 không cần cuộn ngang; context mobile1column/session2x2. Height/list/theme vẫn token, alias responsive. Config/market-overview.ts.initialRange=1y độc lập chartConfig.initialRanges: mọi nhóm market mặc định1năm, technical workspace không thay đổi. Vẫn fullhistory fetch/cache, range filter theo mốc cuối, chọn All xem fullsource; đổi mã reset1y.

Nâng fetch RecentSessions thành useDailySessions gọi một lần tại MarketScreen, chia sẻ data/loading/error/refresh cho SessionOverview và RecentSessions. Skip mã không apiHistory, abort đổi mã/unmount, chỉ refresh visible/returntab. SessionOverview nêu rõ ngày phiên đã đóng + close/change-vs-prev, open, low/high, volumeunit; không trộn close-session % với quote mới nhất hoặc volume24h. IndexValuation chuyển khỏi picker sang cạnh summary, vẫn trạng thái có thể trễ/receipt. Gold/oil không tạo OHLC/table giả. Tóm tắt min/max của chart được đặt tên “trong khoảng” và dùng chuỗi giá ngày như trước.

Module mới: components/market/MarketInstrumentList.tsx (kèm MarketInstrumentPicker), SessionOverview.tsx, hooks/useDailySessions.ts, domain/market-presentation.ts. Cập nhật config/theme/tokens, market-overview, MarketScreen, MarketOverviewChart, RecentSessions; sourceCSS application.css, generatedlayout từ tokens. Docs human MARKET_OVERVIEW và agent UI_ARCHITECTURE/MARKET_OVERVIEW_SPEC/modulemap cập nhật riêng.

PASS55tests hiện có; typecheck/build/check214files. Không viết test UI chỉ mirror markup cho sửa reversible. HTTP/SSR5trang (VNINDEX/FPT/BTC/WTI/gold)200, default1năm pressed=true/All=false, nativepicker markup, không providerlabels. VNINDEX API history trả6341points giữ nguyên; range365days có248points. Sessions API10rows, React SSR với dữ liệu thật đối chiếu ngày23/11/2026, close1697.14, volume594907520 aggregate và change+0.49%, bảng10rows. Proof artifacts/local/market-home-ui-proof.json; manual SSR script artifacts/local/verify-market-session-ui.ts không runtime import. Không đổi adapter/contract upstream.

Browser QA NOT RUN: getBrowser trả “The browser access host is unavailable”, đã gửi completion_summary. Chưa quan sát canvas/bounds/keyboard/search/details trên viewport thật; không suy SSR/CSS thành tương tác đã nghiệm thu. Dev server người dùng được giữ nguyên, không deploy. Lần chạy npx tsx CLI bị sandbox chặn IPCpipe; đã chạy script bằng node --import tsx với TSX_TSCONFIG_PATH thành công, không cần nâng quyền.

## Sửa thiếu dữ liệu vàng/dầu/Dow — 24/11/2026

Chẩn đoán trực tiếp: Goldquote200/DELAYED có giá nhưng APIhistory chưa nối; oilquote EOD cache còn giá nhưng longhistory REST bị429 do EIA DEMO_KEY; Dowcash chưa có adapter/quote. EIA_API_KEY riêng chưa được cấu hình (không in giá trị env). Không xem3trường hợp là một lỗi frontend.

Đã bổ sung EIA published XLS chính thức (www.eia.gov/dnav/pet/hist_xls/RWTCd.xls, RBRTEd.xls, liên kết trên historypage) làm nhánh không key cho quote/history ở cả dev/prod. Có key riêng giữ REST. SheetJS CE0.20.3 từ tarballCDN chính thức, lockfile và npm audit0vulnerabilities ở lần cài. requestBytes bounded2MB/chunkstream, cùng timeout/429/Retry-After. Chẩn đoán gặp406 với AcceptJSON, đã sửa requestResponse nhận Accept theo loại request; binary dùng MIMEExcel/octet-stream, JSON giữ nguyên. Test hồi quy kiểm MIME header. Không đổi cookie/Origin/token hoặc vượt rate limit API, dùng tài nguyên published công khai khác.

Normalizer eia-published kiểm CFBmagic/Data1/Sourcekey/units/date1900/integerserial/order/duplicate/future/rowlimit; không chạy formula/VBA, bỏ null, giữ0 và negativehistorical. Latestquote cần dương, baseline<=0 không tạo%, volume/OHLC vẫnnull. providers/eia-published cache/coalesce6h dùng chung quote/history, receivedAt của download giữ nguyên. Price-history không cắt rows hoặc tạo partialcomplete; quote và historical latest được đốichiếu. Không thay dầu spot EIA bằng dầuCFD. Các API route nguồn vẫn giữmetadata.

Gold/Dow tại market dùng ReferenceOverviewChart: SymbolOverview hostedgọn, không Pro/Advancedtoolbar, không gọi /history app cho2ID chưa có dữ liệu. Gold OANDA:XAUUSD cónoticekhácgiáAPI; Dow FX:US30 cónhãnCFD thamchiếu, header/row không giả báo giá Dowcash. QuoteDJ:DJI vẫnnull/unconfigured, không đọciFrame/NAV hoặc fake minmax. Khoảngmặcđịnh12m|1D, có3m/5y/all theo cấu hình; đổi range remountscript, StrictModeRAF/disposedguard/errorlink/newtab/attribution, size từmarketheighttoken. Chưa quan sát dữ liệu widget do browserhost unavailable.

GoldAPI FAQ cập nhật: lịch sử/OHLC cần freeaccount/x-api-key, chung10req/h, không bắt buộc trảphí; runtime chưa có adapterGoldkey. Đã có guide GLOBAL_MARKET_DATA.md, download global-market-data, cập nhật SOURCES/DATA_CONNECTION_GUIDE/marketguide và architecture/spec/modulemap/AGENTS/.env.example/SystemDataDetails. Thông tin nhàcungcấp/endpoint vẫn chỉởdocs, ngoài requiredwidgetattribution và notice phân biệt công cụ.

PASS60tests (thêm5case workbook/source/date/negative/null/quote/receipt/HTTPbounds/Retry-After/MIME), typecheck/build/check221files. APIlocal sau sửa: WTI9547points từ1986-01-02; Brent9132points từ1987-05-20; cuối2026-11-17 cho cả hai, giá89.53/92.94USDbarrel EOD, khớp latestpoint và cùng receivedAt như quote. NegativeWTI2020-04-20 giữ-36.98. Goldprice thực có; Dowcash vẫnnull đúng phạmvi. HTTPSSR4trangglobal đều200, 1nămpressed, Gold/Dow córeferencecomponent, oil dùngapi areachart. Downloadguide200. Proof artifacts/local/global-data-repair-proof.json; actualXLS tải thật lưu ignoredartifacts; tests/fixtures/eia là subsetthu thật, không runtimefallback.

Browser QA NOT RUN: CUAgetBrowser trả “The browser access host is unavailable”, completion_summary đã gửi. Không tuyên bố widget đã nhận giá/canvas/resize/keyboard đã quan sát. Dầu là quan sát ngày trễ, không realtime; GoldhistoryAPI cần accountkey/adapter tiếp theo; Dowcash không cófeed. Sharedcache/quota đa-instance chưa triển khai. Không dừng devserver hay deploy.

## Sửa mã Việt Nam còn gọi widget — 24/11/2026

Audit xác nhận HPG/MWG/VCB/PVS/VNM/ACV chỉ có metadata/tradingViewSymbol, chưa providermapping nên mở widget; 4mã cũ cũng có thể chọn hostedview bằng nút Biểu đồ. Đã thử6dailyHTTP200 rồi nối DNSE1m/1d, scale1000VND; stockendpoint giữ namespaceHOSE/HNX/UPCOM qua mappingID. IndexPOINT không đổi. vietnamInstrumentIds hiện10mã, market/watchlist/Pro picker đồng nhất; không tuyên bố toàn thị trường.

Domain/chart-routing.ts ép stocks-vn -> API hoặc unavailable nếu thiếu adapter, kể cả requested=tradingview. InstrumentChart áp policy; ChartScreen ép view từrender và bỏ nút hostedviewVN, tránh iframe cũ trong lúc effect đổi route. Pro assets rebuild theo catalog. MetadataTradingView giữ để tham khảo/link, không lấydata runtime. GuarddnseIndexQuote cũ hardcodeHOSE khiến PVS/ACV fail dù API có dữ liệu; đã sửa kiểm exchange khớp namespace ID đãwhitelist vàmarketstocksvn, testrejectsai sàn.

PASS63tests (thêm3test routing/localonly/foreignunchanged/HNX-UPCOM sourceunits + guard), typecheck/build/check225files. npm run verify:vn gọi1m/1d thật cả10ID thànhcông, quote DELAYED/notLIVE và closed daily >1000bars mỗiID. Newrows: HPG3658, MWG3086, VCB3662, PVS3652, VNM3662, ACV2491; omittedOHLC tươngứng2/2/2/14/2/3 vẫndisclosure không sửa giá. Proof vn-market-integration-proof.json từscriptverify và vn-chart-routing-proof.json cho localHTTPSSR/API, trong ignoredartifacts/local. FixturesPVS/ACV chỉtest.

Cập nhật AGENTS, DATA_SOURCES, CHART_DATA_INTEGRATION, UI_ARCHITECTURE, human VNguide và configarchitecture. BrowserQA NOTRUN: CUAhost unavailable, completion_summary đãgửi; không suy API/SSR thànhcanvas/keyboard đã quan sát. Không dừng devserver, không deploy. DNSE vẫnoptin/public thửnghiệm, chưa tickrealtime/SLA/quyền thươngmại.

## Bộ tài liệu cài từ Git, manual và vận hành — 24/11/2026

User yêu cầu tài liệu cực chi tiết từ người mới đến người dùng/dev có kinh nghiệm. Đã viết3guide human tách vai trò: development/INSTALL_FROM_GIT.md, usage/USER_MANUAL.md, development/DEVELOPER_OPERATIONS.md, tổng hơn1100dòng. Nội dung: Gitinit/push vàclone placeholder, macOS/Windows env, npmci/workspaces, opt-in flags, productionlocal/LAN/securecontext, lỗi thườnggặp; thịtrường/range1y/closed-session/valuation/watchlists/chart/portfolio/filter/storage/backup/manualworkflow; architecture/config/gates/hostingNode/systemd/Nginx/artifactdocs/sharedcache/rollback/scalelimits. Không giả export/importportfolio, auth/broker/ledger/ML đã hoạt động. Ghi rõ mẫu deployment chưa chạy cloud/Linux.

Đã thay README gốc, GETTING_STARTED và mục lục human vốn còn mô tả nguồn cũ; whitelist3downloads install-from-git/user-manual/developer-operations. Agentsdocs vẫn riêng, không trộn checklist vào hướng dẫn người dùng. Đối chiếu actualroutes/forms/limits/commands/env/cache/sourcecontracts và Nextdocs phiên bản cài; nguồn primary npmci/NodeLTS/GitHub/Next/MDN/Nginx/systemd có link trong tài liệu. ChưaGitinit/commit/push/deploy theo yêu cầu chỉviếtdoc.

Validation: npmruncheck PASS229files và link/fences; bản sao source sạch tại thư mục tạm /private/tmp/song-doc-install-490xsr34 (không mangenvthật/node_modules/.next/chartbundle) npmci cài55packages/audit0vuln, check/typecheck/63tests/buildPASS. Khởi động productionCLI ở127.0.0.1:3138, HTTP200 market/charts/docs/chartframehtml/js và3Markdown; envmẫuDNSEfalse trảunavailable đúngguide. Đã dừng đúng process tạm bằngCtrl+C. Cổngdev3000 khônglistening khi thử thêm, không tựrestart/đụngprocessngười dùng. Proof artifacts/local/documentation-install-proof.json ignored. Môi trường Node20.20.2/npm10.8.2/macOSarm64, không tuyênbố đãtestNodeLTS24/26/Windows/Linux/cloud/browserinteraction. Clean-copytest thực hiện trước lượtchỉnh typography/TOC/cuối phần ghi bằngchứng; các sửa cuối là Markdown, không đổi commandlogic.


## Kiểm tra trong phiên 26/11/2026
Đã lấy3mẫu trực tiếp endpointDNSE1m cho VNINDEX/SSI/FPT lúc14:42:41,14:43:02,14:43:22 giờViệtNam và mẫu sauATC14:45:10. Mốc/giá vẫn giữ nguyên trong cửa sổ đo: VNINDEX1643.01điểm, nến14:29; SSI18950VND, nến14:28; FPT45050VND, nến14:28. Tất cả timestamp thuộc26/11 nên có dữ liệu trong ngày; chưa quan sát thay đổi giá/mốc nến qua các mẫu, không kết luận tickrealtime hoặc độ trễ lasttrade.
Theo [quy định HOSE trên trang SSI](https://www.ssi.com.vn/khach-hang-ca-nhan/quy-dinh-giao-dich-tai-hsx),14:30–14:45 là khớp lệnh định kỳ đóng cửa. Việc nến phút giữ mốc cuối continuous trongATC không tự chứng minh feedhỏng; cũng không chứng minh feedđã cập nhật giá đóng cửa sau14:45. Cần đo thêm ở phiên liên tục/đối chiếu nguồn giao dịch cùngthờiđiểm để xác nhận độtrễ.
Không đổi freshnessDELAYED/sessionUNKNOWN hoặc gán asOf=receivedAt. App vẫnpoll20s/cachequote15s, không phải streaming. Đồ thị1D chỉnếnđóng nên chưa vẽ formingday là chínhsách hiện tại. Cổnglocal3000 khônglistening lúcđo; kết quả này là kiểmtranguồn trực tiếp, khôngphải browser/end-to-endapp. Proofignored: artifacts/local/vn-intraday-2026-11-26.json.
