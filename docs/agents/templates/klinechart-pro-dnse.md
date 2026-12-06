# Khuôn tích hợp thử nghiệm KLineChart Pro – DNSE

Trạng thái 24/11/2026: khuôn khảo sát dưới đây đã được triển khai bằng iframe nội bộ cô lập, Pro0.1.1/core9.8.12. Cách xử lý lifecycle/core API thực tế xem mục Pro v0.9 trong docs/agents/architecture/CHART_DATA_INTEGRATION.md; source tại apps/web/src/chart-engine. Giữ khuôn này cho việc mở rộng adapter, không hiểu “chưa có runtime” là trạng thái hiện tại.

## Nguồn đã kiểm tra

- https://github.com/klinecharts/pro/blob/main/src/types.ts — Datafeed/Period/SymbolInfo/ChartPro.
- https://github.com/klinecharts/pro/blob/main/src/KLineChartPro.tsx — wrapper Solid render vào DOM.
- https://github.com/klinecharts/pro/blob/main/src/ChartProComponent.tsx — tải lịch sử/loadMore, subscribe, resize, core overlays và cleanup.
- https://github.com/klinecharts/pro/blob/main/src/DefaultDatafeed.ts — nguồn mặc định Polygon, không dùng trong app.
- https://github.com/klinecharts/pro/blob/main/package.json — main quan sát có version 0.1.1, core peer >=9.0.0; không suy ra tương thích mọi major mới.
- https://pro.klinecharts.com/en-US/getting-started.html — constructor và CSS dist.
- https://pro.klinecharts.com/en-US/data-access.html — mẫu CustomDatafeed chính thức.

## Ranh giới triển khai

Đề xuất config/chart-engine.ts quản lý engine/feature flag/periods, không rải lựa chọn engine trong screen. Thêm client wrapper và adapter ở components/market/ và lib/domain hoặc lib/client theo trách nhiệm. Không import Solid/Pro ở server render; chỉ khởi tạo sau mount. Import CSS theo quy tắc Next.js hiện hành, nối theme qua token nguồn, không sửa CSS generated.

Chọn cặp phiên bản Pro/core cụ thể rồi khóa dependency/lockfile sau khi kiểm chứng. Pro dựa vào core 9-style API trong source được xem; peer >=9 không chứng minh tương thích major 10. Không tự nâng core mới nhất.

Public ChartPro API hiện có set/getTheme, Styles, Locale, Timezone, Symbol, Period; **không có destroy/dispose/getChart/createOverlay**. Source constructor gọi Solid render nhưng không giữ disposer trả về, dù component bên trong có onCleanup. Trước khi dùng trong React Strict Mode phải bổ sung lifecycle vào wrapper/fork có nguồn gốc/giấy phép rõ ràng; empty DOM không thay cho cleanup listener/core/timer. Cần expose core overlay API có kiểm soát để hiện giá vốn, không truy cập private member bằng any trong production.

## Mapping Datafeed

| Hook của Pro | Adapter dự án |
| --- | --- |
| searchSymbols(search?) | Tìm trong whitelist config/instruments.ts: SSI/VCI/FPT/VNINDEX; không phát sinh upstream search |
| getHistoryKLineData(symbol, period, from, to) | Map symbol về instrumentId, period về 1m/1d; đọc API nội bộ, trả nến đúng khoảng, tăng dần/không trùng |
| subscribe(symbol, period, callback) | Poll nguồn nội bộ dùng cache/backoff hiện có; callback nến mới/cập nhật có cùng timestamp; không tạo timer theo từng render |
| unsubscribe(symbol, period) | Hủy đúng subscription, AbortController và timer; dùng registry/refcount nếu nhiều chart |

KLineData dùng numeric OHLCV và timestamp milliseconds. Pro from/to dùng milliseconds theo luồng source/DefaultDatafeed; DNSE upstream dùng seconds. Contract Candle của app dùng time Unix seconds: timestamp = candle.time ×1000 cho chart, không parse như ISO. Chuyển đơn vị đúng một lần ở mỗi biên. Không áp dụng helper Advanced Charts daily UTC-midnight một cách máy móc cho KLineChart; giữ mốc nguồn, kiểm tra hiển thị ngày trong Asia/Ho_Chi_Minh.

Server hiện chuẩn hóa stock nghìn VND ×1000 và VNINDEX POINT ×1; adapter UI không nhân lại. Number chỉ ở biên vẽ chart. Giữ null turnover; không copy mapping turnover=data.vw trong DefaultDatafeed thành quy tắc của app.

API nội bộ candles hiện chỉ nhận instrumentId/interval, chưa có range. Có thể tải một lần daily đầy đủ rồi cắt khoảng trong adapter có cache coalescing; callback loadMore phải trả rỗng khi hết thật, không trả lại cùng batch vô hạn. Nếu bổ sung from/to endpoint, validate giới hạn + whitelist và cache theo range hợp lý. Không gọi DNSE từ browser.

Minute hiện chỉ có 300 nến gần đây: hết cache không có nghĩa hết lịch sử nguồn. Muốn cuộn sâu cần server range/backfill trước. Daily giữ disclosure omittedBars/omittedDates ngoài chart. Không tạo nến để lấp ngày nghỉ hoặc nến nguồn lỗi.

Hiện API chỉ trả nến đóng; subscribe chỉ có thể đẩy nến đóng mới. Quote phút đang hình thành không đủ OHLCV để dựng nến live. Muốn cập nhật nến đang chạy cần contract provisional riêng và tách đường tính chỉ báo trên nến đóng. Polling không nâng freshness lên LIVE.

Khung ban đầu: { multiplier: 1, timespan: 'minute', text: '1m' } và { multiplier: 1, timespan: 'day', text: '1D' }. Không dùng default periods của mẫu để quảng bá khung chưa hỗ trợ. Giá vốn/drawings giữ local và theo currency; không đưa vào upstream, URL hoặc public save/load demo.

## Gate trước khi thay renderer mặc định

- Typecheck/build Next.js; mount/unmount/Strict Mode không nhân đôi canvas, listener hoặc subscription; đổi mã nhanh không ghi nến mã cũ.
- So sánh bốn mã với cùng CandleResponse: OHLCV, đơn vị, ngày đầu/cuối, chất lượng lịch sử; chỉ báo đủ warm-up và khác biệt cách tính được ghi rõ.
- Kiểm tra loadMore hết dữ liệu, range rỗng, mất mạng/429, phục hồi và event cũ; không xóa chart khỏe vì polling lỗi.
- Kiểm tra giá vốn local, quyền riêng tư, lưu drawings với schema/version riêng; không ghi đè storage hiện tại.
- Browser desktop/tablet/mobile: toolbar không tràn, touch/zoom, canvas resize khi sidebar đóng/mở, dialog focus/keyboard và language Việt.
- Kiểm tra lưu/restore layout/indicator/drawings thực sự có API trước khi hứa tính năng; chưa có hook thì ghi cần mở rộng.

Bảng quote/seasonality trong ảnh không phải thành phần đã xác minh của Pro. Reuse watchlist, quote và screener của app; không nhầm indicator filter với screener nhiều mã. Chỉ báo cáo “đã tích hợp” sau khi source thật được tải và quan sát trong browser.
