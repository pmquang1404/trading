# Kiến trúc tích hợp DNSE và TradingView

Trạng thái24/11/2026: cá nhân/local, nguồn DNSE chart thử nghiệm có opt-in được người dùng yêu cầu. Framework Next.js16/React19/TypeScript; VN technical dùng KLineChart Pro0.1.1/core9.8.12, overview/API chart khác dùng Lightweight Charts5.3, hosted widget dùng feed TradingView riêng. Không có Python service, licensed Advanced Charts datafeed hoặc brokeraccount adapter trong runtime.

Danh mục **đầy đủ các nguồn và endpoint đang gọi**, auth/đơn vị/cache/giới hạn nằm ở [DATA_SOURCES](DATA_SOURCES.md). Người đọc muốn mở tài khoản/lấy key xem [hướng dẫn kết nối dữ liệu](../../human/data/DATA_CONNECTION_GUIDE.md). Các mục v0.8/khảo sát dưới đây là lịch sử; trạng thái Pro thực tế nằm ở v0.9.

## Luồng và nguồn chuẩn

```mermaid
flowchart LR
  UI[Market / Chart / Portfolio] --> API[Next route API]
  API --> Service[Market service / cache]
  Service --> DNSE[DNSE public chart endpoint]
  DNSE --> Normalize[Zod + Decimal + history quality]
  Normalize --> UI
  UI --> LWC[Lightweight Charts client]
  Widget[TradingViewEmbed] --> TV[TradingView hosted widget + own feed]
```

| Ranh giới | File/cấu hình |
| --- | --- |
| Universe/mapping thị trường | config/instruments.ts, config/markets.ts vietnamInstrumentIds |
| Nhóm/chart presets | config/chart.ts |
| DNSE mapping endpoint/type/currency/multiplier/cache | config/market-data.ts dnse |
| Opt-in server | DNSE_EXPERIMENTAL_ENABLED, apps/web/.env.example=false |
| HTTP/cooldown | lib/server/http.ts requestJSON, RequestCache |
| Fetch và key cache | lib/server/providers/dnse.ts, key instrumentId:interval |
| Validation/quy đổi | lib/domain/dnse.ts |
| Snapshot/candles API | lib/server/market-service.ts, app/api/market/route.ts, candles/route.ts |
| Client polling/abort | MarketProvider, useCandles |
| Draw/zoom/overlays | components/market/MarketChart.tsx |
| Feed diagnostics | components/market/MarketFeedMonitor.tsx |
| Hosted chart | components/market/TradingViewEmbed.tsx |

## Hợp đồng DNSE đang vận hành

- Base https://api.dnse.com.vn; stock path /chart-api/v2/ohlcs/stock cho SSI,VCI,FPT; index path /chart-api/v2/ohlcs/index cho VNINDEX. Query symbol,resolution,from,to; Unix giây, resolution1D/1. Đây là endpoint chart truy cập được công khai, không phải OpenAPI chính thức https://openapi.dnse.com.vn/price/ohlc.
- Whitelist instrumentId/venue trước request, không cho browser truyền URL upstream hoặc symbol tùy ý. Cổ phiếu nghìnVND ->VND bằng Decimal×1000; index POINT×1. Volume không scale; turnover thiếu=null. Đơn vị đã đối chiếu mẫu SSI/FPT20/11/2026; không dùng heuristics theo giá trị.
- Daily from0/to now lấy lịch sử khả dụng, giữ tới maxRows20.000, không slice300. Minute lookback10 ngày, chart300 nến. Các ngày đầu/last/count thực trả trong CandleResponse.history; không đồng nhất firstAvailable với listingDate.
- Structural error (array mismatch, duplicate/backward/future time, nonpositive/nonfinite values) vẫn fail. Daily history cho phép bỏ riêng OHLC range invalid và báo omittedBars/omittedDates. Minute normalization luôn strict. Không nắn high/low để qua validation, không lấy fixture thay nguồn. Chưa khẳng định lịch sử adjusted/unadjusted; metadata adjustment=unknown.
- Quote là close nến phút cuối, asOf giữ nhãn t nguồn, receivedAt riêng. DELAYED, session UNKNOWN; không bật LIVE từ polling. Daily closeTime là mốc bảo thủ15:00 VN cộng đệm khi lọc; không là last-trade event timestamp. Giữ chỉ báo ngày trên nến đóng; index chưa dùng volume chưa rõ ngữ nghĩa làm RVOL/score.
- History null quoteVolume là contract thật, không tính close×volume. Hỏng một request quote chỉ làm mã đó stale/unavailable, không làm mất các mã khỏe. Source status báo partial nếu có mã thiếu. Mọi nến chart từ API đều closed=true; forming price chỉ đường Giá API/thẻ.
- nextTime=0 trong response đã đo; chưa hỗ trợ cursor pagination khác0. Có thể phải bổ sung trước khi mở nguồn/khung mới; không tự giả định dữ liệu đủ mọi năm chỉ vì request from0.

## Widget và chart library

