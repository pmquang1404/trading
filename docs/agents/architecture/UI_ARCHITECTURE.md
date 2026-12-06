# Kiến trúc frontend đang áp dụng

## Build Vercel — 06/12/2026

Vercel root=`apps/web`, include outside-root enabled. `apps/web/vercel.json` cài lockfile gốc có devDependencies và gọi pipeline build gốc; không dùng chỉ `next build` vì assets chart ignored được sinh trước Next. TS/@types khai báo ở workspace app thay vì chỉ root để framework nhận đúng dependency. `next.config.ts.outputFileTracingIncludes` cho `/api/documents` lấy đường dẫn từ whitelist, không đưa env hoặc danh mục cá nhân vào artifact. Không thay API/provider/UI/storage hoặc yêu cầu quyền tổ chức. Hướng dẫn vận hành ở [human operations](../../human/development/DEVELOPER_OPERATIONS.md), bằng chứng ở [bàn giao](../history/VERCEL_DEPLOY_HANDOFF.md).

## Search và stock snapshot bổ sung 27/11/2026

AppShell giữ search các mã đã hỗ trợ, thêm VietnamCatalogSearch → `/api/instruments` (300ms debounce/abort). Chọn một stock mở metadata và StockTradingSummary → `/api/market/trading`, poll30svisible, response theo ID không giữ kết quả mã trước. Chart CTA chỉ khi chartSupported, chưa nhận dynamicID vào watchlist/portfolio/chart config. MarketScreen cũng hiển thị StockTradingSummary cho stockVN, tách với SessionOverview closed và VNINDEXvaluation. Nguồn/config kỹ thuật ở Docs; UI giữ timestamp/volumeCP/không gán unknownasOf thành hôm nay. Chi tiết [runtime VN](../../human/data/VN_DATA_RUNTIME.md).

Ứng dụng Next.js App Router + TypeScript ở `apps/web`. Nguồn chuẩn của ranh giới module là [config/architecture.json](../../../config/architecture.json). Prototype v0.1 ở `archive/`, không là runtime dependency.

## Bản đồ screen

| ID | Route | Feature |
| --- | --- | --- |
| `market` | `/market?market=crypto` hoặc `stocks-vn` | Báo giá và độ phủ, chart một mã |
| `charts` | `/charts?symbol=BINANCE:BTCUSDT` | Nến API, quy tắc và widget riêng |
| `portfolio` | `/portfolios/personal` | Số dư đầu kỳ local, định giá theo quote |
| `watchlist` | `/watchlists/personal` | Theo dõi local, ban đầu trống |
| `screener` | `/screener` | Filter trên đúng universe cấu hình |
| `workspace` | `/workspace` | Capability tổ chức chưa mở |
| `settings` | `/settings` | Dữ liệu cá nhân và lối vào hướng dẫn |
| `docs` | `/docs` | Hướng dẫn người dùng, developer/API và kiến trúc/agents tách nhóm |
| `dev-ui` | `/dev/ui` | Component/token lab, chỉ development |

Mã/routes có cấu hình tại `config/navigation.ts` và `config/instruments.ts`. Không đặt credential hoặc dữ liệu danh mục trong URL.

## Cấu trúc code và chiều phụ thuộc

```text
app/(workspace) pages -> features/* screen -> shared components + hooks
browser market hook -> /api/market -> market-service -> provider + request cache
chart hook -> /api/market/candles -> market-service -> provider
portfolio screen -> domain/money + validated browser-local personal storage
```

- Page chỉ ghép screen; shell/navigation/search ở `components/shell`.
- Shared UI ở `components/ui`, chart adapter ở `components/market`.
- Provider normalize payload, HTTP xử lý timeout/429/418, service phối hợp cache/analytics. UI không gọi upstream trực tiếp.
- Domain giữ Decimal, format, filter và indicator. Number cho chart/indicator không thay sổ cái.
- Source config tập trung trong `config/`; không duplicate endpoint, palette, polling hoặc chart height trong feature.
- CSS nền và component chia ở `src/styles/foundation.css` / `application.css`; `app/globals.css` giữ thứ tự import. Token sinh riêng vào `app/theme.css`.

## Trạng thái và cache

Market v0.10 là tổng quan read-only, không nhúng InstrumentChart/ProChart hoặc toàn bộ QuoteTable kỹ thuật. MarketOverviewChart dùng usePriceHistory → /api/market/history → price-history service → DNSE closed daily / Binance paginated daily / EIA daily observations. Chart tối giản, mặc định1năm cho mọi nhóm tại market, ranges theo config/market-overview.ts; không wheel zoom/drag/draw/indicator picker. Link chọn mã giữ /market, CTA Phân tích kỹ thuật mới đi /charts. Nguồn/API/architecture đặt riêng ở /docs (config/documentation.ts whitelist download) ; trang thị trường giữ nhãn độ mới, đơn vị, ngày và trạng thái thiếu.

