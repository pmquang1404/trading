# Watchlist yêu thích và giá vốn trên chart

## Tạo nhóm và mở chart nhanh

Mở `/watchlists/personal`, nhập tên nhóm và bấm **Tạo danh sách**. Chọn nhóm đang dùng bằng dropdown; tìm mã hoặc tên tài sản rồi bấm **Thêm**. Có thể đặt nhiều nhóm như Crypto, Cổ phiếu VN, Vàng/Dầu; mỗi mã có thể thuộc nhiều nhóm độc lập.

- Bấm tên mã hoặc **Mở chart trong danh sách** để vào chart.
- Cột trái của `/charts` có bộ chọn Việt Nam / Mỹ / Forex / Coin / Hàng hóa / Yêu thích. Chỉ nhóm đang chọn có danh sách mã; ô tìm kiếm lọc trong nhóm đó. Bấm Yêu thích để chọn danh sách đã lưu. Trên điện thoại, bấm **Chọn mã** để mở menu; chọn mã xong menu tự đóng. Việt Nam có dữ liệu hỗ trợ mở Phân tích, nhóm khác mở Biểu đồ.
- Dùng **Lên/Xuống** ở trang quản lý để đổi thứ tự. Các nút dùng được bằng Tab/Enter.
- Nút sao trên bảng giá và trang chart thêm/bỏ mã trong **nhóm đang chọn**, không phải tất cả nhóm.
- Đổi tên nhóm không thay đổi mã bên trong. Xóa nhóm cần xác nhận; nhóm vừa xóa có nút khôi phục. Chỉ giữ một nhóm vừa xóa gần nhất. Nhóm mặc định không được xóa.

Giới hạn ban đầu:12 nhóm, tên40 ký tự, tối đa100 mã/nhóm trong tập mã ứng dụng hỗ trợ. Watchlist cũ được chuyển sang nhóm Yêu thích, giữ lại bản lưu cũ. Dữ liệu đang lưu sai cấu trúc không bị ghi đè.

Watchlist nằm trong localStorage của origin trình duyệt, có đồng bộ thay đổi giữa các tab cùng origin. Chưa đồng bộ giữa máy hoặc tài khoản. Chart TradingView hoạt động độc lập với API định giá danh mục. Mã bị TradingView giới hạn nhúng có nút mở chart trực tiếp và nút thử nhúng lại.

## Đưa giá vốn lên chart

1. Mở chart tài sản, mở mục **Vị thế của tôi**, chọn **Mở danh mục [mã]** trong thẻ Giá vốn của tôi.
2. Nhập số lượng và giá vốn mỗi đơn vị của số dư đầu kỳ. Link từ chart chọn sẵn mã và VND/USDT phù hợp.
3. Mở lại **Xem chart & giá vốn**, chọn **Phân tích**. Đường ngang “Giá vốn của tôi” lấy từ danh mục local.

Giá vốn bình quân = tổng vốn còn lại / tổng số lượng của **đúng instrumentId và currency**. Ví dụ hai vị thế có vốn200 và390, lượng2 và3 thì bình quân118. Phép tính dùng Decimal; Number chỉ dùng tại ranh giới thư viện đồ thị. Vị thế khác đồng tiền không được quy đổi ngầm để vẽ đường.

Đường là giá vốn **hiện tại**, không có nghĩa bạn đã sở hữu mã trong toàn bộ lịch sử chart. Số dư đầu kỳ chưa phải sổ giao dịch đầy đủ. Không tính thêm phí, giao dịch đã chốt hoặc lịch sử trước đó ngoài số vốn bạn đã nhập.

Có thể bỏ số dư nhập nhầm bằng **Bỏ số dư**, xác nhận ở bảng danh mục; đó không phải lệnh bán. Sau khi bỏ, có thể khôi phục số dư đó trước khi rời trang. Chart không còn vị thế sẽ bỏ đường giá vốn tương ứng.

## Những gì custom được

