# Trạng thái hiện tại để tiếp quản

Cập nhật build/deploy và tài liệu ngày **06/12/2026**; build/typecheck/check và smoke production/Safari đã chạy ngày này. 76domain tests và QA viewport ngày05/12 là bằng chứng riêng. Kiểm chứng toàn bộ module API VN gần nhất **27/11/2026**; smoke production06/12 chỉ là các endpoint đại diện, không audit độ trễ/quota hoặc nghiệm thu realtime.

## Bắt đầu một phiên làm việc

1. Đọc [AGENTS.md](../../AGENTS.md), file này và mục gần nhất của [nhật ký thay đổi](CHANGELOG.md).
2. Chọn skill và tài liệu theo module trong [mục lục](README.md). Đối chiếu code/config thực trước khi sửa; không cần đọc mọi bàn giao cũ.
3. Với thay đổi dữ liệu, đọc [hợp đồng](architecture/DATA_CONTRACTS.md), [nguồn đang dùng](architecture/DATA_SOURCES.md) và quyết định liên quan trong [decisions](decisions/).
4. Chọn phạm vi và kiểm tra từ [workflow](WORKFLOW.md), [quality gates](QUALITY_GATES.md). Không ghi đè thay đổi ngoài task hoặc khởi động/dừng tiến trình người dùng tùy tiện.

## Nguồn chuẩn và độ ưu tiên khi tài liệu lệch nhau

Yêu cầu hiện tại của người dùng và chỉ dẫn áp dụng quyết định phạm vi. Code/config/contract thực phản ánh implementation; kiểm chứng có ngày chứng minh hành vi ở lần chạy đó. Nếu tài liệu khác code, ghi nhận và sửa phần tài liệu bị lỗi thời trong phạm vi task, không tự thay code để khớp một bàn giao cũ.

| Nhu cầu | Nguồn chuẩn |
| --- | --- |
| Ranh giới module, route và config | [Module map](../../config/architecture.json), [UI architecture](architecture/UI_ARCHITECTURE.md) |
| Kiểu dữ liệu, null, đơn vị, thời điểm | [Contracts](../../contracts/domain.ts), [data contracts](architecture/DATA_CONTRACTS.md) |
| Provider, endpoint, flags, cache | [Data sources](architecture/DATA_SOURCES.md), `config/market-data.ts`, `config/vietnam-data.ts`, `config/valuation.ts` |
| Lý do lựa chọn và quyết định thay thế | [ADR-001](decisions/ADR-001-NEXT-PUBLIC-API.md), [ADR-002](decisions/ADR-002-VN-CATALOG-TRADING.md) |
| Lịch sử thay đổi và bằng chứng từng đợt | [Changelog](CHANGELOG.md), [history](history/) |
| Cài đặt và hướng dẫn người dùng | [Human docs](../human/README.md) |

History và research là tài liệu có thời điểm, không là nguồn cấu hình runtime. Một URL xuất hiện trong nghiên cứu chưa phải nguồn đã tích hợp hoặc có quyền sử dụng.

## Khả năng đã có trong code

