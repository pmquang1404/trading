# Bàn giao watchlist nhiều nhóm và giá vốn trên chart

Ngày22/11/2026. Phạm vi cá nhân/local, không deploy hoặc đặt lệnh.

## Kết quả

- Watchlist nhiều nhóm: tạo, đổi tên, xóa có xác nhận/khôi phục nhóm vừa xóa, thêm/bỏ mã, lên/xuống và mở chart theo thứ tự. Favorites mặc định được giữ; membership các nhóm độc lập.
- Provider chung cho tất cả screen, đọc document mới nhất trước mutation, storage event cập nhật tab khác. Migration v2array→v3 giữ key cũ, không thay dữ liệu mới lỗi bằng dữ liệu cũ/empty rồi ghi đè.
- QuickWatchlist cạnh chart: picker, quote có đơn vị, mã trước/sau; URL chỉ symbol/list. Picker cũng có ở market/screener.
- Chart API có kiểu nến/line, volume, EMA nhanh/chậm, grid, cost line, tùy chọn đưa cost vào miền tự căn, reset view; style/checkbox lưu local. Khung nến mới khởi tạo theo app config, chưa lưu timeframe/zoom xuyên phiên.
- CostBasis tính Decimal từ holdings cùng instrument/currency; cost0 hợp lệ, khác tiền tệ không vẽ. Chỉ chuyển Number ở chart, có guard overflow/underflow. Price line có tên “Giá vốn của tôi”; giá API hiện tại và nến đã đóng được phân biệt.
- Quote polling chỉ cập nhật overlays/options, không dựng lại chart và reset zoom. Rebuild do đổi style giữ logical range nếu cùng mã/khung.
- Widget TradingView không nhận vốn/vị thế; thẻ cost nằm ngoài iframe, overlay chỉ ở nhánh API. API không nhận payload cá nhân, chỉ instrument/interval.
- Portfolio mở sẵn mã/currency từ chart, có link quay chart. Bỏ số dư local có xác nhận và undo trong trang. mergeOpeningBalance gộp tất cả lots một lần để thêm/khôi phục không nhân đôi số lượng hoặc vốn.

## Kiểm chứng

- PASS check, typecheck và20 unit tests (bao gồm migration, nhóm độc lập/order/restore, Decimal vốn bình quân, currency mismatch, numeric guard, EMA warm-up, preference lỗi và merge nhiều lots).
- Chrome native: tạo nhóm riêng, thêm BTC/ETH, đưa ETH lên đầu, đổi tên nhóm, mở chart đầu nhận ETH thực tế; Mã sau sang BTC đúng. AX link value có lúc còn href cũ sau đổi thứ tự; click thực tế đi đúng route mới.
- Tạo số dư tạm BTC0.001 ở vốn60000 USDT/đơn vị khi danh mục BTC đang trống. Quan sát canvas API có đường ngang “Giá vốn của tôi”60000, thẻ total cost60. Bật EMA20/50, tắt cost line, đổi sang line bằng bàn phím và reset defaults thành công.
- Đã gỡ đúng số dư tạm, quan sát danh mục USDT trở lại trống và BTC chart không còn cost line. Nhóm kiểm tra được soft-delete; vẫn có thể khôi phục nhóm vừa xóa. Nhóm Yêu thích có sẵn/BRENT được giữ nguyên. Không tạo giá thị trường fixture.
- Đã xem desktop và watchlist manager390px trong DevTools; form một cột, controls full width. Chưa chạy toàn bộ device/browser/a11y matrix hoặc công cụ tải nhiều tab.
- Có gián đoạn CUA rồi khôi phục được; cuối cùng đã quan sát các luồng trên. Cảnh báo ColorZilla sửa body cz-shortcut-listen được nhận diện riêng; không suppress hydration toàn cục.
- PASS production build và HTTP: watchlists/personal200, chart BTC/list200, portfolio chọn BTC200, UI lab404; API nến production trả119 nến đóng thật. Test offline không thay cho browser QA.

## File và giới hạn

Config: config/watchlists.ts, config/chart.ts. Domain: watchlists.ts, chart-overlays.ts, chart-preferences.ts, money.ts. Hook/provider và components nằm đúng module hiện tại. Guide human: docs/human/development/WATCHLISTS_CHARTS.md; task/spec ở docs/agents/tasks/WATCHLIST-CHART.md.

LocalStorage chưa sync tài khoản/multi-device hoặc atomic đa writer. Trash chỉ giữ một nhóm; undo số dư chỉ trong phiên trang. Không có ledger trade/fee/corporate-action; giá vốn hiện tại không là lịch sử. Chỉ các mã có OHLC API mới vẽ overlay ứng dụng; VN/vàng/dầu giữ giới hạn nguồn trước đó. Provider/API nguồn không đổi nên không chạy lại toàn bộ verify:api; browser đã dùng nến Binance thật.

Preview server do agent mở được dừng khi bàn giao. Chạy npm run dev, /watchlists/personal và /charts để thử. Không có deploy.
