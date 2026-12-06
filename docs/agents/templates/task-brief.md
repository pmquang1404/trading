# Task brief

Copy mẫu này vào hồ sơ task được giao; thay phần trong ngoặc, bỏ mục không áp dụng. Không sửa mẫu gốc để ghi kết quả một task.

## Kết quả cần đạt

- Task ID / người phụ trách: (ID, agent).
- Người dùng và tình huống: (ai làm gì, vấn đề hiện tại).
- Hành vi sau thay đổi: (kết quả quan sát được).
- Giai đoạn: (prototype demo / cá nhân / pilot tổ chức / thương mại).

## Phạm vi và phối hợp

- File được phép sửa: (đường dẫn cụ thể hoặc module).
- File dùng chung cần phối hợp: (tokens, schema, app shell, formatter).
- Phụ thuộc: (contract/task đầu vào và trạng thái).
- Ngoài phạm vi: (chỉ ghi các giới hạn cần tránh hiểu nhầm).
- Skill cần đọc: (đường dẫn `skills/.../SKILL.md`).
- Tài liệu cần đọc: (screen spec, contract, quyết định liên quan).

## Dữ liệu và UI

- Nguồn/mode: (fixture demo hoặc provider đã xác minh).
- Đơn vị, currency, thời điểm và độ mới: (theo contract).
- Chủ sở hữu: (cá nhân/workspace/công khai theo quyền nguồn).
- Trạng thái liên quan: (loading / ready / empty / error / missing / stale).
- Viewport và tương tác: (desktop/mobile, bàn phím, chọn mã, URL state).

## Acceptance có thể kiểm chứng

| Tình huống | Thao tác | Kết quả mong đợi | Bằng chứng cần có |
| --- | --- | --- | --- |
| (Ví dụ: giá thiếu) | Mở danh mục có một quote `null` | Hiện vị thế thiếu giá và tổng chưa đầy đủ | Kết quả kiểm tra hoặc ảnh khi có browser |
| (Tình huống chính của task) | (Thao tác cụ thể) | (Kết quả cụ thể) | (Cách kiểm tra) |

## Mức kiểm tra và bàn giao

- Gates áp dụng từ `docs/agents/QUALITY_GATES.md`: (UI/data/ledger/quyền theo patch).
- Lệnh/scenario dự kiến: (chỉ những kiểm tra cần thiết).
- Giả định cần xác minh: (điểm chưa có bằng chứng).
- Kết quả bàn giao: dùng `docs/agents/templates/handoff.md`, kèm file, kiểm tra đã chạy và phần còn thiếu.
- Ghi nhận hệ thống dự kiến: (CURRENT_STATE/CHANGELOG và tài liệu chuẩn bị ảnh hưởng; ADR nếu đổi provider/ranh giới, không cần cho sửa chữ).
