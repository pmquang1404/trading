# Acceptance màn hình Next.js — v0.2

Tham chiếu [architecture](../architecture/UI_ARCHITECTURE.md). Screen không gọi upstream, không import archive/test fixture. Dữ liệu do người dùng nhập khác với dữ liệu thị trường API.

| Screen | Tác vụ | Acceptance hiện tại |
| --- | --- | --- |
| Market | Xem tập mã có nguồn | Crypto/VN tách riêng, quote null không thành0, trạng thái nguồn và đơn vị rõ; chart đổi đúng mã |
| Charts | Đọc giá/nến/tín hiệu | Nến API đã đóng, khung 1h/4h/1d; score có asOf và reasons; widget feed riêng, không đọc iframe |
| Portfolio | Theo dõi lượng đang có | Ban đầu trống; nhập số dư thật của người dùng; Decimal; VND/USDT riêng; thiếu giá NAV incomplete, stale có cảnh báo |
| Watchlist | Thêm/bỏ mã | Lưu local, ban đầu trống; danh sách giữ khi đổi màn hình; storage lỗi không ghi đè |
| Screener | Filter có nguồn | AND, null không qua so sánh, mặc định loại stale/unavailable; preset volume CP không áp crypto; coverage rõ |
| Workspace | Hiểu giai đoạn pilot | Chưa có auth/backend thì chưa có thành viên/role giả hoặc thao tác chia sẻ |
| Settings | Biết nguồn và nhịp cập nhật | Provider ok/error/rate-limited/not-configured có timestamp; REST polling không gọi là stream |
| Dev UI | Xem mẫu/custom | Chỉ development; thay màu/height trong preview, copy patch thủ công; production trả404 |

## Trạng thái phải nghiệm thu theo tác động

- Loading không hiển thị dữ liệu của mã trước; request cũ bị hủy khi đổi instrument/khung.
- Error không thay bằng mẫu; stale có timestamp; unavailable có null và giải thích.
- Empty cho danh mục/watchlist lúc chưa nhập, không seed số dư hoặc cổ phiếu.
- URL chart sai mã/khung không gọi upstream tùy ý; chọn từ metadata whitelist.
- Sidebar mobile thành drawer, focus được quản lý; table có region cuộn ngang có tên. Viewport 390px, 1024px, desktop.
- Unit/currency không bị ẩn khi rút gọn; màu tăng giảm có dấu. Số liệu kỹ thuật không được gọi là xác suất.

Widget mã VN chưa được kiểm chứng nên chưa bật. Backend ledger/CSV/auth và quyền nhóm là task riêng, không được nghiệm thu từ màn hình placeholder.

## Danh mục trung tâm — 05/12/2026

Spec đang áp dụng: [PORTFOLIO_HOME_SPEC](PORTFOLIO_HOME_SPEC.md). `/`/brand/menu ưu tiên danh mục, số dư local version2 và nguồn giá vẫn như hiện tại. Viewportstage, costchart, projectionfull/partial và editor số dư xem spec/bàn giao; không áp mô tả portfolio dạng bảng v0.2 cho luồng mới. ChartVN đã dùngAPI theo policyhiện tại; dòng widgetVN chưa bật ở spec lịch sử phía trên không thay policy mới.
