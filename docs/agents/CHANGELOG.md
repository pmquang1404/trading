# Nhật ký thay đổi hệ thống dành cho agents

Mục mới đặt trên cùng. Đây là ghi nhận implementation/quyết định, không phải cam kết API luôn hoạt động. [CURRENT_STATE](CURRENT_STATE.md) là điểm tiếp quản; chi tiết chuẩn nằm trong config/contracts/architecture. Không sửa kết quả lịch sử thành PASS ở ngày mới.

Mỗi mục ghi: ngày và phạm vi, hành vi thay đổi, file/module chính, lý do, hợp đồng hoặc migration, kiểm chứng có ngày, giới hạn và việc cần tiếp nhận. Có commit/version thật thì dẫn lại; không tự tạo commit hash. Không ghi secrets, vị thế cá nhân hoặc raw response nhạy cảm.

## 06/12/2026 — Sửa pipeline triển khai Vercel

- Log Vercel production của commit192e765 báo thiếu TypeScript/@types sau compile; rootapp=`apps/web`, build mặc định chỉ chạy Next. Đây là lỗi build, chưa phải lỗi rendering Safari.
- Thêm `apps/web/vercel.json` với install `npm ci --include=dev` và pipeline build gốc qua `cd ../..`. Chuyển khai báo TS/@types vào app workspace, giữ versions/lockfile. Không skip typecheck hoặc commit bundle chart sinh.
- Next trace đưa17Markdown whitelist vào function `/api/documents`; không đổi endpoint/allowlist hoặc đưa env lên repo. Module map, UI architecture và human operations đồng bộ. Không có ADR provider/migration vì ranh giới dữ liệu không đổi.
- Cài mới từ source không `.env.local`/node_modules/buildoutput với `npm ci --include=dev --offline`, build và TypeScript PASS; trace đủ17file. Check/typecheck PASS. Production và browser được ghi riêng trong [bàn giao](history/VERCEL_DEPLOY_HANDOFF.md).
- Fixcommit0ad65b2 push/deploy Ready; Production được thêm4config công khai khớp opt-in local rồi redeploy, không chép secret/envfile hoặc đổi defaultrepo. Domainpublic phục vụ API/asset/Markdown đúng loại, IDdocs ngoài whitelist404;10mãVN có giá, VNINDEX6349nến, SafariFPT có nến/volume. Snapshotstale và valuationasOfnull vẫn giữ; chưa chứng minh realtime. Chi tiết/timestamp/proof trong bàn giao.

## 05/12/2026 — Khoảng cách và thứ bậc giao diện

- Chuẩn hóa `tokens.rhythm`, font workspace/mobile và `InstrumentHeading`; tách mã, tên tài sản, giá, trạng thái và nút. Đoạn giải thích giữ16px cả mobile; nhãn/giá trị có khoảng riêng. Source CSS giữ cơ chế flex theo viewport, không tăng chiều cao tối thiểu của chart.
- Market/Portfolio/Charts có khoảng đệm và cấp chữ rõ hơn; mobile dùng nhãn ngắn có tên truy cập đầy đủ. Tooltip Pro thêm dấu phân cách nhãn/giá trị và margin từ token; không đổi feed/candle/coreversion hoặc schema preferences.
- Quản lý watchlist nằm trong native details, mặc định đóng; Settings cân đối cột, Docs có thứ bậc card và hướng vào danh mục, Workspace diễn đạt trạng thái chưa mở bằng ngôn ngữ sản phẩm. Metadata watchlist dùng đơn vị thay tên nguồn. Không đổi dữ liệu/API, tiền, env hoặc localStorage.
- Kiểm chứng mới05/12:76domain tests, typecheck/build/check PASS; browser8trang desktop/mobile và3trang chart ở5viewport. Không tràn ngang, chart trong màn hình; form Escape/trả focus và details Enter hoạt động. Số dư QA trên origin3143 riêng đã xóa; không chạm dữ liệu3000. [Bàn giao](history/UI_RHYTHM_HANDOFF.md), proofignored `artifacts/local/ui-rhythm-2026-12-05.json`.
- Giới hạn: chưa thiết bị thật, bàn phím ảo/zoom200%, toàn bộ Pro/fullscreen hoặc audit realtime/quota. Không thay ranh giới nên không cần ADR mới; cấu hình/architecture/designsystem/humancustomization được cập nhật.

## 05/12/2026 — Danh mục của tôi là trang trung tâm