- Build Vercel06/12: `apps/web/vercel.json` chạy install/build từ monorepo root có devDependencies, TS/@types thuộc app workspace; trace tải tài liệu theo whitelist. Cài mới khôngenv/buildoutput và build PASS; fixcommit0ad65b2 đã push/deploy. [Production](https://web-alpha-rust-19.vercel.app) phục vụ, SafariFPT có nến/volume,10mãVN có giá;4config opt-in được thêm riêng Production khớp local, repo defaults giữfalse. Xem [bàn giao](history/VERCEL_DEPLOY_HANDOFF.md), không coi giá phiên04/12 là realtime ngày06/12.
- UI rhythm05/12: tiêu đề trang/khối/mã tài sản tách cấp, `InstrumentHeading` tách mã và tên; khoảng cách dùng `tokens.rhythm`. Đoạn giải thích16px cả mobile, quản lý watchlist mở khi cần. Market/Charts/Portfolio giữ chart trong viewport; [bàn giao UI](history/UI_RHYTHM_HANDOFF.md).
- Trang vào `/` là **Danh mục của tôi**. Số dư/cash local version2 giữ nguyên; grouped view có NAV/P&L, phần định giá thiếu, tỷ trọng gồm tiền mặt và chart giá1năm/đường vốn hiện tại. `config/portfolio.ts` và [spec](design/PORTFOLIO_HOME_SPEC.md) là điểm custom. Input bổ sung khác sửa tổng số dư; bỏ có undo. [Bàn giao](history/PORTFOLIO_HOME_HANDOFF.md).

- Next.js App Router/TypeScript ở `apps/web`, API nội bộ gọi service/provider server. `archive` không tham gia runtime; không có fixture fallback.
- Chart/báo giá VN có **10 ID cấu hình** ở [markets](../../config/markets.ts); mọi mã VN đi API/local chart, không fallback hosted widget. Stock giá VND, VNINDEX điểm. Lịch sử dài của nguồn vẫn được giữ; tổng quan mặc định1năm.
- Catalog động `/api/instruments` lấy danh mục phân trang DNSE website, chỉ STOCK listed HOSE/HNX/UPCOM. Search mở rộng và preview metadata/bản tin đã nối vào AppShell. Catalog không tự cấp quyền chart/watchlist/portfolio cho mọi ID.
- Snapshot stock `/api/market/trading` tách khỏi Quote/candle/NAV/RVOL. Chọn nguồn tường minh bằng `VN_TRADING_SOURCE=dnse|cafef`, mặc định DNSE; không auto fallback. Giá DNSE snapshot×1000VND; volume **website board2×10CP**. CafeFVolumeCP giữ nguyên; không áp hệ số snapshot cho chart`v`.
- Flags thử nghiệm trong [env example](../../apps/web/.env.example) mặc định false. Không suy flag/key trong môi trường thành kết nối đã được kiểm chứng; không đưa giá trị secrets vào tài liệu.
- Binance public cho crypto; Gold API giá vàng hiện tại; EIA lịch sử/giá spot ngày qua XLS chính thức khi không có key riêng. Dow cash chưa có API; US30 CFD chỉ chart tham chiếu. Mỹ/Forex chartOnly không thành quote/NAV.
- CafeF định giá VNINDEX opt-in có P/E/P/B/vốn hóa, thời điểm chốt hệ số chưa rõ nên asOfnull, không LIVE.
- Danh mục/watchlist lưu local, người dùng nhập dữ liệu; chưa có backend broker, auth tổ chức hoặc ledger hoàn chỉnh. Thông tin nguồn/API chỉ ở Docs/Markdown; UI đầu tư giữ đơn vị/thời điểm/trạng thái và attribution cần thiết.

## Kiểm chứng gần nhất và giới hạn

Đợt UI rhythm05/12: check/typecheck/build và76domain tests PASS. Browser production thử3143:8trang ở desktop/mobile; Market/Charts/Portfolio đo5viewport, không tràn ngang, chart nằm trong màn hình, technical main không cuộn. Đã kiểm tra Escape/trả focus của form và Enter mở/đóng quản lý watchlist. Một số dư thử nhập bằng UI trên origin riêng đã được xóa sau QA; không sửa env hoặc dữ liệu origin3000. Proof `artifacts/local/ui-rhythm-2026-12-05.json` ignored. Không phải kiểm chứng thiết bị thật, bàn phím ảo, zoom200%, toàn bộ công cụ Pro hoặc realtime/quota. Xem [bàn giao](history/UI_RHYTHM_HANDOFF.md).

Đợt Portfolio Home05/12:76domain tests, typecheck/build/check; productionHTTProot→portfolio và downloadguide200. CUA trên origin thử3141 tách3000: nhập/sửa/bổ sung/tiền mặt/bỏ/undo; táchcurrency, chọnmã/queryreload/analysiscost, thiếugiákhi opt-in nguồn test=false, empty và5viewport được kiểm. Các số dư thử do thao tác UI được dọn, không fixture runtime; không sửa env/người dùng3000. Xem [bàn giao](history/PORTFOLIO_HOME_HANDOFF.md), proof `artifacts/local/portfolio-home-{browser,http}-2026-12-05.json` ignored. Không suy ra đã có ledger/broker/performance history hoặc audit realtime.

Theo proof ngày27/11 ở `artifacts/local/vn-data-integration-2026-11-27.json`:

| Hạng mục | Kết quả đã ghi nhận ngày27/11 |
| --- | --- |
| Catalog | Tải đủ2142 mã nguồn nhiều loại, lọc1518stock; đây là số tại lần đo, không hardcode hoặc coi là tổng hiện tại của sở |
| Snapshot qua Next production tạm | FPT/SSI/PVS/ACV/VIC trả bản tin; VNINDEX không được nhận làm stock |
| Input/API/docs | InvalidID/limit trả400; Market/Docs/downloadguide trả200 |
| Kiểm tra code | 70 domain tests, 1 server boundary test, typecheck/check/buildPASS |
| Browser | NOT RUN: browser host unavailable; chưa nghiệm thu layout/keyboard thực tế |

Artifacts local bị ignore, có thể không có sau clone. Khi thiếu proof, giữ nhãn lịch sử/chưa kiểm lại, chạy lại kiểm tra phù hợp nếu task cần; không tạo proof hoặc kết quả PASS thay thế. Không dùng snapshot giá/volume cũ làm dữ liệu hiện tại.

Ngày05/12 có thêm thay đổi UI sau đợt chuẩn hóa tài liệu: shell flex theo header thực cho Market/Charts; tổng quan một stage vừa viewport, thông tin phụ riêng, picker dialog dưới1200px, alias short-height và tóm tắt giá vốn local. Market dùng useStockTrading chung cho headline/chi tiết; không đổi API/cache/migration. Xem [UI architecture](architecture/UI_ARCHITECTURE.md) và [bàn giao](history/VIEWPORT_LAYOUT_HANDOFF.md).

Kiểm chứng mới05/12: check/typecheck/build và70domain tests PASS; productionHTTP200 Market/Charts/Docs. Browser đo4viewport:1366×768,390×844,768×1024,844×390, chart/stage nằm trong màn hình, technical mainScrollHeight=clientHeight, không page overflow ngang; dialog Escape/focus/chọn mã, emptyfavorites, thông tin và position overlay được thao tác. Các số liệu/API27/11 trong bảng trên vẫn là lịch sử. Proof mới `artifacts/local/viewport-layout-2026-12-05.json` ignored. Fullscreen vào được nhưng chưa xác nhận chắc thao tác thoát trong IAB; reload khôi phục view thường. Chưa QA thiết bị thật/bàn phím ảo/zoom200% hoặc toàn bộ chức năng vẽ/xuất.

## Phần còn cần làm theo task được giao

- Browser QA mở rộng: thiết bị thật, bàn phím ảo/zoom chữ; kiểm tra lại thoát fullscreen trong trình duyệt người dùng, chart widget các nhóm khác và mọi công cụ vẽ/xuất.
- Xác minh lại quota/quyền nguồn và timestamp/đơn vị khi mở rộng provider; không áp hạn mức OpenAPI chính thức cho API website.
- Dynamic chart/watchlist/portfolio cho catalog rộng, gateway stream được cấp quyền, shared cache/quota và lịch phiên: chưa triển khai đầy đủ.
- Broker/auth/ledger/tổ chức cần thiết kế và kiểm tra backend riêng. Không mở bằng việc chỉ bật UI/flag.

## Trước khi bàn giao

Cập nhật file này khi trạng thái hiện tại thay đổi; thêm mục có ngày trong CHANGELOG, cập nhật contract/architecture/spec bị ảnh hưởng và ADR nếu đổi provider/ranh giới. Dùng [handoff](templates/handoff.md), ghi rõ kiểm tra mới với bằng chứng và kết quả cũ được dẫn lại. Không cần chạy toàn bộ test/network cho sửa docs đơn thuần.
