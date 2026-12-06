# Bàn giao bố cục viewport — 05/12/2026

## Kết quả công việc

Task VIEWPORT-2026-12-05, agent tích hợp chính, giai đoạn cá nhân. Người dùng cần chart vừa màn hình, đọc giá và thông tin chính ngay, tác vụ thường dùng gần chart. Không giao song song hoặc đổi provider trong task.

- AppShell: shell flex100dvh theo header thực, main đo content-box cho Market; không page-scroll chart kỹ thuật.
- MarketScreen: stage gồm thẻ tham chiếu/category/chọn mã/giá/chart; thông tin giao dịch và định giá ở phần dưới. Thống kê khoảng giá mở overlay; trend ngày chuyển sang Thông tin mã.
- MarketInstrumentList: native dialog dưới1200px, có liên kết nhóm, Escape/đóng/chọn mã trả focus. Thẻ benchmark mobile cuộn ngang giữ đơn vị/độ mới.
- MarketOverviewChart: canvas flex; resize tự fit lại khoảng đang chọn, mặc định1năm; disclosure giữ số liệu và cảnh báo ngày bị loại.
- useStockTrading/StockTradingSummary: chia sẻ một selected-stock request/poll cho headline và chi tiết. Giá/change/volume/asOf cùng response; lỗi dùng nguyên headlineQuote, không ghép volume snapshot. Không đưa snapshot vào NAV.
- ChartScreen/ProChart: VN bỏ thanh một chế độ dư; tablet/short dùng dialog, vị thế có tóm tắt giá vốn local, lịch sử nến gọn khi thấp. Không gửi vốn thêm lên mạng.
- UI PageHeading description thành tùy chọn; CSS nguồn application.css. Cấu hình responsive.compactHeight600/profile laptop-low/mobile-landscape, theme font-panel-title/topbar-compact/market-compact-actions và module map. Đầu ra CSS/chart assets sinh bằng script.

## Hợp đồng và ghi nhận hệ thống

API/contract/server provider/cache/env/localStorage không đổi, không migration hoặc ADR mới. UI không đọc iframe, không thêm mock/holdings. API vẫn nội bộ và giữ timestamp/missing/stale/units; widgets giữ attribution. Human guides Market/Responsive tách agent architecture/spec. CURRENT_STATE/CHANGELOG có entry05/12; kết quả API27/11 không được đổi ngày.

## Kiểm chứng thực tế

| Gate mới05/12 | Kết quả |
| --- | --- |
| `npm test` | PASS70 domain tests |
| `npm run typecheck` | PASS |
| `npm run build` | PASS gồm sinh tokens/local chart assets và TypeScript |
| `npm run check` | PASS; link/config/token/import boundaries, chạy lại sau bàn giao |
| Production HTTP | Market/Charts/Docs200; hai screen dùng initial Suspense shell nên không đòi stage có trong HTML ban đầu |
| Production browser | Market và Charts hydrate/render stage thật trên1366×768; không consoleerror quan sát được |
| Browser tương tác | Market dialog chọnFPT/Escape/focus, emptyfavorites, anchor+nút nội dung; chart vị thế overlay Escape/focus; history disclosure ngắn mở được |

Các số sau đo DOM trong CUA, không suy từ CSS; chiều cao là vùng canvas/container gồm các thành phần của renderer, không đồng nghĩa chiều cao nến riêng:

| Viewport | Market canvas cao | Mép dưới market stage | Pro iframe cao | Main kỹ thuật clientHeight/scrollHeight |
| --- | --- | --- | --- | --- |
| 1366×768 | 252,5px | 756px | 435px | 696/696px |
| 390×844 | 202,5px | 836px | 496px | 780/780px |
| 768×1024 | 365px | 1012px | 652px | 952/952px |
| 844×390 | 102,5px | 378px | 133,5px | 342/342px |

Không có pageoverflow ngang ở bốn profile. Đã thấy loading/missing ban đầu, lịch sử thật, snapshot cũ, favorite trống và chưa có vị thế. Không tạo dữ liệu cá nhân để minh họa. Proof `artifacts/local/viewport-layout-2026-12-05.json` ignored, có thể thiếu sau clone. Không coi kiểm tra UI là xác minh realtime/quota.

## Giới hạn và tiếp nhận

- Chưa thử thiết bị thật, bàn phím ảo, zoom chữ200%, toàn bộ công cụ vẽ/chỉ báo/export hoặc widget nhóm khác. Màn hình ngang thấp có ít không gian vẽ thực, dù canvas không bị đẩy ra ngoài viewport.
- Fullscreen làm tăng vùng chart trong IAB; thao tác thoát chưa xác minh chắc, reload khôi phục layout thường. Cần kiểm tra lại trong trình duyệt người dùng trước khi nghiệm thu fullscreen, không ghi PASS cho riêng lối thoát.
- Tôn trọng chiều cao header thực; không khôi phục trừ header cố định/min-height standalone vào workspace. Giữ native dialog và label đơn vị/độ mới khi custom.
- Server development3000 có sẵn được giữ nguyên; server production3139 do task mở đã dừng. Không deploy, commit hoặc push.
