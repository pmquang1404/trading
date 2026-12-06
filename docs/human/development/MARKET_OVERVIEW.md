# Sử dụng trang Thị trường

Trang `/market` dành cho việc quan sát giá và chọn mã. Mặc định mở VNINDEX trong nhóm Chứng khoán Việt Nam.

## Đọc nhanh và chọn mã

- Hàng **Theo dõi nhanh** có VNINDEX, Bitcoin, vàng quốc tế và dầu WTI. Mỗi thẻ ghi đơn vị và kỳ biến động riêng; bấm thẻ để xem chi tiết.
- Chọn nhóm **Chứng khoán Việt Nam / Coin / Vàng, dầu & quốc tế** để đổi danh sách.
- Trên desktop, danh sách mã nằm bên trái: tên mã, giá, biến động khi có, đơn vị và ngôi sao yêu thích. Ô tìm chỉ lọc danh sách đang xem. Bấm mã để thay đồ thị bên phải, không rời trang tổng quan.
- Chọn **Yêu thích** để xem một watchlist đã lưu; dropdown đổi nhóm, ngôi sao luôn thêm/bỏ khỏi nhóm đang chọn. Danh sách trống hoặc tìm không thấy có hướng dẫn rõ.
- Trên điện thoại/tablet, mục **Đang xem / Đổi mã** nằm ngay trước đồ thị. Bấm để mở danh sách, chọn mã xong danh sách thu lại. Có thể dùng Tab/Enter với tìm kiếm, liên kết và nút sao.

## Giá, biểu đồ và phiên giao dịch

Thông tin chi tiết ưu tiên mã/tên, giá, đơn vị, biến động nếu có, trạng thái cập nhật và nút **Phân tích kỹ thuật**. Giá thiếu hiển thị dấu thiếu; giá đã lưu có nhãn Giá cũ. Không dùng màu làm dấu hiệu duy nhất của tăng/giảm.

Biểu đồ tổng quan **mặc định 1 năm ở mọi nhóm**. Có các nút 3 tháng, 1 năm, 5 năm, Toàn bộ. Chọn Toàn bộ để xem đầy đủ lịch sử đang có; mặc định1năm chỉ đổi phần hiển thị, không cắt dữ liệu tải về. Khoảng thời gian dựa vào mốc cuối dữ liệu khả dụng, ngày đầu/cuối nằm trong **Thống kê khoảng giá** sát đồ thị.

Bấm **Thống kê khoảng giá** dưới đồ thị để mở hiệu suất, thấp nhất và cao nhất **trong khoảng đang chọn**. Các mức này tính theo chuỗi giá ngày hiển thị, không phải high/low giao dịch intraday hay mức cực trị OHLC.

Thẻ **Phiên gần nhất đã đóng** ghi rõ ngày, giá mở/đóng, thấp/cao và khối lượng của đúng phiên đó. % cạnh giá đóng so với phiên trước; không gộp với biến động giá mới nhất hoặc24h. Khối lượng có đơn vị CP/coin/tổng hợp phù hợp, không cộng các tài sản khác nhau. Mã không có OHLC không tạo thẻ phiên hoặc bảng nến giả.

Bảng cuối trang giữ **10 phiên đã đóng gần nhất**, ngày mới nhất trước. Thẻ phiên và bảng cùng dùng một kết quả để không lệch nhau hoặc gọi lặp. Dữ liệu lỗi đã bỏ qua có thông báo; không chèn ngày nghỉ hoặc số0 thay dữ liệu thiếu.

Với VNINDEX có thẻ **Định giá**: P/E, P/B theo lần và vốn hóa theo tỷVND. Có trạng thái có thể trễ/lần tải gần nhất. Nút cập nhật tôn trọng cache; không coi thời điểm tải là thời điểm chốt hệ số. [Chi tiết định giá](../data/CAFEF_VALUATION_RESEARCH.md).

## Khi cần tương tác nhiều hơn

Bấm **Phân tích kỹ thuật** để dùng chỉ báo, công cụ vẽ và giá vốn. Trang tổng quan giữ đồ thị ngày chỉ xem, không thu/phóng bằng lăn chuột hoặc bảng công cụ dày đặc.

Nguồn/API/cache/kiến trúc và nhật ký kiểm tra nằm tại **Hướng dẫn & tài liệu → Giới thiệu hệ thống, nguồn dữ liệu và trạng thái kết nối**. Không có nhãn nguồn hoặc thông tin kỹ thuật chen vào thao tác theo dõi giá. Chữ ghi công cần thiết của thư viện được giữ.

## Dành cho developer

Cấu hình trang tại `config/market-overview.ts`: `initialRange=1y` độc lập với mặc định workspace kỹ thuật, `quickInstrumentIds`, thứ tự thị trường, ranges và chu kỳ làm mới. Theme/kích thước ở `config/theme/tokens.json`, breakpoint ở `config/responsive.json`.

`MarketInstrumentPicker/MarketInstrumentList` quản lý chọn mã; `MarketOverviewChart` tải toàn lịch sử rồi lọc range; `useDailySessions` chỉ tải mã đang xem, chia sẻ cho `SessionOverview` và `RecentSessions`. Không đọc iframe hoặc dùng dữ liệu mẫu làm fallback. Hướng dẫn agents nằm riêng ở [spec giao diện](../../agents/design/MARKET_OVERVIEW_SPEC.md).


## Vàng, dầu và Dow Jones

Dầu có giá/lịch sử ngày EIA từ file công khai nếu chưa dùng key REST, cập nhật có độ trễ và ghi đúng ngày. Vàng có giá hiện tại; phần đồ thị dùng biểu đồ vàng tham chiếu do chưa nối API lịch sử có key. Dow chưa có báo giá chỉ số gốc trong app, mở biểu đồ US30 CFD có nhãn phân biệt. Các đồ thị tham chiếu cũng mặc định1năm; không tạo giá/khối lượng/minmax để lấp khoảng trống. [Giải thích và cách kiểm tra](../data/GLOBAL_MARKET_DATA.md).

## Không gian làm việc gọn (05/12/2026)

Chart tổng quan nằm trong phần màn hình còn lại dưới thanh đầu trang. Mã/giá/đơn vị/trạng thái cập nhật và nút Phân tích kỹ thuật ở gần nhau. Với cổ phiếu Việt Nam có bản tin hợp lệ, giá/biến động/khối lượng/thời điểm cùng bản tin hiển thị phía trên chart. Khối lượng bản tin là lũy kế theo bản tin, không phải khối lượng một nến; thời điểm chưa xác nhận được ghi rõ.

Bấm **Xem giao dịch và thông tin mã** để tới phần bên dưới: **Giao dịch gần đây** có bảng10phiên/bản tin; **Thông tin mã** có phiên đóng và định giá khi hỗ trợ. Thống kê mở nổi trên chart để không làm chart co lại. Trên điện thoại/tablet, Đổi mã mở hộp riêng; Escape/Đóng trả về nút mở. Khi xoay ngang, hộp này cũng cho đổi nhóm thị trường. Thẻ tham chiếu trên mobile cuộn ngang; đơn vị và trạng thái giá vẫn nằm ở từng thẻ.
