---
name: trading-portfolio
description: "Xây hoặc sửa sổ giao dịch, giá vốn, P&L, tiền mặt và phạm vi danh mục cá nhân/workspace của SÓNG. Dùng khi thay phép tính hoặc quyền truy cập danh mục, không thay thế adapter feed."
---

# Trading Portfolio

Đường dẫn tính từ gốc repository. Đọc phần danh mục trong `docs/human/product/PLAN.md`, `docs/agents/architecture/DATA_CONTRACTS.md` và `contracts/domain.ts`. Đọc `docs/agents/architecture/UI_ARCHITECTURE.md` khi thay luồng hiển thị hoặc quyền workspace.

## Bất biến của danh mục

- Bản đầu theo dõi vị thế mua tài sản cơ sở; bán khống, margin và phái sinh cần task/model riêng. Không thêm ngầm vào công thức hiện tại.
- Sổ giao dịch và số dư đầu kỳ là nguồn gốc; vị thế/snapshot là kết quả có thể dựng lại. Dùng decimal chính xác cho tiền và số lượng; tiền tệ và thời điểm quy đổi là dữ liệu bắt buộc khi cần tổng hợp đa tiền.
- Giá vốn MVP dùng bình quân nhất quán. Phí mua cộng vào vốn; phí bán trừ tiền thu. Bán một phần phân bổ đúng vốn lượng đã bán. Nạp/rút là dòng tiền ngoài, không phải lợi nhuận.
- Chỉ cho sửa/xóa giao dịch với quy tắc tính lại lịch sử rõ ràng. Ghi nguyên tử, chống gửi/nhập CSV trùng và kiểm tra số lượng bán theo phạm vi long-only.
- NAV chỉ đầy đủ khi mọi vị thế có giá và tỷ giá hợp lệ. Thiếu một phần thì trả tổng một phần có cờ độ đầy đủ, không đưa giá 0 để che thiếu dữ liệu.
- Số dư đầu kỳ không cung cấp lịch sử lợi nhuận đã chốt trước đó. Không tạo đường hiệu suất quá khứ từ vị thế hiện tại. P&L ngày có mua/bán/nạp/rút cần điều chỉnh dòng tiền.
- Tách giá điều chỉnh dùng phân tích và giá thực dùng đánh dấu vị thế. Corporate actions phải có sự kiện/bút toán rõ ràng trước khi dùng dữ liệu thật có sự kiện đó.

## Cá nhân và workspace

Danh mục có đúng một chủ sở hữu: cá nhân hoặc workspace. Tham gia nhóm không tự chia sẻ danh mục cá nhân. Backend kiểm tra membership và vai trò ở mọi API, job và subscription dữ liệu riêng.

- Owner quản trị workspace và thành viên.
- Editor sửa dữ liệu dùng chung trong phạm vi được giao.
- Viewer chỉ xem, không được gọi API ghi dù giao diện đã ẩn nút.

App hiện chỉ lưu số dư người dùng nhập trên trình duyệt. Không có role/workspace mô phỏng trong runtime Next. Tổ chức chưa mở; không mô tả localStorage như đăng nhập hay phân quyền thật. Khi triển khai backend, thu hồi quyền phải chặn cả request tiếp theo và luồng WebSocket đang mở; cache riêng có khóa user/workspace.

## Kiểm tra theo mức thay đổi

Theo `docs/agents/QUALITY_GATES.md`, thay phép tính phải có ví dụ đối chiếu độc lập cho mua nhiều lần, bán một phần, phí và tiền mặt; thêm ca nạp/rút, thiếu FX hoặc CSV trùng khi chạm các luồng này. Thay quyền phải có kiểm tra truy cập chéo workspace và Viewer gọi ghi. Không chỉ kiểm tra snapshot giao diện hoặc sao lại cùng công thức trong test.

Nêu rõ dữ liệu demo, phạm vi lịch sử, quy tắc vốn, ca đã chạy và giới hạn trong `docs/agents/templates/handoff.md`. Không gửi lệnh giao dịch thật, liên kết tài khoản hoặc tạo quyền mới từ việc được giao xử lý sổ giao dịch.
