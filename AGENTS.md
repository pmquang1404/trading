# Chỉ dẫn cho agents — SÓNG

Đây là điểm vào dành cho agents. Hướng dẫn chạy/custom cho con người nằm riêng tại `docs/human/README.md`.

Trước khi sửa, đọc [trạng thái tiếp quản](docs/agents/CURRENT_STATE.md) và mục gần nhất trong [nhật ký thay đổi](docs/agents/CHANGELOG.md), rồi chọn skill/module. History và research có ngày riêng; không lấy kết quả cũ làm xác nhận runtime hiện tại.

## Trạng thái dự án

- App ở `apps/web/`: Next.js App Router + TypeScript. Prototype cũ ở `archive/`, không là dependency/runtime.
- Dữ liệu miễn phí trước; cá nhân → pilot tổ chức → thương mại. Crypto có Binance public API; vàng có Gold API; dầu ngày có EIA (XLS công khai không key; REST tùy chọn EIA_API_KEY); 10 ID Việt Nam trong universe chart/báo giá cấu hình có DNSE thử nghiệm opt-in. Catalog tra cứu và snapshot stock mở rộng tách capability, xem config/vietnam-data.ts; không mặc định mọi mã tìm được có chart/NAV. Dow cash chưa có API. Không đổi mã VN sang nguồn crypto âm thầm.
- Không có mock fallback, số dư dựng sẵn hoặc role/auth mô phỏng trong app. Dữ liệu ca biên/response đã thu thật chỉ ở `tests/`.
- Danh mục do người dùng nhập lưu local; chưa có backend tổ chức/auth/ledger hoàn chỉnh.

## Đọc theo task

| Công việc | Skill | Nguồn chuẩn |
| --- | --- | --- |
| Screen/component/theme | `skills/trading-ui/SKILL.md` | `docs/agents/architecture/UI_ARCHITECTURE.md`, `docs/agents/design/` |
| API/feed/chart/filter | `skills/trading-data/SKILL.md` | `docs/agents/architecture/DATA_CONTRACTS.md`, `contracts/`, `config/market-data.ts` |
| Danh mục/giá vốn/quyền | `skills/trading-portfolio/SKILL.md` | `contracts/domain.ts`, `apps/web/src/lib/domain/`, `docs/agents/architecture/` |
| Review/bàn giao | `skills/trading-review/SKILL.md` | `docs/agents/QUALITY_GATES.md`, `docs/agents/templates/` |

Skill là gói portable được đọc theo bảng, chưa cài toàn cục. Không trộn checklist điều phối vào `docs/human/`.

## Cấu hình và ranh giới

- Catalog/search VN mới: config/vietnam-data.ts → `/api/instruments`, danh mục STOCK listed từ DNSEwebsite, tách capability của instruments.ts/chart/watchlist/portfolio. Snapshotstock `/api/market/trading`, VN_TRADING_EXPERIMENTAL_ENABLED + VN_TRADING_SOURCE=dnse|cafef (defaultDNSE), không auto fallback. DNSEboard2volume×10CP khác chartv; CafeFVolumeCP giữ nguyên. StockTradingResponse riêng Quote/NAV/RVOL, timestamp thiếu không gán hôm nay. Domain/service vietnam-data.ts; human guide VN_DATA_RUNTIME.md; server gate `npm run test:vn-data`.

