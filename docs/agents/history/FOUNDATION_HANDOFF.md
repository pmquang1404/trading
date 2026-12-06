# Bàn giao nền thiết kế và agents — v0.1

Ngày: 22/11/2026. Sản phẩm tạm đặt tên **SÓNG**. Giai đoạn hiện tại: prototype local và hợp đồng triển khai, chưa có backend production.

## Đã triển khai

- Khảo sát trực tiếp SH/Simplize qua Chrome; ghi riêng quan sát, phần chưa kiểm chứng và đề xuất riêng của dự án.
- Theme charcoal/amber, token gốc và CSS sinh tự động; typography dùng rem, số tabular và trạng thái focus.
- 7 màn hình có navigation; tìm mã, chuyển chart, đổi khoảng thời gian/kiểu chart, thêm/bỏ watchlist, bộ lọc AND và preset.
- Danh mục fixture có tính giá trị bằng phép toán decimal chính xác và xuất CSV mẫu. Không có sổ giao dịch production hoặc nhập CSV.
- Tách context watchlist cá nhân/nhóm và panel phân bổ; workspace role preview; góp ý/thành viên mẫu chỉ trong bộ nhớ.
- Trạng thái demo cho loading, empty, error, stale và unavailable; nguồn, timestamp và phiên nằm gần chart/bảng.
- 4 skill portable, 5 khuôn mẫu, quality gates, task ownership và hai task thực tế cho bước tiếp theo.

## Kiểm chứng đã thực hiện

| Kiểm tra | Trạng thái | Bằng chứng/kết quả |
| --- | --- | --- |
| `npm run check` | PASS | JSON, quote/preset portable validator, tokens, cú pháp JS, link nội bộ và 4 skill |
| `npm test` | PASS | 4 nhóm: quote truth; filter null/stale/biên; decimal exact; NAV thiếu giá/currency |
| Validator skill chính thức | PASS | `quick_validate.py` chạy cho cả 4 skill; PyYAML chỉ cài ở `/tmp/song-skill-validation` |
| HTTP local | PASS | `GET /` trả thành công sau sửa đường dẫn root của preview server |
| Desktop | PASS trong phạm vi quan sát | Theme, chart, bảng và navigation được xem trực tiếp qua Chrome |
| Responsive | PASS trong phạm vi quan sát | 390×844 và 1024×844 bằng Chrome device toolbar; điều chỉnh tablet để chart nằm trên watchlist |
| Bộ lọc | PASS | Thanh khoản trả FPT/HPG/MWG; kiểm tra dữ liệu trả VNM/ACV; giá thiếu là dấu thiếu |
| Đổi context | PASS | Vào nhóm, watchlist bắt đầu 0 mã và không hiển thị phân bổ cá nhân |
| Thiếu giá danh mục | PASS | Mô phỏng FPT thiếu giá: NAV “Chưa đầy đủ”, giá trị/P&L liên quan không thay bằng 0 |
| Vai trò mẫu | PASS | Chọn Viewer: trường thêm thành viên và nút thêm bị disabled; không tuyên bố đây là quyền server |
| Bàn phím | Kiểm tra một phần | Focus preset được giữ; drawer chuyển focus vào nav và đóng khi chọn trang; cần kiểm tra đầy đủ với screen reader ở frontend production |

Kết quả PASS ở đây không chứng minh đầy đủ WCAG hoặc bảo mật production. Bộ chọn tất cả trạng thái đã được cung cấp, nhưng chưa chạy một ma trận end-to-end cho mọi trạng thái trên mọi màn hình.

## Review độc lập và các sửa đã áp dụng

Một agent khác với tác giả skill đã đọc `trading-review` và chạy tình huống trên code/contract. Các phát hiện đã được xử lý:

- Panel/watchlist cá nhân còn xuất hiện trong nhóm → thêm danh sách theo context, giới hạn thao tác theo role preview và panel nhóm riêng.
- Thiếu metadata, summary không báo giá cũ → hiển thị feed/asOf/session; dùng danh sách stale trong cảnh báo định giá.
- Ngưỡng volume thập phân được nhận nhưng execution loại âm thầm → so sánh decimal cho volume và reject cấu hình không hỗ trợ ngay khi validate; bổ sung ca biên.
- Schema nhận giá spot 0 nhưng core từ chối → thêm positiveDecimal cho price/referencePrice, giữ volume 0 hợp lệ.

## Giới hạn và việc tiếp theo

- Toàn bộ dữ liệu là tự tạo; chart SVG không phải lịch sử giao dịch, không phải TradingView hoặc chỉ báo thật.
- Reload khởi tạo lại thay đổi trong demo. Không có login, email, broker, cơ sở dữ liệu, thanh toán hay lệnh thật.
- Skill trong `skills/` được `AGENTS.md` định tuyến; chưa cài toàn cục hoặc giả định mọi agent tự phát hiện.
- Chưa kiểm chứng feed VN miễn phí cho cá nhân/tổ chức; chưa xác nhận mã nhúng TradingView cho tập VN.
- Bước kế tiếp: duyệt theme/UX, giao [UI-02](../tasks/UI-02.md) để chuyển sang Next.js và [DATA-01](../tasks/DATA-01.md) để kiểm chứng nguồn.
- Xem lại bằng `npm run dev`, mở `http://127.0.0.1:4173`; máy chủ QA do agent chạy được dừng khi bàn giao. Không có deployment trong bước này.