- Root/brand/menu ưu tiên `/portfolios/personal`; stage vừa viewport có NAV/P&L, vốn/tiền mặt, coverage, chọn tài sản và chart giá vốn. Mobile ưu tiên2metrics chính, phần phân bổ/chi tiết ở dưới; form và picker native dialog.
- Thêm domain portfolioOverview: nhóm cùng ID/currency không migrate storage, Decimal cho giá vốn/P&L/tỷ trọng; full vs knownpartial rõ. Không dùng UNAVAILABLE dù cònprice. Edit số dư tách add, giữ tổng vốn khi average thập phân tuần hoàn; bỏ có xác nhận/undo và không đổi tiền mặt.
- DailyPriceChart dùng chung overview và danh mục. Portfolio chỉ gửi ID công khai để đọc history; đường vốn local, mặc định1năm, không dựng NAVhistory. Chọn mã giữ publicsymbol trong query; workspace kỹ thuật nhận đúng mã và vốn local hiện có.
- Config tại portfolio/app/navigation/theme/architecture; guidehuman mới [Danh mục](../human/usage/PORTFOLIO_HOME.md) có trong Docs/downloadwhitelist. Architecture/contracts/spec/currentstate được ghi riêng cho agents. Không thay upstream, APIshape, env hoặc storageversion; không cần ADRprovider mới.
- Kiểm chứng mới:76domain tests(6case mới), typecheck/build/checkPASS; productionHTTProot→portfolio vàguide200. Browser test riêng3141 so với người dùng3000: luồng nhập/sửa/bổ sung/cash/bỏ/undo/tìm/queryreload/analysiscost, empty/thiếugiá với flagnguồnfalse của testprocess và5viewport. Đã dọn các số dư thử sau QA, không seedruntime. [Bàn giao](history/PORTFOLIO_HOME_HANDOFF.md).
- Giới hạn: chưa thiết bị thật/virtualkeyboard/zoom200%, storageexceptionUI và toàn bộ chức năng Pro; chưa ledger/CSV/corporateactions/NAVhistory/FX/auth/broker. Dữ liệu thật được đọc để QA, không audit realtime/quota. Proofignored `artifacts/local/portfolio-home-browser-2026-12-05.json` và HTTP cùng ngày.

## 05/12/2026 — Chart và thông tin chính vừa viewport

- AppShell flex theo chiều cao header thực, ResizeObserver main content-box cho market stage. Chart main không page-scroll, Market cuộn tới thông tin phụ. Compact benchmark strip, picker dialog, thống kê khoảng giá overlay; tổng quan vẫn1năm và tự fit khi resize.
- Tablet dưới1200px hoặc màn hình thấp dùng dialog chọn mã kỹ thuật. VN bỏ thanh một chế độ dư thừa; vị thế có tóm tắt giá vốn local, lịch sử nến gọn trong màn hình thấp. Không gửi dữ liệu vốn thêm ra mạng.
- useStockTrading chia sẻ một request/poll của mã đang chọn cho StockTradingStrip/Details; giá/change/volume/asOf cùng response. Không đổi upstream/cache/contract/storage/env. Token và compactHeight/profile là cấu hình mới; không cần migration hoặc ADR mới.
- File chính: AppShell, MarketScreen/ChartScreen, MarketInstrumentList/MarketOverviewChart/StockTradingSummary/ProChart, hook useStockTrading, sourceCSS và config responsive/theme/architecture. Docs human/agent được cập nhật riêng; [bàn giao](history/VIEWPORT_LAYOUT_HANDOFF.md).
- Kiểm chứng05/12:70domain tests, typecheck/build/check PASS; production HTTP200 Market/Charts/Docs. CUA đo1366×768/390×844/768×1024/844×390: chart nằm trong viewport, technical main không cuộn, không page overflow ngang. Đã thử dialog chọnFPT/Escape/focus, emptyfavorites, anchor+nút nội dung và vị thế overlay. Loading/missing ban đầu, stale và lịch sử thật đã thấy; không thêm mock/holdings.
- Giới hạn: browser viewport không thay thiết bị thật/zoom/bàn phím ảo, không audit realtime/quota. Fullscreen thay khung được nhưng thoát qua IAB chưa xác nhận chắc; reload khôi phục view thường. Không nghiệm thu toàn bộ indicators/drawings/exports. Proof `artifacts/local/viewport-layout-2026-12-05.json` ignored; thay thế nhận định browserunavailable cho lần UI này, không sửa lịch sử27/11.

## 05/12/2026 — Chuẩn hóa tài liệu tiếp quản

- Thêm CURRENT_STATE và nhật ký này; nối đường đọc từ AGENTS/mục lục/workflow và module map.
- Bổ sung ADR-002 để ghi quyết định đã triển khai ngày27/11: catalog website, snapshot stock riêng, provider tường minh và hệ số volume theo đúng feed.
- Sửa workflow còn ghi “VN unavailable”; phân biệt10 mã chart/báo giá cấu hình với catalog tra cứu rộng. Thêm yêu cầu cập nhật trạng thái/changelog vào workflow và mẫu bàn giao.
- Không thay adapter, API, UI, contract dữ liệu, env hoặc storage. Không có migration, thao tác tài khoản hay deployment trong đợt này.
- Kiểm chứng ngày05/12: `npm run check` PASS trên250 source/doc files (links, JSON/config, cấu trúc docs và ranh giới import). Không chạy lại API/build/domain tests/browser vì chỉ đổi tài liệu và metadata chỉ mục. Các kết quả ngày27/11 bên dưới là lịch sử, không được nghiệm thu mới.