- Responsive: `config/responsive.json` là nguồn breakpoint/preset; CSS nguồn dùng `@media (--mobile/--tablet/--tablet-down/--wide)` theo alias, `npm run tokens` sinh `app/layout.css`. Không import thẳng CSS nguồn chứa alias. Guide human ở `docs/human/development/RESPONSIVE.md`. Market/Charts/Portfolio dùng flex theo header thực; main content-box đo qua ResizeObserver, không trừ height header cố định. compactHeight sinh alias --short; picker dialog dưới1200px (chart thêm khi thấp).
- Theme: `config/theme/tokens.json` → `npm run tokens` → `apps/web/src/app/theme.css`. Không sửa file sinh hoặc rải màu/height chart trong component. Khoảng cách dùng `tokens.rhythm`; `PageHeading`/`InstrumentHeading` là mẫu tiêu đề, không ép nhỏ chữ để bù chiều cao chart. Xem `docs/agents/design/DESIGN_SYSTEM.md`, cập nhật05/12.
- Drawing tools/indicators: config/chart-tools.ts, domain/chart-tools.ts; human guide CHART_ANALYSIS_TOOLS.md. Advanced Charts chỉ là khuôn tích hợp khi có quyền, xem docs/agents/templates/advanced-charts-datafeed.md.
- Chart Việt Nam: mọi mã stocks-vn đi API nội bộ, không fallback widget kể cả mode=tradingview; policy ở lib/domain/chart-routing.ts. config/chart-engine.ts; Pro 0.1.1/core9.8.12, source src/chart-engine build bằng npm run chart:build vào public assets ignored. Không sửa file bundle sinh. Human guide VN_CHART_WORKSPACE.md; boundary/lifecycle xem CHART_DATA_INTEGRATION.md. Lightweight và storage cũ giữ riêng.
- Thị trường tổng quan: config/market-overview.ts, MarketOverviewChart, /api/market/history; chart ngày read-only và thông tin gọn. Vàng/Dow dùng ReferenceOverviewChart (widget tham chiếu, không đọc iframe); US30 CFD không thay quote Dow cash. Dầu không key dùng EIA XLS chính thức qua providers/eia-published.ts + domain/eia-published.ts, cache6h/coalesce, parser SheetJS0.20.3 chỉ server. Không đưa Pro/toolbar nến hoặc thông tin tích hợp vào /market. Tài liệu ở /docs và thư mục docs/human, docs/agents tách riêng; download chỉ whitelist config/documentation.ts.
- Watchlist limits/keys: `config/watchlists.ts`; chart defaults: `config/chart.ts`. Cost overlay chỉ local trên chart API, không truyền dữ liệu vốn vào widget/network. Xem contract Zod trong domain/watchlists.ts và chart-preferences.ts.
- Danh mục là trang vào qua appConfig.homePath; `config/portfolio.ts` giữ currencies/ranges/sort. PortfolioOverview nhóm lot hiển thị không migrate storage; NAV/P&L đầy đủ khác knownpartial, weight chỉ completeNAV>0. DailyPriceChart shared, chỉ Portfolio truyền cost local; editor add khác replace, không gửi vốn qua API. Xem PORTFOLIO_HOME_SPEC và handoff05/12.
- Tên/locale/mặc định: `config/app.ts`; menu: `config/navigation.ts`; mapping mã: `config/instruments.ts`.
- Endpoint/cache/polling/khung nến/ngưỡng: `config/market-data.ts`; định giá CafeF: `config/valuation.ts`; feature flags: `config/features.ts`; module map: `config/architecture.json`.
- Danh mục nguồn hiện có/chưa tích hợp: docs/agents/architecture/DATA_SOURCES.md. Hướng dẫn người dùng mở tài khoản/key/OAuth: docs/human/data/DATA_CONNECTION_GUIDE.md. Không hiểu key trong env là adapter đã hoạt động; DNSE/SSI authorized chưa triển khai. VNINDEX P/E/P/B/vốn hóa có CafeF thử nghiệm opt-in ở config/valuation.ts; asOf null vì thiếu timestamp hệ số, không gắn LIVE.
- Quy ước UI theo yêu cầu người dùng: tên nguồn/feed/API/cache/kiến trúc chỉ ở `/docs` và Markdown giới thiệu hệ thống; không đưa banner/providerID hoặc monitor vào màn hình đầu tư. Giữ nhãn thiếu/cũ/có thể trễ, đơn vị, timestamp và phân biệt CFD/cash gần số liệu; attribution cần thiết của thư viện/widget vẫn giữ. Phân nhóm chart ở `config/chart-groups.ts`, tách khỏi market/provider. Instrument.chartOnly không được đưa vào snapshot quotes hoặc bảng market/danh mục.
- Route ghép screen ở `features/`; UI chung ở `components/`; UI gọi `/api/market`, không gọi upstream trực tiếp. Provider/cache ở `lib/server/`.
- Tiền dùng decimal chính xác ở `lib/domain/money.ts`. Number chỉ dùng cho chart hoặc analytics có phạm vi rõ.
- Secret nếu bổ sung chỉ ở môi trường server, không trong NEXT_PUBLIC, repo, JSON config hoặc báo cáo.

## Bất biến dữ liệu

- Thiếu giá là null, không đổi thành 0. Tách nguồn, timestamp, freshness và phiên.
- EIA là giá spot ngày USD/thùng, `changePeriod=previous-observation`; không tạo OHLC/volume hoặc thay bằng giá CFD widget. Gold API không key chỉ có giá hiện tại, thiếu change/volume để null. Chỉ số dùng POINT/điểm, không nhập vào danh mục như cổ phiếu.
- Ticker Binance là cửa sổ 24h; volume theo base asset. Chỉ cộng turnover cùng quote currency, không cộng volume BTC với ETH.
- USDT không mặc định là USD; metadata VN không đồng nghĩa đã có giá VN.
- Chỉ báo dùng nến đã đóng; RVOL/score có analysisAsOf riêng. Điểm kỹ thuật không phải xác suất.
- Widget TradingView có feed riêng, không đọc iframe để tính danh mục; giữ attribution.
- DNSE/TradingView integration: docs/agents/architecture/CHART_DATA_INTEGRATION.md. Cổ phiếu DNSE nhân1000 sang VND, index giữ POINT; daily full source history, invalid historical OHLC được loại có disclosure; không dựng nến hoặc sửa giá.
- Nguồn lỗi: giữ giá cũ có nhãn trong thời hạn hoặc unavailable. Không import archive/fixtures làm runtime fallback.
- Tổ chức cần kiểm tra quyền backend ở mọi API/stream trước khi mở; localStorage hoặc ẩn nút không phải xác thực.

## Giao việc và kiểm tra

- Dùng `docs/agents/templates/task-brief.md`, ghi file ownership/phụ thuộc. Nếu chạy song song, phối hợp người tích hợp cho token/schema/shell.
- Đổi contract cập nhật producer/consumer/test; ghi ADR khi đổi ranh giới hoặc chọn provider.
- Chọn gate ở `docs/agents/QUALITY_GATES.md`: check/typecheck/test/build/browser theo tác động. Unit test không gọi mạng mặc định.
- Có `/dev/ui` ở development; nguồn custom xem `docs/human/development/CUSTOMIZATION.md`.
- Bàn giao bằng `docs/agents/templates/handoff.md`; báo đúng kiểm tra thật và giới hạn. Không tuyên bố live/backend hoạt động từ code chưa gọi thử.
- Khi đổi hành vi, API, contract, provider hoặc kiến trúc: cập nhật `docs/agents/CURRENT_STATE.md`, thêm mục có ngày vào `docs/agents/CHANGELOG.md`, sửa tài liệu nguồn chuẩn bị tác động và ghi ADR nếu thay quyết định. Bàn giao dẫn entry/ADR và phân biệt kiểm tra vừa chạy với bằng chứng lịch sử. Sửa chính tả thuần túy không cần một entry riêng.
