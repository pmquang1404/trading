# Hướng dẫn sử dụng SÓNG — từ lần đầu đến sử dụng nâng cao

**Cập nhật05/12/2026:** Trang vào hiện là **Danh mục của tôi**, có tổng quan, chart giá vốn và form số dư dạng hộp. Xem [hướng dẫn luồng mới](PORTFOLIO_HOME.md) trước các mô tả màn hình cũ bên dưới. Các phần còn lại về dữ liệu/thị trường/cài đặt vẫn áp dụng theo khả năng được nêu.

Cập nhật: 24/11/2026. Dành cho người quan sát thị trường, quản lý danh mục cá nhân và người cần hiểu rõ giới hạn dữ liệu. Hướng dẫn cài app ở [INSTALL_FROM_GIT](../development/INSTALL_FROM_GIT.md); developer đọc thêm [DEVELOPER_OPERATIONS](../development/DEVELOPER_OPERATIONS.md).

Tài liệu mô tả phiên bản source hiện tại. Tên nút có thể khác ở bản dịch hoặc phiên bản chart engine khác; khi thay engine cần cập nhật manual, không suy từ tính năng của TradingView website sang tính năng đã có trong app.

## Mục lục

1. [App làm được gì?](#1-app-làm-được-gì)
2. [Bắt đầu trong15 phút](#2-bắt-đầu-trong15-phút)
3. [Đọc đúng các thuật ngữ](#3-đọc-đúng-các-thuật-ngữ)
4. [Trang Thị trường](#4-trang-thị-trường)
5. [Danh sách yêu thích/watchlist](#5-danh-sách-yêu-thíchwatchlist)
6. [Biểu đồ kỹ thuật](#6-biểu-đồ-kỹ-thuật)
7. [Danh mục đầu tư và giá vốn](#7-danh-mục-đầu-tư-và-giá-vốn)
8. [Bộ lọc tài sản](#8-bộ-lọc-tài-sản)
9. [Cài đặt và thư viện tài liệu](#9-cài-đặt-và-thư-viện-tài-liệu)
10. [Màn hình nhỏ, bàn phím và khả năng truy cập](#10-màn-hình-nhỏ-bàn-phím-và-khả-năng-truy-cập)
11. [Dữ liệu cá nhân và sao lưu](#11-dữ-liệu-cá-nhân-và-sao-lưu)
12. [Quy trình cho người dùng có kinh nghiệm](#12-quy-trình-cho-người-dùng-có-kinh-nghiệm)
13. [Câu hỏi thường gặp](#13-câu-hỏi-thường-gặp)
14. [Bài thực hành và tự kiểm tra](#14-bài-thực-hành-và-tự-kiểm-tra)

## 1. App làm được gì?

SÓNG là không gian quan sát giá, lịch sử, biểu đồ và vị thế bạn tự nhập. Các màn hình đầu tư không chen endpoint/API/providerID vào thao tác hằng ngày; chi tiết kỹ thuật nằm ở Tài liệu.

| Có trong phiên bản này | Giới hạn cần hiểu |
| --- | --- |
| Giá/lịch sử crypto và10 mã Việt Nam cấu hình | Chưa là bảng giá toàn thị trường |
| Giá vàng, dầu theo ngày và biểu đồ tham chiếu | Nguồn và công cụ tài chính có thể khác nhau |
| P/E/P/B/vốn hóa VNINDEX thử nghiệm | Không phải định giá hợp lý hoặc dự báo chắc chắn |
| Watchlist nhiều nhóm, sao, sắp xếp | Lưu trên trình duyệt, chưa đồng bộ tài khoản |
| Biểu đồ VN với chỉ báo/vẽ/mức giá | Chưa có Pine Script hoặc đặt lệnh |
| Nhập lượng đang nắm giữ, tiền mặt, giá vốn | Là số dư đầu kỳ; chưa phải sổ giao dịch đầy đủ |
| Tổng giá trị và lãi/lỗ chưa thực hiện | Có thể chưa đầy đủ khi thiếu giá |
| Bộ lọc theo quy tắc trên universe đang có | Không sàng lọc mọi cổ phiếu trên các sàn |

Chưa có: tài khoản đăng nhập app, đồng bộ broker, nạp/rút tiền, đặt/hủy lệnh, quản lý thành viên tổ chức, sổ phí/thuế/corporate actions hoàn chỉnh, đồng bộ đa thiết bị, cảnh báo chạy nền khi đóng app, hệ thống ML dự báo đã triển khai. Mục Không gian nhóm là giới thiệu điều kiện mở rộng, không phải workspace nhiều người đang hoạt động.

## 2. Bắt đầu trong15 phút

### Bước1 — xác định bản app đang mở

- Nếu app do người khác vận hành: mở đúng URL họ cung cấp, không cần cài Node.js để sử dụng.
- Nếu chạy trên máy cá nhân: hoàn thành guide cài đặt, mở `http://127.0.0.1:3000/market`.
- Chờ dữ liệu tải xong; ban đầu danh mục và watchlist trống là đúng.
- Không có bước đăng nhập app. Nếu bạn cần feed Việt Nam nhưng thấy thiếu, người chạy server cần bật cấu hình; thao tác trên watchlist không tự bật nguồn.

### Bước2 — quan sát thị trường

1. Mở Thị trường.
2. Chọn Chứng khoán Việt Nam.
3. Chọn FPT trong danh sách; trên màn hình nhỏ mở Đổi mã.
4. Đọc giá/đơn vị/trạng thái/thời gian trước khi so sánh biến động.
5. Giữ khoảng1 năm mặc định, rồi thử3 tháng và Toàn bộ.
6. Xem thẻ Phiên gần nhất đã đóng và ngày của phiên.

### Bước3 — lưu mã yêu thích

1. Bấm sao cạnh FPT.
2. Mở Danh sách theo dõi; mã được thêm vào nhóm đang chọn, thường ban đầu là Yêu thích.
3. Tạo một nhóm như “Theo dõi VN”, thêm SSI và HPG.
4. Bấm tên mã để mở chart trong ngữ cảnh danh sách đó.

### Bước4 — thử biểu đồ kỹ thuật

1. Bấm Phân tích kỹ thuật.
2. Quan sát khung1 ngày; chọn1 năm.
3. Thêm một chỉ báo như EMA hoặc RSI, chưa cần bật nhiều chỉ báo cùng lúc.
4. Dùng công cụ vẽ một đường xu hướng; thử bỏ đường vừa vẽ bằng công cụ của chart.
5. Mở Hướng dẫn nếu chưa rõ biểu tượng. Bản vẽ là ghi chú local, không làm phát sinh giao dịch.

### Bước5 — nhập một vị thế thật của bạn nếu cần

Chỉ nhập khi muốn theo dõi danh mục cá nhân. Xem mục7 để tránh nhầm giá mỗi đơn vị với tổng vốn. App không tự thêm số dư ví dụ và không liên kết tài khoản chứng khoán.

## 3. Đọc đúng các thuật ngữ

| Thuật ngữ | Cách hiểu trong app |
| --- | --- |
| Giá hiện tại | Giá mới nhất app nhận được, có thể có độ trễ |
| Mở/cao/thấp/đóng | OHLC của một nến hoặc phiên có ngày/khung cụ thể |
| Nến đã đóng | Khoảng thời gian của nến đã kết thúc theo quy tắc adapter |
| Khối lượng | Số lượng giao dịch theo đơn vị ghi kèm, không phải giá trị tiền |
| Biến động24h | Cửa sổ24 giờ của crypto, không phải lãi/lỗ danh mục |
| Kỳ trước/phiên trước | So với quan sát hợp lệ trước đó, không mặc định là ngày lịch hôm qua |
| Hiệu suất trong khoảng | So giá đầu/cuối khoảng lịch sử đang chọn |
| Giá vốn bình quân | Tổng vốn còn lại chia tổng lượng cùng mã và đồng tiền |
| Lãi/lỗ chưa thực hiện | Giá trị vị thế theo giá tham chiếu hiện tại trừ vốn còn lại |
| NAV/Tổng tài sản | Tiền mặt và giá trị các vị thế cùng đồng tiền, chỉ đầy đủ khi đủ giá |
| RVOL ngày | Khối lượng ngày đã đóng so với nền các ngày trước theo cấu hình |
| Điểm kỹ thuật | Điểm quy tắc, không phải xác suất giá tăng |
| P/E, P/B | Hệ số theo lần; cần hiểu phương pháp/ngày dữ liệu mới so sánh được |
| CFD | Công cụ phái sinh tham chiếu, khác chỉ số tiền mặt hoặc giá hàng hóa giao ngay |

### 3.1 Đơn vị và cách nhập số

- Giá cổ phiếu Việt Nam trong app là **VND**, không phải nghìnVND. Nhập giá vốn50000 khi giá vốn là50.000 đồng/cổ phiếu.
- VNINDEX tính bằng **điểm**, không nhập như cổ phiếu trong danh mục.
- Crypto trong app dùng **USDT**; USDT không tự được coi là USD hay VND.
- Vàng là USD/troy ounce, không phải lượng/chỉ vàng SJC.
- Dầu EIA là USD/thùng theo ngày; biểu đồ dầu CFD có thể khác giá này.
- Ô nhập sử dụng dấu chấm thập phân, không phân cách hàng nghìn: `0.01`, `100`, `50000`. Không nhập `50,000` hoặc `50.000` với ý nghĩa50 nghìn; `50.000` là số50 theo dạng thập phân.
- Khi hiển thị, app có thể dùng dấu chấm ngăn nghìn và dấu phẩy thập phân theo locale Việt Nam. Định dạng hiển thị khác quy tắc nhập liệu.

### 3.2 Nhãn trạng thái

| Nhãn thường gặp | Bạn nên đọc thế nào? |
| --- | --- |
| Giá trực tiếp/đang cập nhật | Không tự suy thành tick theo từng lệnh; xem loại dữ liệu và timestamp |
| Có thể trễ/Dữ liệu trễ | Có dữ liệu nhưng chưa cam kết realtime |
| Giá theo ngày | Giá quan sát theo ngày, có thể công bố sau ngày giao dịch |
| Giá cũ | Đang giữ bản nhận thành công trước khi kết nối gián đoạn |
| Chưa có giá/dấu thiếu | Không có giá hợp lệ; không có nghĩa giá bằng0 |
| Chưa rõ phiên | Adapter chưa xác minh OPEN/CLOSED; không đoán từ đồng hồ |
| Tổng tài sản chưa đầy đủ | Một phần vị thế thiếu giá/khác điều kiện định giá |

Thời điểm nhận dữ liệu khác thời điểm giao dịch hoặc chốt hệ số. Nút Cập nhật có thể trả lại giá không đổi vì cache hoặc vì chưa có giao dịch mới.

## 4. Trang Thị trường

### 4.1 Bố cục

1. **Theo dõi nhanh:** bốn mốc tham chiếu VNINDEX, Bitcoin, vàng và WTI. Không cộng các giá/khối lượng khác đơn vị này thành một chỉ số tổng.
2. **Chọn thị trường:** Việt Nam, Coin, Vàng/dầu/quốc tế.
3. **Danh sách mã:** trên desktop nằm trái, có tìm kiếm và Yêu thích. Giá/biến động dễ so sánh; mã đang chọn được đánh dấu.
4. **Chi tiết mã:** giá, trạng thái, thời gian, nút Phân tích kỹ thuật, đồ thị và thống kê.
5. **Phiên gần nhất/định giá:** bên dưới đồ thị, không trộn với báo giá mới nhất.
6. **Bảng10 phiên:** phía dưới cho mã có OHLC hỗ trợ.

Danh sách đang có10 ID Việt Nam: VNINDEX, SSI, VCI, FPT, HPG, MWG, VCB, PVS, VNM, ACV. Đây là catalog của app, không phải mọi mã Việt Nam.

### 4.2 Chọn khoảng thời gian

Trang tổng quan luôn mặc định **1 năm ở mọi nhóm**. Đổi mã sẽ về mặc định này. Các lựa chọn3 tháng/1 năm/5 năm/Toàn bộ chỉ thay khoảng xem; dữ liệu lịch sử khả dụng vẫn được tải đầy đủ.

Khoảng1 năm tính ngược từ mốc cuối dữ liệu đang có. Nếu nguồn công bố trễ, ngày cuối có thể không phải hôm nay. Đọc ngày đầu/cuối bên dưới đồ thị.

“Thấp nhất/Cao nhất trong khoảng” dựa trên chuỗi giá ngày hiển thị, thường là close hoặc observation; không phải high/low intraday của từng phiên. Thẻ phiên OHLC là phần khác có nhãn rõ.

### 4.3 Phiên đã đóng và bảng lịch sử

Thẻ Phiên gần nhất đã đóng có ngày, close/change-vs-previous, open, low/high và volume. Tỷ lệ cạnh close chỉ áp cho phiên ghi trên thẻ, không thay đổi giá đầu trang thành giá của ngày đó.

Bảng10 phiên mới nhất trước có thể bỏ qua ngày nghỉ và bản ghi lỗi. Nếu nguồn chỉ có ít phiên hợp lệ thì không tự tạo thêm cho đủ10. VNINDEX ghi volume tổng hợp, chưa gọi đó là số cổ phiếu.

### 4.4 P/E/P/B VNINDEX

Khi chọn VNINDEX và nguồn định giá đã bật, app có P/E/P/B và vốn hóa theo tỷVND. Hệ số có thể trễ, chưa có timestamp riêng/phương pháp đủ rõ trong payload hiện tại. Lần tải gần nhất không phải ngày chốt hệ số.

Nút cập nhật định giá tôn trọng cache30 phút. Khi lỗi có thể giữ bản đã lưu trong thời hạn, sau đó để thiếu. Không suy “P/E thấp” thành kết luận định giá chắc chắn hoặc một dự báo tăng điểm của app.

### 4.5 Vàng, dầu và Dow

- Vàng có quote hiện tại; đồ thị tổng quan là chart tham chiếu độc lập. Giá trên hai phần có thể khác nhau.
- Dầu là quan sát EIA theo ngày. App không dựng OHLC từ chuỗi này nên không có thẻ/bảng phiên dầu giả.
- Dow cash chưa có quote API. Chart US30 CFD có nhãn tham chiếu; không dùng làm giá chỉ số gốc.
- Widget lỗi có link mở tab mới; một thông báo nhúng không đồng nghĩa các API khác cũng lỗi.

## 5. Danh sách yêu thích/watchlist

### 5.1 Tạo và chọn nhóm

1. Mở Danh sách theo dõi.
2. Nhập tên nhóm vào Tên danh sách mới.
3. Bấm Tạo danh sách.
4. Chọn nhóm ở dropdown trước khi thêm mã hoặc bấm sao.
5. Tìm mã/tên ở khu vực Thêm mã, bấm mã cần thêm.

Một mã có thể nằm trong nhiều nhóm. Bỏ khỏi nhóm này không tự bỏ khỏi mọi nhóm. Ngôi sao trên market/chart/screener luôn tác động vào nhóm đang chọn.

Giới hạn hiện tại:12 nhóm, tên tối đa40 ký tự,100 mã/nhóm; chỉ thêm ID có trong catalog.

### 5.2 Đổi tên, thứ tự và xóa

- Đổi tên bằng ô tương ứng và nút của form; ID nội bộ không đổi theo tên.
- Dùng nút Lên/Xuống để thay thứ tự mã; thứ tự được giữ riêng trong mỗi nhóm.
- Bỏ một mã không phải lệnh bán và không xóa vị thế trong danh mục.
- Xóa nhóm cần xác nhận; nhóm mặc định không được xóa.
- Có thể khôi phục nhóm vừa xóa gần nhất; app không phải kho thùng rác nhiều phiên bản. Đừng tạo kế hoạch sao lưu dựa vào một nút undo.

### 5.3 Mở chart trong danh sách

Bấm tên mã hoặc Mở chart trong danh sách. URL giữ symbol và listID để chart chọn đúng watchlist. Trong chart, mục Yêu thích có dropdown đổi nhóm.

Mã chỉ có widget như Mỹ/Forex vẫn có thể lưu yêu thích và mở chart. Vì chưa có quote API riêng, bảng báo giá có thể không có hàng giá cho chúng; dùng danh sách mã được sắp xếp và link chart, không hiểu đó là mã đã mất khỏi watchlist.

## 6. Biểu đồ kỹ thuật

### 6.1 Chọn thị trường

Bộ chọn ở đầu danh sách có Việt Nam, Mỹ, Forex, Coin, Hàng hóa và Yêu thích. Chỉ hiện mã thuộc nhóm đang chọn; ô tìm lọc trong nhóm đó. Chuyển nhóm mở mã mặc định. Chọn một mã sẽ cập nhật header và biểu đồ.

- Việt Nam: cả10 mã catalog dùng chart nội bộ và DNSE, không tự rơi sang widget.
- Mỹ: AAPL/MSFT/NVDA và Dow tham chiếu; chưa có quote API danh mục cho ba cổ phiếu Mỹ.
- Forex: EURUSD/GBPUSD/USDJPY; chủ yếu xem widget.
- Coin: widget mặc định, có chế độ Phân tích khi có APIhistory.
- Hàng hóa: có phân biệt giá spot và chart CFD khi áp dụng.

### 6.2 Khung nến và khoảng nhìn khác nhau

**Khung1 ngày/1 phút** là thời gian của mỗi cây nến. **1 năm/5 năm/Toàn bộ** là khoảng nhìn của nhiều cây nến. Chọn1 năm không biến mỗi cây nến thành1 năm.

Chart Việt Nam hiện hỗ trợ1 phút và1 ngày. Lịch sử ngày tải phần nguồn có; khung phút chỉ giữ cửa sổ gần đây, không cam kết đầy đủ lịch sử phút từ ngày niêm yết. Nến đang hình thành không nằm trong tập nến đóng của adapter.

Nguồn phút/giá mới nhất có thể đi trước close nến đã đóng cuối cùng, vì vậy đường giá mới nhất có thể khác close cây nến cuối trên chart.

### 6.3 Thao tác cơ bản

- Kéo ngang để xem thời gian cũ/mới nếu renderer hỗ trợ.
- Thu/phóng trong workspace kỹ thuật, tránh nhầm với chart tổng quan chỉ xem.
- Đưa con trỏ lên nến để đọc OHLC tại mốc đó.
- Dùng nút phạm vi để trở lại1 năm hoặc Toàn bộ.
- Dữ liệu rất dài có giới hạn khoảng cách tối thiểu giữa nến; Toàn bộ không bảo đảm mọi nến vừa cùng lúc trên một màn hình. Có thể kéo về bên trái để xem phần trước.
- Fullscreen cần trình duyệt cho phép; đóng bằng Escape hoặc nút tương ứng.

### 6.4 Chỉ báo

1. Mở Chỉ báo trong toolbar của chart.
2. Thêm chỉ báo cần dùng, ví dụ MA/EMA/Bollinger ở pane giá hoặc RSI/MACD ở pane phụ.
3. Dùng phần cài đặt của chỉ báo để sửa tham số khi có.
4. Bỏ chỉ báo không cần thiết để tránh che nến hoặc mở quá nhiều pane.

Các chỉ báo chart tính theo thuật toán engine/khung nến đang xem. Điểm kỹ thuật của app có quy tắc và timestamp riêng trên nến ngày; không mặc định trùng với mọi tín hiệu của chỉ báo trong chart.

Không có nút chạy Pine Script. Một tính năng có trên TradingView website không có nghĩa đã được tích hợp trong app.

### 6.5 Công cụ vẽ

1. Bật Công cụ vẽ.
2. Chọn đường ngang/xu hướng/kênh/Fibonacci/hình học phù hợp.
3. Đặt các điểm theo hướng dẫn của công cụ; hoàn thành hoặc thoát thao tác trước khi chọn công cụ khác.
4. Chọn bản vẽ để điều chỉnh hoặc xóa bằng công cụ engine.
5. Bản vẽ lưu theo mã và khung; chuyển mã không được trộn bản vẽ giữa tài sản.

Đường/Fibonacci/vùng giá là chú thích của bạn, không phải mức giá được API cam kết. Dữ liệu local lỗi có cảnh báo, không tự ghi đè để giả như đã khôi phục.

### 6.6 Mức giá và giá vốn

Mở Mức giá để thêm chốt lời, dừng lỗ hoặc theo dõi. Nhập giá phù hợp đơn vị mã. Có tối đa8 mức ở cấu hình Pro hiện tại. Đây là ghi chú, không đặt lệnh và không có cảnh báo khi đóng ứng dụng.

Giá vốn lấy từ vị thế local cùng instrumentID/currency. Bật/tắt đường Giá vốn của tôi nếu có vị thế và renderer hỗ trợ. Muốn sửa vốn thật, vào Danh mục; không kéo một đường chart rồi cho rằng dữ liệu vị thế đã đổi.

Widget hosted không nhận số vốn/vị thế của bạn. Chế độ Phân tích nội bộ mới hỗ trợ overlay giá vốn theo tính năng của app.

### 6.7 Xuất dữ liệu

Ở chart VN có nút Ảnh PNG và Dữ liệu CSV. CSV là dữ liệu nến, không phải sao lưu toàn bộ danh mục/watchlist/bản vẽ. PNG có thể chứa ghi chú/mức giá cá nhân đang hiển thị; xem nội dung trước khi chia sẻ.

Nếu tải file bị chặn, kiểm tra quyền download của trình duyệt. Đừng coi việc có file PNG là bằng chứng dữ liệu trong file realtime hoặc đầy đủ mọi nguồn.

## 7. Danh mục đầu tư và giá vốn

### 7.1 Chọn đồng tiền

Danh mục hỗ trợ vùng VND và USDT. Chọn đồng tiền trước khi nhập. Không cộng hai tổng với nhau nếu chưa có phép quy đổi hợp lệ; app hiện không tự quy đổi USDT/USD/VND.

Các chỉ số như VNINDEX/Dow không là cổ phiếu để nhập lượng nắm giữ. Mỹ/Forex chartOnly và vàng USD không tự xuất hiện thành vị thế VND/USDT; app chưa có module danh mục cho mọi loại tài sản/currency.

### 7.2 Nhập lượng đang nắm giữ

1. Mở Danh mục đầu tư.
2. Chọn VND hoặc USDT.
3. Bấm Nhập số dư đầu kỳ.
4. Chọn tài sản.
5. Nhập số lượng lớn hơn0.
6. Nhập giá vốn mỗi đơn vị không âm, cùng currency.
7. Bấm Lưu trên thiết bị.
8. Kiểm tra tên mã, số lượng, tổng vốn và giá vốn bình quân sau khi lưu.

Ví dụ minh họa nhập liệu, không tự tạo trong app:100 cổ phiếu với giá vốn50000 VND/CP → tổng vốn5000000 VND. Với0.01 BTC và giá vốn60000 USDT/BTC → vốn600 USDT. Đây là phép tính minh họa, không phải giá thị trường đang chạy.

Nếu nhập thêm số dư cùng mã/currency, app gộp lượng và vốn còn lại để tính bình quân. Muốn sửa một số dư nhập nhầm, kiểm tra tổng hiện có trước khi thêm lần nữa; thêm một hàng không có nghĩa thay thế lượng cũ.

### 7.3 Tiền mặt

Nhập số dư tiền mặt thực tế tại form tiền mặt và lưu. Đây là đặt số dư hiện tại bạn cung cấp; không phải nạp tiền vào broker.

App chưa tự trừ tiền mặt như một giao dịch mua khi nhập vị thế đầu kỳ. Đừng nhập lại cả vốn mua thành tiền mặt nếu số tiền đó đã nằm trong cổ phiếu, vì tổng tài sản sẽ bị cộng hai lần.

### 7.4 Tổng tài sản và P&L

- Giá trị vị thế dùng giá tham chiếu cùng đồng tiền.
- Lãi/lỗ chưa thực hiện so giá trị vị thế với vốn còn lại.
- Tiền mặt cộng vào tổng tài sản, không cộng vào P&L cổ phiếu như một khoản lời.
- Thiếu quote hợp lệ → tổng có thể chưa đầy đủ; không thay mã thiếu bằng0.
- Giá cũ có thể dùng trong phạm vi được phép và phải đọc nhãn/timestamp.

Chưa tính đầy đủ lãi đã chốt, dòng tiền nạp/rút, phí/thuế hoặc điều chỉnh cổ tức/chia tách vào một ledger hoàn chỉnh. Không dùng tổng hiện tại để suy lịch sử hiệu suất trước thời điểm nhập.

### 7.5 Bỏ số dư và khôi phục

Bấm Bỏ số dư ở đúng vị thế, xác nhận rồi quan sát tổng. Đây không phải bán cổ phiếu. Có thể khôi phục số dư vừa bỏ trước khi rời trang theo chức năng hiện tại; không phải lịch sử giao dịch có thể undo vô hạn.

Nếu có cảnh báo dữ liệu lưu bị lỗi, dừng sửa/gửi lại nhiều lần; xem phần sao lưu. App chủ đích không ghi đè dữ liệu hỏng bằng một danh mục trống.

## 8. Bộ lọc tài sản

### 8.1 Cách dùng

1. Chọn tập dữ liệu Việt Nam/Coin/Global.
2. Tìm mã/tên nếu muốn thu hẹp.
3. Chọn preset hiện có hoặc Tất cả.
4. Thêm RVOL ngày tối thiểu hoặc điểm kỹ thuật tối thiểu nếu cần.
5. Đọc số mã trong universe và số kết quả.
6. Bấm sao/lưu theo watchlist hoặc mở chart từ bảng kết quả.

Các điều kiện kết hợp **AND**: phải cùng thỏa, không phải chỉ cần một điều kiện.

### 8.2 Ví dụ và kết quả rỗng

Giả sử chọn điểm>=65 và RVOL>=1.2: một mã score70/RVOLnull không qua bộ lọc; null không phải0 và không phải “bỏ qua điều kiện”. Mã không đủ nến tính chỉ báo có thể không xuất hiện.

Mặc định loại giá cũ và thiếu; preset Cần kiểm tra dữ liệu dùng để xem các trường hợp đó. Điểm chỉ có trong khoảng0–100, RVOL nhập không âm. Tham số không hợp lệ có trạng thái lỗi, không âm thầm áp một ngưỡng khác.

Một số preset còn đòi changePct không âm; nguồn thiếu giá tham chiếu có thể làm mã không qua dù score cao. Đọc điều kiện thay vì coi kết quả rỗng là API hỏng. Với Việt Nam có preset kỹ thuật không yêu cầu phần trăm thay đổi khi nguồn thiếu nền so sánh.

Không so volume BTC trực tiếp với số cổ phiếu hoặc cộng volume giữa các coin. VNINDEX không có điểm/RVOL chỉ số khi ngữ nghĩa volume chưa đủ rõ.

## 9. Cài đặt và thư viện tài liệu

Cài đặt có lối vào dữ liệu cá nhân và hướng dẫn. Phần chi tiết nguồn/API/cache được chuyển tới **Hướng dẫn & tài liệu → Giới thiệu hệ thống, nguồn dữ liệu và trạng thái kết nối**.

Ở đó có thể xem provider health, thời điểm thành công, trạng thái giới hạn, chu kỳ cập nhật và monitor Việt Nam theo mã. Nút kiểm tra vẫn tôn trọng cache/cooldown, không tạo một kết nối streaming mới.

Tài liệu chia người sử dụng, developer/API và agents/kiến trúc. Dùng nút tải Markdown để lưu guide; file tải là tài liệu công khai, không phải file env hoặc dữ liệu danh mục của bạn.

## 10. Màn hình nhỏ, bàn phím và khả năng truy cập

- Market: mở Đổi mã trước đồ thị; chọn một mã sẽ thu lại danh sách.
- Technical chart: Chọn mã mở hộp thoại; chọn nhóm rồi mã, đóng bằng nút hoặc Escape.
- Search trên header dùng để tìm catalog chung; không đồng nghĩa tự thêm một mã chưa được cấu hình.
- Dùng Tab để đi qua link/nút/ô nhập, Enter/Space theo loại control. Ngôi sao có nhãn tên mã và trạng thái được chọn.
- Dùng dấu+/− và chữ trạng thái cùng màu tăng/giảm; không cần phân biệt màu để biết hướng biến động.
- Có thể phóng to trang, cuộn ngang trong vùng bảng. Nếu toàn trang tràn ngang, ghi viewport/mức zoom khi báo lỗi.
- Animation header chỉ trang trí; không là đèn chứng minh thị trường đang mở hay giá realtime. Thiết lập giảm chuyển động của hệ điều hành được tôn trọng.

Một số thao tác trong widget do nhà cung cấp xử lý, có thể khác chart nội bộ và quyền trình duyệt. Không suy nghiệm thu bàn phím/responsive của app từ một bài test API.

## 11. Dữ liệu cá nhân và sao lưu

### 11.1 Dữ liệu nằm ở đâu?

Danh mục, watchlist và tùy chỉnh/bản vẽ lưu trong localStorage của trình duyệt theo **origin = giao thức + tên miền + cổng**.

Các địa chỉ sau là các vùng lưu khác nhau:

```text
http://127.0.0.1:3000
http://localhost:3000
http://127.0.0.1:3001
https://example.com
```

Cùng máy nhưng khác trình duyệt/profile/incognito cũng có thể là kho khác. App chưa có tài khoản để tự kéo lại dữ liệu trên máy mới.

Xóa site data, gỡ profile hoặc hết phiên riêng tư có thể làm mất bản lưu. Git clone/pull không phải sao lưu localStorage. Dữ liệu local không có mã hóa/kiểm soát quyền kiểu backend tổ chức trong app hiện tại.

### 11.2 Sao lưu cho người sử dụng

Hiện chưa có nút xuất/nhập toàn bộ dữ liệu cá nhân. Nếu dữ liệu quan trọng, giữ một bản ghi riêng về lượng, vốn và tiền mặt, cùng ảnh/ghi chú cần thiết. CSV nến và PNG chart không thay thế bản ghi danh mục.

### 11.3 Sao lưu kỹ thuật qua trình duyệt

Dành cho người hiểu DevTools hoặc có người hỗ trợ:

1. Mở đúng origin đang có dữ liệu.
2. Mở Developer Tools → Application/Storage → Local Storage.
3. Chọn đúng tên miền/cổng.
4. Sao chép nguyên key và value của các khóa liên quan vào file riêng ngoài repository.
5. Không sửa trực tiếp value trong lúc chỉ muốn sao lưu.

Các khóa hiện tại:

| Khóa/prefix | Nội dung |
| --- | --- |
| song-personal-v2 | Vị thế/tiền mặt |
| song-watchlists-v3 | Danh sách và nhóm yêu thích |
| song-watchlists-v2 | Bản cũ để migration nếu còn |
| song-chart-preferences-v1 | Tùy chỉnh renderer cũ |
| song-chart-tools-v1 | Bản vẽ/công cụ renderer cũ |
| song-pro-chart-v1: | Cấu hình/bản vẽ/mức giá Pro theo mã/khung |

Khôi phục thủ công chỉ khi hiểu schema/version: sao lưu cả dữ liệu hiện tại trước, ghi đúng key/value tại origin đích và reload để app validate. Không đổi version hoặc xóa key hỏng chỉ để bỏ cảnh báo. Nhờ developer kiểm tra khi file không cùng phiên bản; app chưa có workflow import có kiểm tra/preview/undo cho người dùng cuối.

File sao lưu chứa thông tin cá nhân/vốn; giữ riêng, không push Git hoặc gửi cùng báo lỗi công khai.

## 12. Quy trình cho người dùng có kinh nghiệm

### Đầu phiên/lần mở app

1. Kiểm tra đồng tiền và timestamp của mã quan tâm.
2. Chọn watchlist phù hợp mục tiêu quan sát.
3. So giá hiện tại với phiên đã đóng trước đó, không trộn cửa sổ24h và phiên.
4. Kiểm tra chart1 năm để đặt diễn biến ngắn hạn trong bối cảnh.

### Khi phân tích một mã

1. Mở Phân tích kỹ thuật.
2. Chọn khung trước khi thêm chỉ báo/bản vẽ.
3. Kiểm tra đủ lịch sử và khoảng trống dữ liệu.
4. Dùng số ít chỉ báo có mục tiêu, ghi chú bằng mức giá hoặc bản vẽ.
5. Nếu có vị thế, đối chiếu overlay giá vốn với bảng danh mục.
6. Xuất ảnh/CSV khi cần ghi lại điều quan sát được, ghi ngày/khung/source trong hồ sơ phân tích riêng.

### Khi rà soát danh mục

1. Chọn đúng VND hoặc USDT.
2. Đối chiếu lượng/vốn/tiền mặt với sổ riêng hoặc tài khoản thật của bạn.
3. Xem mã thiếu giá/cũ trước khi dùng tổng NAV.
4. Cập nhật số dư có chủ đích, không dùng form đầu kỳ như chức năng đặt lệnh.
5. Giữ bản sao dữ liệu trước khi đổi domain, thiết bị hoặc nâng cấp schema.

## 13. Câu hỏi thường gặp

| Câu hỏi | Trả lời/thao tác |
| --- | --- |
| Vì sao bấm cập nhật mà giá không đổi? | Nguồn/cache/phiên có thể chưa có mốc mới; xem timestamp |
| Vì sao VN có giá nhưng một preset không ra mã? | Có điều kiện AND hoặc trường null; kiểm tra RVOL/score/changePct |
| Vì sao vài ngày không có nến? | Ngày nghỉ, phạm vi nguồn hoặc bản ghi lỗi bị bỏ qua; không tự lấp |
| Vì sao1 phút khác1 ngày? | Hai độ phân giải và cửa sổ dữ liệu khác nhau |
| Vì sao chart và giá đầu trang khác nhau? | Khung, nến đóng, nguồn hoặc công cụ tham chiếu khác |
| Vì sao Dow ghi US30? | Widget tham chiếu CFD, quote Dow cash chưa có |
| Vì sao nhập50000 lại sai? | Kiểm tra đang chọn currency/mã nào; không dùng dấu phân cách nghìn |
| Vì sao nhập thêm làm lượng tăng? | Form gộp số dư, không thay thế vị thế cũ |
| Vì sao không chọn được VNINDEX làm vị thế? | Chỉ số không được nhập như cổ phiếu |
| Vì sao chart Việt Nam không có nút widget? | Các mã VN đã khóa về dữ liệu/renderer nội bộ để tránh lỗi nhúng |
| Vì sao danh mục biến mất khi dùng localhost thay127.0.0.1? | Khác origin; quay lại origin cũ, chưa có đồng bộ tài khoản |
| Tài khoản app có giống tài khoản chứng khoán không? | App chưa có đăng nhập hoặc broker account sync |
| Bỏ số dư có bán cổ phiếu không? | Không, chỉ sửa bản ghi local |
| Chốt lời/dừng lỗ có gửi lệnh không? | Không, chỉ là mức ghi chú |
| Tại sao vẫn có chữ TradingView? | Có thể là attribution hoặc widget; không suy từ chữ ghi công rằng dữ liệu VN lấy từ widget |

## 14. Bài thực hành và tự kiểm tra

Sau lần đầu dùng, bạn nên làm được:

- Chọn FPT, nhìn1 năm và Toàn bộ, đọc đúng ngày dữ liệu cuối.
- Phân biệt giá hiện tại với close phiên gần nhất.
- Tạo nhóm watchlist, thêm hai mã, đổi thứ tự và mở chart.
- Thêm rồi bỏ một chỉ báo/bản vẽ mà không sửa vị thế.
- Nhập lượng/vốn/tiền mặt đúng currency và giải thích tổng tài sản.
- Nhận ra một trường thiếu giá và không coi nó là0.
- Biết dữ liệu local nằm ở origin nào và cách giữ bản sao trước khi chuyển máy.

Để báo lỗi hữu ích: ghi URL/mã/khung/thời điểm, bước thao tác, kết quả mong đợi và kết quả thực tế; che vốn/token/thông tin riêng. Developer dùng [guide vận hành](../development/DEVELOPER_OPERATIONS.md) để kiểm tra tiếp.
