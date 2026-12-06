# Vàng, dầu, Dow Jones: vì sao thiếu dữ liệu và phần đã sửa

Kiểm tra trực tiếp 24/11/2026, phân biệt báo giá ứng dụng và biểu đồ nhúng.

| Tài sản | Nguyên nhân ban đầu | Trạng thái sau sửa |
| --- | --- | --- |
| Vàng | Giá hiện tại có, chưa có key/adapter lịch sử | Giữ giá thật; thêm biểu đồ vàng tham chiếu trên trang tổng quan |
| WTI / Brent | Lịch sử EIA REST bị HTTP429 với khóa DEMO dùng chung | Dùng file lịch sử EIA công khai không key; khôi phục toàn bộ lịch sử ngày |
| Dow Jones | Chưa có API báo giá chỉ số gốc | Giữ quote chỉ số gốc thiếu; thêm biểu đồ US30 CFD có nhãn tham chiếu |

## Kiểm tra trên app

Mở Thị trường → Vàng, dầu & quốc tế rồi chọn từng mã. Tất cả mặc định xem1năm; Toàn bộ vẫn có khi nguồn hỗ trợ. Vàng/Dow có liên kết mở biểu đồ ở tab mới nếu trình duyệt chặn widget.

- WTI: lần xác minh có9547quan sát từ02/01/1986; Brent9132quan sát từ20/05/1987. Mốc cuối cả hai là17/11/2026. Đây là giá ngày công bố trễ, không phải tickrealtime. Không chèn giá cho ngày nghỉ.
- Vàng quốc tế tính USD/troyounce, khác vàng SJC. Giá API phía trên và biểu đồ vàng tham chiếu có thể khác vì hai luồng dữ liệu độc lập.
- US30 là CFD tham chiếu, không thay giá DowJonescash. Không dùng giá từ iframe để tính danh mục hoặc ghi giá chỉ số gốc.

## Nguồn và tài khoản miễn phí

EIA có nút Download Data (XLS File) tại [WTI](https://www.eia.gov/dnav/pet/hist/RWTCd.htm) và [Brent](https://www.eia.gov/dnav/pet/hist/RBRTEd.htm). App tải những file này khi chưa có EIA_API_KEY, cache6giờ và chia sẻ cho báo giá/lịch sử. Không còn phụ thuộc quota khóa demo ở nhánh này. Nếu có key EIA riêng, app tiếp tục dùng RESTAPI.

[GoldAPI FAQ](https://gold-api.com/faqs) hiện nêu /price không cần key; /history và /ohlc cần key từ tài khoản miễn phí, chung10request/giờ. App mới có adapter giá hiện tại; biểu đồ tham chiếu không phải APIhistory đã kết nối. Muốn nối lịch sử vào app cần tạo freeaccount trên trang chính thức, lấy key tại dashboard → API Keys, rồi bổ sung adapter/cache tương ứng. Không gửi key trong chat và không đưa vào NEXT_PUBLIC; thêm biến môi trường khi chưa có code đọc không làm tính năng hoạt động.

Dowcash cần một nguồn/quyền dữ liệu riêng; tài khoản SSI/DNSE không mặc định cấp chỉ số Mỹ. Tham khảo tài liệu nhà cung cấp trước khi mở tổ chức/thương mại.

## Dành cho developer

- Endpoint/file/limit/cache: `config/market-data.ts.eia`. Bộ đọc chỉ server: SheetJS CE0.20.3 từ bản phân phối chính thức.
- `requestBytes` giới hạn file2MB và cùng xử lý timeout/Retry-After với HTTPJSON.
- Parser kiểm đúng series/unit/date/order/rowlimit. Giữ số âm lịch sử như WTI20/04/2020, không áp quy tắc quote dương lên lịch sử. Không tạo nến/volume từ các quan sát giá.
- Biểu đồ tham chiếu: `config/market-overview.ts.referenceCharts/referenceWidget`, `ReferenceOverviewChart`. Không nhận vị thế/giá vốn hoặc đọc dữ liệu iframe.
- Catalog agents: [DATA_SOURCES](../../agents/architecture/DATA_SOURCES.md), [DATA_CONTRACTS](../../agents/architecture/DATA_CONTRACTS.md).