## 27/11/2026 — Catalog và snapshot giao dịch stock

- Thêm GET`/api/instruments`: danh mục website DNSE phân trang đầy đủ, lọc STOCK+listed+sàn; search mã/tên không dấu. AppShell có preview metadata/bản tin. Capability chart/watchlist/portfolio không tự mở cho toàn catalog.
- Thêm GET`/api/market/trading`: DNSE website GraphQL đọc giá khớp/tham chiếu/OHL/volume/tradingTime. CafeF là lựa chọn cấu hình riêng, không auto fallback. MarketScreen có StockTradingSummary độc lập dữ liệu phiên đóng.
- Module chính: [config/vietnam-data.ts](../../config/vietnam-data.ts), [contracts/domain.ts](../../contracts/domain.ts), [domain](../../apps/web/src/lib/domain/vietnam-data.ts), [service](../../apps/web/src/lib/server/vietnam-data.ts), [guide runtime](../human/data/VN_DATA_RUNTIME.md), [spec](design/VN_CATALOG_SEARCH_SPEC.md).
- Quy tắc: giá stock×1000VND; DNSE website board2volume×10CP, CafeFVolumeCP giữ nguyên; chart`v` không nhân hệ số này. tradingTime nguồn giữ riêng receivedAt; invalidMicrosoftDate thànhnull. Không đưa snapshot khác feed/time vào Quote/RVOL/NAV.
- Cấu hình: catalog dùng DNSE_EXPERIMENTAL_ENABLED; snapshot dùng VN_TRADING_EXPERIMENTAL_ENABLED và VN_TRADING_SOURCE. Envexamplefalse, không cần secret cho nguồn website tại lần kiểm tra. Không đổi schema localStorage hoặc migrate dữ liệu cá nhân.
- Kiểm chứng ngày27/11: metadata2142 mã nhiều loại→1518stock; searchFPT5kết quả; snapshot FPT/SSI/PVS/ACV/VIC và HTTPsmoke routes đạt. 70domain tests, 1serverboundarytest, typecheck/check/buildPASS. Proof `artifacts/local/vn-data-integration-2026-11-27.json` ignored.
- Browser NOT RUN do host unavailable. Quota/quyền thương mại/SLA chưa xác nhận; số mã và giá ở proof là lịch sử. Xem [ADR-002](decisions/ADR-002-VN-CATALOG-TRADING.md).

## 24–27/11/2026 — Hoàn thiện các lớp dữ liệu và UX trước catalog

Các mục này là tổng hợp bàn giao đã có, không gán một lần kiểm chứng chung cho mọi thay đổi:

- Market overview chỉ xem lịch sử ngày, mặc định1năm, quicklist/chọn mã và10phiên đóng; tách thông tin kiến trúc khỏi màn hình đầu tư. Định giá VNINDEX CafeF opt-in được bổ sung sau khảo sát. [Bàn giao Market](history/MARKET_OVERVIEW_HANDOFF.md).
- Chart VN dùng local Pro/datafeed nội bộ; history dài và cảnh báo OHLC nguồn bị loại;10 mã cấu hình có policykhôngwidgetfallback. [History VN](history/VN_MARKET_HISTORY_HANDOFF.md), [Chart Pro](history/VN_CHART_PRO_HANDOFF.md), [chart integration](architecture/CHART_DATA_INTEGRATION.md).
- Dầu chuyển sang XLS EIA công bố chính thức khi không có key; Gold/Dow có giới hạn nguồn riêng, US30 CFD không thay cash quote. Xem [data sources](architecture/DATA_SOURCES.md) và [global guide](../human/data/GLOBAL_MARKET_DATA.md), giữ ngày kiểm chứng trong từng mục.
- Khảo sát client/publicAPI FireAnt/CafeF/Simplize/DNSE, phân biệt static code với kết nối thực; SH403 trong lần khảo sát mới. [Báo cáo](../human/data/REFERENCE_WEBSITE_DATA_ARCHITECTURE.md), [registry nghiên cứu](research/reference-websites-api-map.json) không import runtime.
- Bổ sung hướng dẫn Git, sử dụng và vận hành trong human docs, tách khỏi agent instructions. [Mục lục human](../human/README.md).

## 22/11/2026 — Nền tảng Next.js và nguồn public

Chọn App Router/TypeScript, BFF nội bộ, config/contracts tập trung, Binance public thay mock và phân tách human/agent docs. Danh mục local, backend tổ chức chưa có. Tại quyết định ban đầu VN còn unavailable; trạng thái này được bổ sung bằng thử nghiệm có opt-in về sau, xem ADR-002 thay vì áp dụng lại kết luận cũ. [ADR-001](decisions/ADR-001-NEXT-PUBLIC-API.md), [bàn giao Next/API](history/NEXT_API_HANDOFF.md).
