# Handoff

## Kết quả công việc

- Task ID / agent: (ID, tên).
- Hành vi hiện có: (mô tả kết quả quan sát được).
- Giai đoạn/mode: (prototype demo, cá nhân hoặc pilot tổ chức).
- File đã thay đổi: (đường dẫn và mục đích ngắn).

## Hợp đồng và phối hợp

- Contract/token/shared component bị tác động: (tên hoặc không có).
- Phụ thuộc đã đáp ứng: (task/input).
- Thay đổi cần agent khác tiếp nhận: (module, hành vi, điều kiện nghiệm thu).
- Quyết định/giả định mới: (lý do và tài liệu đã cập nhật).

## Ghi nhận thay đổi hệ thống

- Mục CHANGELOG: (ngày/link; với sửa chữ thuần túy ghi không áp dụng).
- CURRENT_STATE: (đã cập nhật trạng thái nào, hoặc lý do không đổi).
- Tài liệu chuẩn đã đồng bộ: (architecture/config/contracts/spec/guide liên quan).
- ADR: (quyết định mới/bổ sung/thay thế; không có thì ghi không áp dụng).
- Tương thích/migration: (API/storage/config/env có thay đổi gì; cách chuyển nếu cần, không ghi secret).
- Commit/version: (chỉ ghi khi đã tồn tại, không giả định đã commit/push).

## Kiểm chứng thực tế

| Kiểm tra | Đã chạy bằng cách nào? | Kết quả | Bằng chứng |
| --- | --- | --- | --- |
| (Gate theo rủi ro) | (Lệnh/thao tác) | (Quan sát cụ thể) | (Artifact nếu có) |

- Trạng thái đã xem: (loading/empty/error/missing/stale theo task).
- Viewport/keyboard đã kiểm tra: (kích thước hoặc chưa kiểm tra).
- Data truth: (nguồn, timestamp, mode; không ghi demo thành dữ liệu trực tiếp).
- Ngày/phạm vi bằng chứng: (tách gate vừa chạy với kết quả lịch sử dẫn lại; artifactignored thiếu thì ghi rõ, không tạo PASS thay thế).
- Với danh mục/quyền: (số đối chiếu hoặc scenario backend đã chạy, nếu áp dụng).

## Giới hạn và bước tiếp theo

- Chưa làm/chưa xác minh: (nêu tác động tới người dùng).
- Lỗi còn lại: (cách tái hiện và mức độ).
- Bước tiếp theo trong phạm vi dự án: (đầu việc cụ thể).
- Deployment/dịch vụ ngoài: (chỉ ghi kết quả thật nếu task có; local prototype không được mô tả là đã triển khai).