Price history không thay Candle API hoặc snapshot analytics. OverviewSummary dùng Decimal cho min/max/% theo khoảng thực, không tái dùng changePct24h. Lịch sử dầu giữ giá âm thật, không giả OHLC; ngày thiếu/bị loại không tạo điểm bù. Mặc định homepage stocks-vn/VNINDEX; chọn query hợp lệ có ưu tiên, lựa chọn dựa metadata nên có thể xem history khi snapshot chưa có giá.

MarketProvider giữ snapshot công khai, request coalescing ở server, browser polling khi tab hiển thị. Lỗi browser đánh dấu dữ liệu cũ; provider error dùng cached quote có hạn hoặc unavailable. Không fixture fallback.

Request chart có AbortController; đổi mã/khung hủy request cũ, không giữ chart của mã trước. Chỉ báo dùng 1D đóng, tách khỏi quote 24h.

Danh mục/watchlist local không gửi upstream. Storage có version và validation, không ghi đè nếu payload cũ bị lỗi. Chưa có auth hay chia sẻ nhóm; backend tổ chức sau này phải kiểm tra membership/ownership ở API và stream.

Cache hiện theo process, không bền vững hay dùng chung nhiều instance. Khi mở rộng cần shared cache, quota theo nguồn và ngân sách tải lịch sử.

## Phân ranh giao việc

| Module | Chủ sở hữu task | Hợp đồng cần phối hợp |
| --- | --- | --- |
| Shell/token/config | Agent tích hợp | Tất cả feature phụ thuộc |
| Market/chart/provider | Agent dữ liệu và chart theo file scope | Quote/Candle/Signal schema |
| Portfolio | Agent domain/danh mục | Decimal, local storage; backend ledger task riêng |
| Watchlist/filter | Agent feature | Universe, null, đơn vị và preset |
| Org | Task tương lai | Auth server và ownership, không mở bằng flag đơn lẻ |
| Docs | Human guide riêng, agent standard riêng | Link và source paths cùng cập nhật |

Build/typecheck và browser QA theo tác động. Xem [quality gates](../QUALITY_GATES.md) và [ADR-001](../decisions/ADR-001-NEXT-PUBLIC-API.md).

## Khởi tạo và streaming

Suspense của workspace bao cả MarketProvider/AppShell và screen để cùng hydrate từ trạng thái ban đầu. Không đặt provider polling bên ngoài boundary chứa consumer khi response cache có thể tới trước hydration. Cập nhật API dùng transition để giữ UI đáp ứng. Với notFound trong route động, Next có thể giữ HTTP200 sau khi stream bắt đầu; kiểm tra not-found UI và noindex, không chỉ status. Tham khảo docs đúng phiên bản tại node_modules/next/dist/docs.

## Responsive và thị trường đa nguồn v0.3

config/responsive.json là nguồn ngưỡng và các profile width/height của UI lab; scripts/build-tokens.mjs compile alias media của CSS nguồn thành app/layout.css theo đúng cascade. config/markets.ts định nghĩa nhóm global/stocks-vn/crypto và các popular links. Provider và capability apiHistory/widget thuộc Instrument, không suy từ tên thị trường. Xem docs/human/development/RESPONSIVE.md để custom.

## Watchlist nhiều nhóm và cost overlay

Workspace bọc WatchlistProvider cùng boundary hydration. Hook useWatchlist đọc context chung cho Market/Screener/Watchlist/Chart; không tạo bản sao storage state từng screen. Query chart có symbol/list ID, không có tên nhóm hoặc số vốn. ChartScreen chỉ áp list query khi query đổi, tránh dropdown bị route cũ kéo ngược trước khi navigation commit.

MarketChart khởi tạo series theo data/frame/style; cập nhật grid/volume/EMA/price lines bằng refs/applyOptions, tránh reset zoom vì quote polling. Cleanup giữ logical range cho cùng instrument/frame và hủy chart cũ; async import có disposed guard. InstrumentChart truyền cost chỉ vào nhánh API, không truyền vào widget. CostBasisCard hiển thị nguồn danh mục và giới hạn overlay theo capability.