Hosted widget: script https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js, cấu hình symbol/interval/theme/timezone/locale/autosize/details/hide_side_toolbar. Container outer có height token riêng; cleanup khi đổi mã, rAF tránh effect replay Strict Mode. Mapping chart khác identity tài sản khi đã ghi rõ CFD, ví dụ DJ:DJI -> FX:US30; không dùng chart CFD làm quote cash index.

Lightweight renderer (overview/API ngoài VN): dynamic import lightweight-charts trong client effect, createChart/addSeries/setData. VN technical đã chuyển Pro như mụcv0.9. API lấy nến từ app API nội bộ. Không gọi API dữ liệu TradingView/đọc iframe. Giá vốn tính Decimal ở local, chỉ Number khi vẽ; không đưa vào widget props, URL hay upstream.

Daily API mặc định cho SSI/VCI/FPT/VNINDEX, tải toàn bộ lịch sử nguồn, có range presets. Overview Lightweight fitContent dài; Pro giới hạn min1pixel/nến nên có thể cần kéo xem quá khứ. Chuyển1m chỉ tải phần gần đây. Cleanup chart/realm khi đổi mã/khung theo renderer; không reset zoom vì quote nhận lại cùng dữ liệu.

## Tài liệu nguồn và giới hạn

- TradingView widget: https://www.tradingview.com/widget-docs/widgets/charts/advanced-chart/
- TradingView hạn chế dữ liệu/widget: https://www.tradingview.com/widget-docs/faq/data/
- Lightweight Charts5: https://tradingview.github.io/lightweight-charts/docs
- DNSE OpenAPI chính thức (khác endpoint thử nghiệm): https://developers.dnse.com.vn/docs/dnse/get-ohlc-history/
- Human guide, endpoint examples, thao tác: docs/human/data/DNSE_TRADINGVIEW_GUIDE.md.

Phí/quota/quyền tái phân phối của endpoint chart chưa được công bố/xác minh; không tự mở cho pilot tổ chức/thương mại. Key OpenAPI nếu có sau này chỉ server, không NEXT_PUBLIC. Không đổi auth/trading scope cho task dữ liệu này.

## Gate và bàn giao

Normalization tests trên response thật/sai dữ liệu; guard unit/mapping; full history >300 bars; disclosure nến bị loại; disabled opt-in không gọi fetch. Verify bốn mã scope nhỏ, HTTP candles/snapshot thực, typecheck/build/check và browser nếu CUA có sẵn. Ghi rõ phần chưa quan sát nếu user dừng browser; không dùng tool khác để vượt qua việc dừng.

## Công cụ phân tích v0.8 — 24/11/2026

MarketChart dùng ChartDrawingTools với native price lines / LineSeries cho horizontal,trend,Fibonacci và phép đo hai điểm. Không gọi đó là toolbox Advanced Charts. Drawing schema/local key/limits ở config/chart-tools.ts và domain/chart-tools.ts; localStorage riêng theo instrumentId/interval, giữ payload lỗi; remove-last có undo. Công cụ không gửi upstream.

Bollinger dùng SMA/population variance, RSI Wilder ở pane riêng; EMA giữ overlay cũ. Preferences version1 bổ sung defaults cho BB/RSI/scale, parse bản lưu cũ không mất tùy chỉnh. Giá hiển thị absolute dù chọn trục%/log. Chart click bỏ qua paneRSI, trend chỉ vẽ khi cả hai mốc trong history hiện có.

Market service tính technicalSignal ngày đóng cho SSI/VCI/FPT qua cache DNSE daily, không dùng volume chỉ số tính score/RVOL. Snapshot và quote cùng analysisAsOf, khi stale/mất dữ liệu xóa analytics theo contract. Screener VN có preset riêng từ config/screener.ts; null không qua điều kiện số; min score/RVOL AND.

Mẫu hợp lệ cho library proprietary ở docs/agents/templates/advanced-charts-datafeed.md. Helper domain/tradingview-datafeed.ts chuyển contract milliseconds/daily midnight/countBack, chưa nối runtime Advanced Charts. Chính sách cung cấp hiện chưa phù hợp personal/test; không tải bundle hoặc sao chép code library. Human guide: docs/human/development/CHART_ANALYSIS_TOOLS.md.

## Khảo sát lịch sử: ứng viên giao diện dựng sẵn

KLineChart Pro (Apache-2.0) có lớp UI/công cụ và custom Datafeed, đã được chọn và triển khai ở mụcv0.9. Khảo sát human: docs/human/development/CHART_TEMPLATE_RESEARCH.md; khuôn agents: docs/agents/templates/klinechart-pro-dnse.md. Public wrapper thiếu cleanup/core overlays nên runtime dùng giải pháp realm/bridge mô tả ở dưới. Không thay feed, unit hoặc nhãn freshness khi đổi renderer.

## Triển khai Pro v0.9 — 24/11/2026

Đoạn khảo sát trên được triển khai ở bản này: bốn mã VN dùng Pro0.1.1/core9.8.12 theo config/chart-engine.ts; các mã API khác giữ Lightweight. ProChart.tsx bọc iframe **cùng origin nội bộ**, không phải iframe hosted TradingView. Script build-chart-engine.mjs bundle source src/chart-engine bằng esbuild; output public/chart-engine ignored và tạo ở root dev/build, kèm license. CSP frame chỉ connect/script self; không CDN hoặc DefaultDatafeed/Polygon.

