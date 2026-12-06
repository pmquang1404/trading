# Data adapter / filter contract

Copy khi tích hợp nguồn hoặc thêm trường lọc. Bỏ phần filter nếu adapter không cung cấp screener.

## Phạm vi và nguồn

- Adapter ID / file được phép sửa: (ID, module).
- Thị trường/tập mã: (sàn, asset class, universe).
- Endpoint và tài liệu chính thức: (link hỗ trợ đúng dữ liệu).
- Ngày kiểm chứng: (ngày); bằng chứng: (request mẫu đã khử bí mật hoặc tài liệu).
- Mode: (demo/live); authentication: (cơ chế, không ghi khóa).
- Phụ thuộc/consumer: (schema, chart, danh mục, chỉ báo).

## Quyền và ngân sách

- Phạm vi đã xác nhận: (cá nhân/nội bộ tổ chức/hiển thị công khai/lưu lịch sử).
- Chưa xác nhận: (ghi rõ thay vì suy luận).
- Quota: (theo phút/ngày/tháng, credit theo mã/endpoint, giới hạn stream).
- Chính sách lấy dữ liệu: (batch/cache/polling/stream; dự phòng cho retry/backfill).
- Độ trễ/độ mới: (nguồn công bố và giá trị đã đo, tách riêng).

## Mapping sang contract

| Trường nguồn | Trường chuẩn | Kiểu/đơn vị | Null/giới hạn | Biến đổi |
| --- | --- | --- | --- | --- |
| (Mã) | `instrumentId` | (sàn + mã/cặp tiền) | (Mã không hỗ trợ) | (Mapping rõ ràng) |
| (Giá) | `price` | decimal string + currency | `null` khi không có | (Không làm tròn sổ dữ liệu) |
| (Thời điểm) | `asOf` / `receivedAt` | ISO UTC | (Thiếu timestamp nguồn xử lý thế nào) | (Giữ hai ý nghĩa riêng) |
| (Volume) | (trường contract) | (cổ phiếu/coin/hợp đồng) | (Phạm vi feed) | (Không mặc định tổng thị trường) |

- Freshness/session: (mapping và ngưỡng stale theo feed/phiên).
- Nến: (interval, timezone phiên, closed/provisional, warm-up).
- Phục hồi: (reconnect, 429, trùng/out-of-order, backfill và giới hạn retry).

## Filter nếu áp dụng

| Field | Toán tử | Đơn vị/biên | Null | AND/OR/preset |
| --- | --- | --- | --- | --- |
| (Ví dụ RVOL) | (gte/range) | (tỷ số, cùng thời điểm phiên) | Không đạt điều kiện số | (Theo contract) |

## Kiểm chứng và bàn giao

- Fixture demo/response đã khử bí mật: (đường dẫn, mode rõ ràng).
- Ca đã chạy và kết quả: (happy path, thiếu giá, mapping, quota/lỗi hoặc biên filter).
- Tác động schema/consumer: (tương thích hoặc cần phối hợp).
- Giới hạn còn lại: (chỉ tài liệu hay đã gọi thử; dữ liệu không hỗ trợ).