usePersonalData lắng nghe storage event và event nội bộ sau khi lưu để thẻ/line theo vị thế mới. Bỏ số dư local có xác nhận, undo trong trang; đây không là đặt lệnh. Hướng dẫn người dùng và config map ở docs/human/development/WATCHLISTS_CHARTS.md.

## Chart workspace v0.5

ChartScreen mặc định TradingView khi chọn mã, không phụ thuộc snapshot/API. AppShell thu menu ứng dụng thành rail trên desktop/tablet; ChartExplorer dùng config/chart-groups.ts để chọn đúng một nhóm thị trường ở cột trái; Yêu thích là phạm vi riêng. Mobile dùng native dialog (Escape/close/focus return), sidebar nhóm không ép chart nhỏ. Chart groups ở config/chart-groups.ts, metadata ở instruments.ts, widget defaults ở config/chart.ts; dimensions ở theme tokens; breakpoint ở responsive.json. Không tạo bản sao navigation.

Widget render toolbar vẽ trên tablet/desktop, ẩn toolbar dọc trên mobile; details pane chỉ desktop. Chuyển breakpoint remount widget. Script được append sau requestAnimationFrame để tránh effect replay Strict Mode chạy script với container đã cleanup. Không đọc iframe qua code app. Giá vốn/API analytics nằm trong details dưới chart, không đưa vào props widget.

## Tích hợp thị trường Việt Nam v0.7

SSI/VCI/FPT/VNINDEX dùng DNSE chart thử nghiệm, mặc định API1D và toàn bộ lịch sử ngày nguồn có; các mã khác giữ widget mặc định. Endpoint, mapping, framework renderer, units, cache và contract quality xem [CHART_DATA_INTEGRATION](CHART_DATA_INTEGRATION.md). MarketFeedMonitor được chuyển sang Docs/SystemDataDetails theo instrumentId; thay mã reset log. Config nhóm trái lấy vietnamInstrumentIds, không suy nguồn từ market.

## Thẻ định giá VNINDEX

IndexValuation ở sidebar overview chỉ mount với HOSE:VNINDEX. Client gọi API nội bộ /api/market/valuation; provider/cache/precision ở server/domain, endpoint/flag/timing tại config/valuation.ts. Thẻ giữ PE/PB/vốn hóa, refresh, nhãn có thể trễ và lần tải gần nhất; nguồn thử nghiệm và timestamp caveat chuyển sang Docs. Desktop theo sidebar hiện có, mobile theo aside xuống dưới preview. Không thêm toolbar kỹ thuật hoặc tài liệu API vào luồng market. Loading/disabled/unavailable/stale có text; retention6giờ kiểm tra cả khi client mất mạng, abort khi unmount/đổi mã. Không tuyên bố realtime vì timestamp quan sát hệ số chưa có.


## Quy ước hiển thị và phân nhóm chart — 24/11/2026

Theo yêu cầu người dùng, chi tiết nguồn/API/cache/schema chỉ nằm ở Docs và Markdown, không đặt providerID/banner/nhật ký vào luồng đầu tư. DataStatus dùng freshness/time/session, không render quote.feed. Attribution chart bắt buộc và nhãn CFD/spot, đơn vị, missing/stale vẫn giữ. SystemDataDetails trong /docs#system-data nhận phần kiểm tra provider từ Settings và MarketFeedMonitor từ Chart; Settings giữ dữ liệu cá nhân/lối vào tài liệu.

config/chart-groups.ts là nguồn nhóm và URL: Việt Nam, Mỹ, Forex, Coin, Hàng hóa; Yêu thích dùng danh sách riêng. ChartExplorer chỉ render rows của phạm vi hiện tại, ô tìm theo nhóm và nút thị trường ở vùng cố định; chỉ danh sách mã cuộn. Click nhóm mở mã mặc định; mobile giữ dialog để chọn tiếp, chọn row mới đóng và trả focus về Chọn mã. Symbol/list/group giữ trên route, link từ nơi khác tự xác định nhóm theo symbol.

AAPL/MSFT/NVDA và EURUSD/GBPUSD/USDJPY là chartOnly mappings, chưa có API quote/OHLC app. Snapshot không tạo quote thiếu cho chúng, /market và form danh mục loại chartOnly; watchlist vẫn lưu ID và mở chart. Widget namespace không đồng nghĩa đã kiểm chứng khả năng nhúng hoặc realtime. US30 CFD vẫn được phân biệt với Dow cash; dầu CFD có nhãn khác spot.


## Market overview: phân tầng thông tin đầu tư

