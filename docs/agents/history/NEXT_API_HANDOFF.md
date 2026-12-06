# Handoff v0.2 — Next.js và public API

Ngày kiểm chứng: 22-11-2026. Giai đoạn: cá nhân, chạy local; chưa triển khai thương mại.

## Kết quả

- Runtime chuyển từ prototype sang Next.js App Router ở `apps/web/`. Prototype và test cũ nằm trong `archive/`, không được import vào app.
- Tách `docs/human/` cho người đọc/dev và `docs/agents/` cho kiến trúc, task, template, gate. Bốn skill portable đã cập nhật đường dẫn; chưa cài toàn cục.
- Nguồn cấu hình ở `config/`: token, app, navigation, instruments, provider/cache/polling/chỉ báo, feature flags, screener presets và architecture map.
- `/dev/ui` có palette, control/state và khung chart; chỉnh chỉ tác động preview, xuất JSON patch để ghép vào token gốc. Production trả 404 cho trang này.
- API server chuẩn hóa 6 cặp Binance spot có giá thật; 8 mã VN là metadata với giá null/UNAVAILABLE. Không cần key cho nguồn Binance đang dùng.
- Chart API dùng Lightweight Charts, tách khỏi widget TradingView chính thức. Widget crypto đã hiển thị được; VN chưa mở capability.
- Danh mục/watchlist khởi tạo trống. Người dùng nhập số dư đầu kỳ và cash; lưu trên thiết bị. Không có đăng nhập, backend tổ chức hoặc sổ giao dịch hoàn chỉnh.

## Hợp đồng và sửa lỗi quan trọng

- Tiền là decimal string, USDT tách VND/USD, turnover chỉ cộng cùng quote currency. Giá thiếu không đổi thành 0.
- Chỉ báo từ nến ngày đã đóng, có analysisAsOf/version/reasons. Signal dùng emaFast/emaSlow/rsi và periods, theo chu kỳ thực trong config; điểm kỹ thuật không phải xác suất dự báo.
- 429/418: Retry-After tính từ lúc nhận response; các response đồng thời không được rút ngắn cooldown hiện tại.
- Mất kết nối browser: xóa analytics ngay, đánh dấu giá cũ; hết staleMaxAgeMs từ receivedAt ban đầu thì xóa giá. Kiểm tra lại khi polling và khi tab hiện trở lại.
- Suspense bao cả provider và consumer để response cache nhanh không cập nhật context trước khi subtree hydrate. Không dùng suppressHydrationWarning để che lệch số liệu.
- Lightweight Charts dùng autoSize tích hợp; bỏ ResizeObserver/resize trùng. Bỏ smooth-scroll toàn trang để tránh cảnh báo chuyển route.
- Chọn TradingView rồi đổi sang mã VN sẽ chuyển về tab API theo capability, không chỉ disable nút.

## Kiểm chứng

| Gate | Kết quả quan sát |
| --- | --- |
| project check | Cấu trúc, link nội bộ, config/schema/token, contrast, routes, skills và ranh giới runtime đạt |
| production build/HTTP | Build đạt; /market200, /dev/ui404, API production nhận14/6/8; ID danh mục/watchlist lạ có not-found UI + noindex (streaming HTTP200 theo Next.js) |
| typecheck và unit test | TypeScript đạt; 11 test offline đạt, gồm decimal/null/currency, mapping response thật, nến đóng, rule, cache, cooldown và giá hết hạn |
| skill validator | Cả 4 gói đạt quick_validate.py của skill-creator |
| gọi public API thật | verify:api nhận 6 quote và 119 nến ngày đã đóng; proof local ở artifacts/local/live-api-proof.json |
| API Next | /api/market nhận total14/available6/unavailable8; nến VN trả unavailable; mã/interval ngoài whitelist trả400 |
| browser | Chrome native: chart API 1D/1H, widget BTC, đổi từ widget sang FPT, tìm mã, trạng thái thiếu nguồn VN, danh mục trống, UI lab chỉnh/reset height |
| responsive | Đã xem desktop, 1024px và 390px; menu mobile mở/điều hướng được, chart tự co theo vùng |
| hydration | Lỗi metric 0/0 → 6/6 lúc hydrate đã sửa; tải lại ở mobile rồi desktop không còn lỗi đó |

Ảnh QA được quan sát qua CUA, không lưu ảnh vào repo. Có lần extension ColorZilla thêm thuộc tính `cz-shortcut-listen` vào body gây cảnh báo hydration riêng; không sửa cấu hình extension của người dùng và không che cảnh báo toàn cục.

## Giới hạn và đầu việc tiếp

1. Chưa xác minh được nguồn VN chính thức, công khai, không cần khóa. Chỉ bổ sung adapter khi có contract/quyền dùng rõ; không thay bằng endpoint nội bộ website tham khảo.
2. Giá API polling 20 giây ở tab hiện, chưa có streaming tick. Chart API nến đóng tải khi mở/đổi mã/khung, chưa có stream nến; widget TradingView có feed và nhịp cập nhật riêng.
3. Cache nằm trong process, chưa chia sẻ giữa nhiều instance. Scale cần cache/queue/quota chung; không tăng universe bằng gọi vô hạn mỗi trình duyệt.
4. Cá nhân lưu local, chưa sync đa thiết bị. Tổ chức còn cần auth, tenant isolation, role ở server, PostgreSQL, audit và ledger.
5. Quyền phân phối/hiển thị thương mại, SLA, quota và thị trường phù hợp phải kiểm chứng lại trước giai đoạn thương mại; public access không tự xác nhận quyền này.
6. Browser QA kiểm tra các luồng nêu trên; chưa làm ma trận toàn bộ màn hình/browser, accessibility audit hay tải lớn.

Preview server do agent mở đã dừng sau QA. Chạy `npm run dev` để mở lại localhost:3000. Build/check cuối cùng đều đạt; không có deploy/remote Git được tạo.
