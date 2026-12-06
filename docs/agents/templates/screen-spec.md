# Screen spec

Copy cho màn hình mới hoặc thay đổi luồng đáng kể. Đường dẫn tài liệu tính từ gốc dự án.

## Mục tiêu và hợp đồng

- Screen ID / route: (ID và route theo `UI_ARCHITECTURE.md`).
- Công việc người dùng cần hoàn thành: (một kết quả chính).
- Phạm vi: (prototype demo/cá nhân/workspace, vai trò liên quan).
- Đầu vào: (query, mã, portfolio/workspace ID, dữ liệu theo contract).
- Đầu ra: (chọn mã, lưu giao dịch, đổi filter hoặc điều hướng).
- File/module sở hữu: (đường dẫn); phụ thuộc shared component: (tên).

## Bố cục và tương tác

| Vùng | Component dùng lại | Nội dung/hành vi | Responsive |
| --- | --- | --- | --- |
| (Header) | (Tên component) | (Tên mã, mode và thời điểm nguồn) | (Ưu tiên mobile) |
| (Nội dung chính) | (Chart/table/form) | (Thao tác chính) | (Cách thu gọn) |

- Token/variant: dùng `config/theme/tokens.json` và design system; chỉ ghi nhu cầu token mới nếu có.
- URL/state: (phần cần giữ khi reload/chia sẻ; phần chỉ local).
- Keyboard/focus: (thứ tự, label, vị trí trả focus khi đóng dialog).
- Số liệu: (đơn vị, currency, formatter; thiếu dữ liệu hiển thị thế nào).

## Trạng thái quan sát được

| Trạng thái | Nội dung và hành động | Điều kiện thoát |
| --- | --- | --- |
| Loading | (Không hiển thị giá giả) | (Có kết quả/lỗi) |
| Ready | (Dữ liệu + nguồn + timestamp) | (Thao tác tiếp theo) |
| Empty | (Chưa có danh mục/kết quả filter) | (Tạo/đổi filter) |
| Error | (Thông báo và retry hợp lý) | (Khôi phục thành công) |
| Missing/stale | (Nêu phần thiếu/cũ, không thay bằng 0) | (Giá hợp lệ trở lại) |

## Acceptance và giới hạn

- Scenario chính: (Given/When/Then bằng ngôn ngữ cụ thể).
- Scenario biên: (mã không hỗ trợ, quote null, filter rỗng hoặc role Viewer).
- Viewport kiểm tra: (<768, 768–1199, ≥1200 nếu màn hình áp dụng).
- Bằng chứng: (kiểm tra tương tác, ảnh/snapshot nếu đã có).
- Khác biệt có chủ ý so với website tham khảo: (lựa chọn của dự án).
- Chưa triển khai: (backend/feed/quyền hoặc chức năng chưa thực sự có).