config/market-overview.ts.initialRange=1y độc lập chartConfig.initialRanges (workspace kỹ thuật). MarketScreen dùng MarketInstrumentPicker/MarketInstrumentList ở trái, MarketOverviewChart bên phải; desktop sticky list, tablet/mobile native details thu gọn. Quick instruments4cố định, không xếp trùng toàn bộ danh sách thị trường lên đầu. Mỗi mã ghi currency/priceUnit và kỳ biến động đúng loại.

Hook useDailySessions được nâng khỏi RecentSessions lên MarketScreen để một fetch theo ID/currency chia sẻ cho SessionOverview và bảng10phiên. Skip mã không có apiHistory, abort/timer/visibility cleanup, không tạo OHLC từ observations. SessionOverview là phiên đã đóng có ngày riêng; quote/valuation/history vẫn giữ timestamp và phạm vi độc lập. Không đổi provider/contract/cache server trong cải tiến này.


Ngoại lệ chart tổng quan cho vàng/Dow khi chưa có API history: MarketOverviewChart chọn ReferenceOverviewChart từ config.referenceCharts, dùng Symbol Overview hosted gọn, không toolbar kỹ thuật. Không gọi /api/market/history vô ích cho hai ID này, không đọciframe để tạo quotes/minmax/NAV. US30 có nhãnCFD, quote Dowcash vẫnnull; vàng giáAPI và widget khác nguồn được phân biệt bằng notice. DateRange1năm mặc định và các nút đổi range remount widget. Lỗi script có link mởtab; callback cũ bị hủy/disposedguard. Dầu giữ read-only area từ observationsEIA, không dùng dầuCFD bù.


Routing chart Việt Nam đã khóa về API local bằng domain/chart-routing.ts; requested view không được vượt policy. ChartScreen bỏ hosted-view switch cho stocks-vn, giữ nút/renderer của nhóm khác. Catalog Việt Nam10ID có adapterDNSE; Pro iframe assets rebuild theo catalog. Trạng thái lỗi/missing vẫn hiển thị, không fallbackwidget khi API lỗi.

## Bố cục ưu tiên người dùng — 05/12/2026 (thay mô tả height/picker cũ ở trên)

AppShell dùng `viewport-shell` cho Market và Charts: flex column cao100dvh, topbar chiếm chiều cao thực, main nhận phần còn lại. ResizeObserver đọc content-box của main và đặt `--workspace-height`; không trừ một con số header cố định để đo chart. Market main cuộn nội bộ đến phần bổ sung, chart main không cuộn trang. Footer không chiếm vùng làm việc hai screen này.

MarketPrimary chứa heading/thẻ tham chiếu gọn/category/picker/chart và link thông tin trong một màn hình. Canvas area/hosted reference flex trong vùng còn lại; loading/empty dùng cùng vùng. Khoảng1năm vẫn mặc định, lịch sử nguồn không bị cắt. ResizeObserver của overview gọi fitContent sau đổi kích thước để giữ toàn bộ khoảng đã chọn. Thống kê min/max/hiệu suất/ngày và cảnh báo ngày bị loại ở disclosure sát chart; mở overlay có scroll, không ép nhỏ canvas. Chi tiết10phiên và thông tin mã/định giá nằm dưới stage qua hai nút chọn nội dung.

StockTradingStrip và StockTradingDetails nhận cùng state từ useStockTrading tại MarketScreen: giá/biến động/khối lượng/thời điểm của một bản tin. Không lấy volume snapshot ghép với giá Quote. Khi snapshot không dùng được, toàn bộ headline dùng Quote và không hiện volume thay thế; chi tiết giải thích trạng thái. API/units/polling/server cache không thay, không dùng snapshot này cho NAV.

Desktop từ1200px giữ danh sách trái; dưới1200px Market mở native dialog chọn mã, Escape/đóng trả focus về nút. Dialog có liên kết nhóm thị trường. ChartExplorer cũng chuyển dialog dưới1200px hoặc khi `--short`; không chiếm chiều rộng canvas trên tablet. Cổ phiếu VN chỉ có một engine nên không render thanh một nút Phân tích dư thừa. Giá vốn local có tóm tắt ngay nút Vị thế của tôi khi có dữ liệu hợp lệ.

`config/responsive.json.compactHeight=600` sinh alias `--short`; topbar-compact và market-compact-actions nằm trong theme tokens. Màn hình thấp giảm nội dung lặp, giữ mã/giá/đơn vị/trạng thái/thời điểm, gộp lối mở lịch sử nến với hàng phạm vi. Trên tablet/mobile ngang, nút kỹ thuật nằm cạnh bộ chọn mã; đổi nhóm trong dialog. Canvas thấp vẫn hữu hạn; toàn màn hình là lựa chọn để đọc chi tiết, không hứa kích thước nến lớn ở mọi chiều cao. Tên nguồn/kiến trúc vẫn chỉ ở Docs, attribution giữ nguyên.

