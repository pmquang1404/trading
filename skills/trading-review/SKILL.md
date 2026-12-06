---
name: trading-review
description: "Rà soát thay đổi của SÓNG theo rủi ro giao diện, dữ liệu, phép tính và quyền workspace. Dùng khi cần đánh giá patch hoặc nghiệm thu task; không tạo quy trình phê duyệt cho mọi chỉnh sửa nhỏ."
---

# Trading Review

Đường dẫn tính từ gốc repository. Đọc task và patch trước; chọn tiêu chí liên quan trong `docs/agents/QUALITY_GATES.md`. Không đọc toàn bộ tài liệu hoặc chạy mọi test nếu thay đổi không chạm tới chúng.

## Chọn điểm kiểm tra

| Phạm vi patch | Nguồn đối chiếu | Cần nhìn thấy |
| --- | --- | --- |
| Màn hình/component | `docs/agents/design/DESIGN_SYSTEM.md`, `docs/agents/architecture/UI_ARCHITECTURE.md`, screen spec | Đúng token, trạng thái, điều hướng; đọc được trên viewport mục tiêu và bằng bàn phím |
| Quote/feed/filter | `docs/agents/architecture/DATA_CONTRACTS.md`, `contracts/market-data.schema.json`, `contracts/domain.ts` | Đơn vị/mapping đúng; nguồn và thời điểm thật; biên filter và thiếu dữ liệu đúng |
| Ledger/P&L | Quy tắc ở `docs/human/product/PLAN.md` và contract | Đối chiếu số độc lập, phí/dòng tiền đúng, không giấu thiếu giá/FX |
| Workspace/quyền | Contract chủ sở hữu và acceptance của task | Kiểm tra backend thực, truy cập chéo và thu hồi quyền; không nhầm demo UI với bảo mật |
| Skill/template | Yêu cầu thực tế và một task đại diện | Chỉ dẫn đủ dùng, không mở rộng scope hoặc tuyên bố tool/capability chưa có |

## Những lỗi ảnh hưởng quyết định nghiệm thu

- Gắn LIVE hoặc xác suất khi chỉ có fixture, polling, điểm quy tắc hoặc dữ liệu cũ.
- Tự đổi `null` thành 0, đổi currency ngầm, lấy volume của một feed làm tổng thị trường.
- Đọc TradingView iframe để tính danh mục; dùng timestamp nhận thay cho timestamp sự kiện.
- Tính ledger bằng số thực thiếu kiểm soát; tính nạp/rút thành lợi nhuận; dựng lịch sử trước số dư đầu kỳ.
- Lẫn dữ liệu cá nhân/workspace; chỉ khóa nút mà thiếu kiểm tra quyền backend.
- Sao chép branding/asset từ website tham khảo thay cho theme/token riêng hoặc tạo lệch token dùng chung.
- Báo build/test/browser QA thành công khi chưa chạy hoặc không có môi trường quan sát.

Phân loại phát hiện theo tác động thực: blocker gây sai tiền/rò dữ liệu/không dùng được luồng cốt lõi; major vi phạm hành vi quan trọng; minor lỗi hiển thị hoặc điều kiện ít ảnh hưởng. Đề xuất cải tiến không được nâng thành blocker chỉ vì khác sở thích của reviewer.

## Kết quả bàn giao

Dùng `docs/agents/templates/review-report.md`: mỗi finding có file/vị trí, cách tái hiện, kết quả mong đợi và tác động. Tách lỗi đã chứng minh, điều chưa kiểm tra và đề xuất. Nếu không thấy lỗi, nêu phạm vi đã kiểm tra và giới hạn; không kết luận “an toàn production” từ prototype hoặc kiểm tra tĩnh.

Chỉ sửa trong phạm vi task review được giao. Nếu được yêu cầu đánh giá độc lập skill, dùng workspace tạm cho artifact thực nghiệm và không làm thay đổi website, dữ liệu hoặc tài khoản bên ngoài.