| Tùy chỉnh chart API | Hành vi |
| --- | --- |
| 1H/4H/1D | Nến thật đã đóng từ API; khung mới tải nến tương ứng |
| Nến / Đường giá đóng cửa | Đổi cách vẽ cùng tập dữ liệu |
| Volume | Bật/tắt thanh khối lượng |
| EMA20/EMA50 | Bật/tắt đường EMA của **khung đang xem**, đủ warm-up mới có điểm |
| Lưới | Bật/tắt lưới chart |
| Đường giá vốn | Bật/tắt đường từ vị thế cá nhân |
| Gồm giá vốn khi tự căn | Cho mức giá vốn nằm trong miền tự căn; tắt nếu mức đó làm chart bị nén |
| Căn lại chart | Đưa vùng xem về toàn bộ lịch sử tải và bật tự căn trục giá |

Kiểu biểu đồ và các checkbox lưu trên thiết bị; dùng **Khôi phục tùy chỉnh** để về mặc định. Khung thời gian khởi tạo theo config/app.ts khi mở một chart mới. Kéo/zoom được thư viện hỗ trợ; khi đổi tùy chỉnh không thay khung, ứng dụng cố giữ vùng thời gian đang xem. Đường “Giá API” là báo giá hiện tại, khác giá nến cuối đã đóng.

## Giới hạn theo nguồn chart

**Chart API/Lightweight Charts** do ứng dụng quản lý, nên vẽ được giá vốn, EMA và các lớp dữ liệu riêng. Hiện có nến API cho crypto đã kết nối. Giá vốn cũng xuất hiện trên chart API ở trang thị trường khi có vị thế phù hợp.

**Widget TradingView miễn phí** có toolbar để thao tác trong widget, nhưng tích hợp hiện tại không có API để ứng dụng vẽ hoặc lưu đường giá vốn cá nhân lên iframe. Thẻ giá vốn nằm trong mục chi tiết bên dưới chart; không gửi giá vốn/vị thế cho TradingView. Không nhầm widget nhúng với sản phẩm Advanced Charts có cơ chế tích hợp riêng.

Vàng/dầu hoặc VN chưa có OHLC API phù hợp sẽ chưa có cost overlay của ứng dụng. Chart dầu CFD khác giá spot EIA; không ghép giá vốn spot lên chart CFD. Mã mở chart bên ngoài cũng không mang giá vốn trong URL.

## Chỗ custom cho dev

- [config/watchlists.ts](../../../config/watchlists.ts): tên mặc định, giới hạn, key lưu trữ/migration.
- [config/chart.ts](../../../config/chart.ts): nhóm tài sản cột trái, chế độ mở mặc định, cấu hình widget, kiểu chart API/checkbox và key preferences.
- [config/market-data.ts](../../../config/market-data.ts): khung nến, chu kỳ EMA; đổi rule phải cập nhật version khi tác động tín hiệu.
- [config/theme/tokens.json](../../../config/theme/tokens.json): height/màu semantic; cost line dùng focus, EMA dùng accent/info.
- [Responsive](RESPONSIVE.md): breakpoint và format theo thiết bị.

## Các mã chỉ số đã kiểm tra trên widget

Ngày 22/11/2026, thử nhúng thực tế `DJ:DJI`, `HOSE:VNINDEX`, `HOSE:SSI`: TradingView báo mã chỉ có trên TradingView. [FAQ chính thức](https://www.tradingview.com/widget-docs/faq/data/) giải thích đây là giới hạn hiển thị trong widget, không phải yêu cầu API khác. VN-Index/SSI có nút mở trực tiếp; **Thử nhúng tại đây** cho phép kiểm tra lại nếu khả năng nguồn thay đổi.

Dow Jones dùng `FX:US30` (nguồn FXCM), cùng công cụ CFD như trang tham khảo. Giao diện ghi rõ khác chỉ số gốc `DJ:DJI`; API quote của chỉ số gốc vẫn thiếu, không dùng CFD để định giá thay. Vàng `OANDA:XAUUSD`, dầu `TVC:USOIL/UKOIL`, crypto `BINANCE:*` dùng feed riêng của widget.

Nhóm Chứng khoán Việt Nam gồm SSI/VCI/FPT/VNINDEX, mặc định API1D toàn lịch sử nguồn; bấm1 phút để xem gần phiên hiện tại. Xem [DNSE & TradingView](../data/DNSE_TRADINGVIEW_GUIDE.md) cho độ phủ ngày đầu/đơn vị và cách nhúng.