## Danh mục làm trung tâm — 05/12/2026

`/` dùng appConfig.homePath đến `/portfolios/personal`; menu và brand ưu tiên Danh mục của tôi. Đây là điều hướng/UI cá nhân, không thêm tài khoản hoặc workspace auth. Portfolio cũng dùng viewport-shell/ResizeObserver của AppShell như Market; primary stage gồm metrics và selected asset chart, phần phân bổ/bảng chi tiết cuộn bên dưới.

PortfolioOverview là projection theo currency: nhóm lot theo instrument, tính bằng Decimal, không migrate localStorage. valuePositions từ chối UNAVAILABLE dù payload còn giá. Full NAV/P&L và tỷ trọng vẫn null khi thiếu giá; knownNav/knownHoldings có nhãn một phần. Row có averageCost, pnlPercent (null nếu vốn0), weight (chỉ NAVcomplete>0); tiền mặt ở mẫu số. Tìm/sắp xếp không đổi số dư.

PortfolioPriceChart dùng usePriceHistory theo ID; renderer DailyPriceChart dùng chung Market và Portfolio, chỉ Portfolio truyền CostBasis. Cost line được vẽ local, bao gồm trong scale, tuyệt đối không thêm vốn/quantity vào request/widget/URL. History cần statusok+đúngcurrency, mặc định1năm theo config/portfolio.ts, resizefit. Nó không là NAV history hoặc lịch sử vốn. Chart workspace đầy đủ dùng URL symbol công khai; query danh mục giữ selection khi reload, query mã được hỗ trợ chưa có số dư mở editor.

OpeningBalanceEditor/CashBalanceEditor và bỏ số dư dùng native PortfolioDialog với Escape/focusreturn, không đẩy chart. Bổ sung vào mã có sẵn cộng vốn/lượng; edit thay toàn bộ số dư cùng currency, giữ ID đầu; editedBalanceCost giữ tổng vốn khi lưu lại giá vốn bình quân tuần hoàn. Bỏ số dư gỡ các lot của mã/currency, có undo trong trang; không suy thành lệnh bán hoặc tự tăng tiền mặt. Mutation tiếp theo kết thúc undo. Storage lỗi chặn form và không hiện NAV trống thay thế.

Mobile ưu tiên hai metrics NAV/P&L, tiền mặt ở context, vốn trong disclosure/chi tiết; desktop có4metrics. Short-height dùng picker chứa tổng quan/currency/actions; dòng đang xem có NAV/P&L gọn. Màn hình thấp vẫn có ít độ chi tiết, giữ lối mở phân tích. Config ở portfolio.ts/theme/responsive, spec [Portfolio home](../design/PORTFOLIO_HOME_SPEC.md); guide người dùng ở human/usage/PORTFOLIO_HOME.md. Ranh giới API/provider/storage không đổi; ledger/CSV/corporate actions/performance/auth là task tiếp theo, không nghiệm thu từ số dư hiện tại.

## Rà soát UI rhythm — 05/12/2026

InstrumentHeading là primitive symbol/name dùng Market/Chart/Portfolio, heading level phù hợp và tên tách riêng; PageHeading có page-heading-copy để kiểm soát measure/lineheight. `theme.tokens.rhythm` giữ title-content/label-value/group-gap/panel-inset/workspace-inset/section-gap/legend-gap, kiểu chữ giải thích16px cả mobile. Foundation áp cấu trúc chung; application có block readingrhythm/responsive cho workspace.

Market short labels có cấu hình `marketShortLabels`, aria-label giữ tên đầy đủ; Portfolio header mobile Thêm ngắn để title không bị ép. StockTradingStrip chỉ đổi layout grid/spacing, không ghép hoặc đổi dữ liệu. Native Watchlist management details bọc create/rename/delete; dispatch/validation/storage không đổi. Settings cân đối hai cột, Docs phân tầng card/heading và lối vào danh mục; Workspace dùng copy trạng thái sản phẩm, không có role/auth giả.

Pro locale tooltip dùng dấu phân cách nhãn/giá trị, frame.ts set text margins qua tokens cho candle/indicator. Không đổi datafeed/candles, core version hoặc schema preferences. Mặc định style được áp cùng luồng hiện có, không migrate local data. Kiểm chứng và giới hạn ở [UI rhythm handoff](../history/UI_RHYTHM_HANDOFF.md). Không cần ADR provider/boundary mới.
