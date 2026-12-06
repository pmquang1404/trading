# Task WATCHLIST-CHART — nhóm yêu thích và giá vốn trên chart

## Kết quả cần đạt

Người dùng cá nhân tạo nhiều nhóm mã, mở chart nhanh mà không tìm lại mã; xem giá vốn từ số dư thực đã nhập. Runtime dùng API có thật, không tạo vị thế sẵn.

## Phạm vi

- Config: config/watchlists.ts, config/chart.ts, app config.
- Domain: watchlists, chart-overlays, chart-preferences; hook localStorage và đồng bộ.
- UI: WatchlistProvider/Picker, QuickWatchlist, WatchlistScreen, ChartScreen, MarketChart/InstrumentChart/CostBasisCard; picker trên bảng thị trường/bộ lọc.
- Portfolio: mở đúng mã/đồng tiền từ chart; bỏ số dư đầu kỳ local có xác nhận để sửa sai số dư, không là lệnh bán.
- Skills đọc: trading-ui, trading-portfolio, trading-data. Không thay provider, không cấp quyền tổ chức/đặt lệnh.

## Screen spec

| Vùng | Hành vi | Responsive |
| --- | --- | --- |
| Watchlist manager | Tạo/đổi tên/xóa nhóm, tìm và thêm mã, sắp xếp lên/xuống | Form wrap, màn nhỏ thành một cột |
| Chart nhanh | Picker, mã trước/sau, giá API, link theo symbol/list | Pane bên phải desktop; xuống dưới trên mobile |
| Chart API | Nến/đường, volume, EMA, grid, cost line, tự căn | Dùng token height và media aliases sẵn |
| Giá vốn | Tổng remainingCost / tổng quantity, đúng instrument/currency | Text exact ở thẻ cạnh chart; đồ thị dùng Number có guard |

State URL chỉ gồm symbol và list ID; tên nhóm, vị thế, giá vốn không đưa vào URL. Watchlist version3 có migration từ array version2, giữ nguyên key cũ. Trạng thái loading/empty/corrupt/quota phải đọc được; không ghi đè dữ liệu sai cấu trúc. Chỉ báo dùng nến đã đóng của khung đang xem; score ngày của app vẫn là1D riêng.

## Acceptance

- Nhóm Crypto có BTC/ETH không thay membership của nhóm Yêu thích/VN.
- Mã trước/sau và link nhóm giữ thứ tự; mã thiếu feed vẫn mở trạng thái thật, không đưa giá0.
- Hai vị thế cùng mã vốn200 +390, số lượng2+3 cho bình quân118; khác currency không vẽ.
- Cost line có nhãn và bật/tắt; đổi mã không giữ cost line của mã trước. Xóa vị thế thì không còn đường giá vốn đó.
- Widget TradingView giữ thẻ cost riêng, không nhận giá vốn qua props/script/network. Chỉ chart API có overlay do ứng dụng kiểm soát.
- Cài đặt chart lưu local; dữ liệu hỏng giữ nguyên, không reset im lặng.
- Kiểm tra keyboard, desktop/mobile, chuẩn hóa watchlists/Decimal, typecheck/build. Kết quả thực tế ghi riêng trong handoff.