core-bridge.ts decorate API init/createOverlay/override/remove/styles/indicators công khai qua plugin build chỉ cho import từ Pro. Không truy cập private member upstream. Giữ chart instance trong realm để vẽ đường local và lưu nét vẽ đã hoàn thành/params/styles. Pro không có disposer public nên chọn hủy realm bằng iframe unmount khi đổi mã/khung; pagehide cũng flush storage, abort fetch và dừng interval/observer. Không suy từ remove DOM trong cùng React realm sang đã cleanup Solid.

Datafeed whitelist VN, query API nội bộ, dùng Candle.time giây×1000 và giữ OHLCV đã normalize. Initial tải toàn bộ nguồn daily/minute recent; loadMore cắt cache theo [from,to), hết lịch sử trả rỗng, không lặp batch. Chỉ mở1m/1d. Cache in-flight coalesce; poll khi visible, giữ timestamp nguồn và nến đóng. Hủy subscribe/timer theo frame; đổi period từ native Pro gửi về host và remount realm, khôi phục state đúng frame. Core minimum barSpace=1 khiến lịch sử dài không fit toàn màn hình; không downsample giả OHLC.

Storage riêng song-pro-chart-v1:instrument:frame, giới hạn bytes/drawings/points và version/schema Zod tại domain/pro-chart.ts; key hỏng không ghi đè. Giá vốn và đường quote thuộc group song-levels, bị loại khỏi saved drawings. User price levels ở key riêng theo instrument, max8; chỉ local. bridge postMessage kiểm tra origin+source cả hai phía; private values không vào URL/fetch upstream. CSV chỉ public OHLCV, PNG bao gồm đường local theo hành động xuất của người dùng.

Pro locale Việt, màu nến lấy tokens; skin CSS/height/breakpoint có nguồn chuẩn. Toolbar vẽ tắt mặc định; period/indicators/settings của Pro, mức giá và export/fullscreen ở host. Disclosure nguồn/kỹ thuật/vị thế không đẩy chart xuống. Lớp accessibility thêm keyboard cho toolbar/button và Escape/focus trap cho modal native; canvas drawing vẫn pointer-based. Không tuyên bố audit WCAG hoặc browser QA khi host CUA chưa khả dụng.

Không chuyển storage nét vẽ Lightweight tự động; giữ nguyên key cũ. Không có order routing, alert background, Pine hoặc tick realtime. Human guide docs/human/development/VN_CHART_WORKSPACE.md; bàn giao docs/agents/history/VN_CHART_PRO_HANDOFF.md.

## Định giá bổ sung CafeF (24/11/2026)

Định giá VNINDEX chạy độc lập với OHLCV/renderer: IndexValuation → Next GET `/api/market/valuation?instrumentId=HOSE:VNINDEX` → valuation-service/ValuationCache → providers/cafef → Zod normalizer → IndexValuationResponse. Cấu hình endpoint/opt-in/cache ở config/valuation.ts. Không ghép hệ số CafeF vào DNSE Candle/Quote hoặc feed của TradingView/Pro; giá vốn/holdings không truyền lên CafeF.

Đã bật thử nghiệm local; môi trường mới mặc định tắt. PE/PB theo lần, marketCap VND (UI tỷVND), asOf=null vì không có thời gian quan sát hệ số. receivedAt giữ nguyên qua cache/stale; referenceDate chỉ ngày cuối chuỗi PE. TTL30phút, poll5phút, lỗi giữ stale tối đa6giờ rồi null, không gắn LIVE. Cache in-process và quyền/quota chưa xác minh là giới hạn trước scale. Chi tiết [danh mục nguồn](DATA_SOURCES.md), [contract](DATA_CONTRACTS.md), [hướng dẫn human](../../human/data/CAFEF_VALUATION_RESEARCH.md).


## Mọi mã Việt Nam trong catalog dùng dữ liệu nội bộ

Sau khi kiểm tra live24/11/2026 đã thêm HPG/MWG/VCB/PVS/VNM/ACV vào DNSE mapping, cùng SSI/VCI/FPT/VNINDEX. Tất cả mặc định Pro1D/1năm. InstrumentChart dùng chart-routing.chartDataMode: stocks-vn không được rơi vào TradingViewEmbed; futureVN chưa cấu hình trả unavailable thay vì âm thầm nhúng. ChartScreen không hiển thị nút Biểu đồ hosted cho VN, mode hiệu lực API ngay khi đổi symbol, tránh state cũ của mã nước ngoài. Pro bundle phải build lại sau đổi catalog để picker trong iframe nhận đủ10mã.

Giữ tradingViewSymbol làm metadata/link, không dùng lấy nến/NAV. Chữ ghi công của thư viện khác với feed dữ liệu; rendererPro làKLineChart, feedVN làDNSE public thửnghiệm optin, không proprietary AdvancedCharts. Không thay trạng thái delayed/unknown thành realtime.
