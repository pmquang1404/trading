# Workflow giao việc cho agents

Entry `AGENTS.md` → skill phù hợp → contract/config/module liên quan. Human docs để giải thích cho dev/người đọc, không đặt checklist điều phối tại đó.

Khi bắt đầu phiên mới: [CURRENT_STATE](CURRENT_STATE.md) → [CHANGELOG](CHANGELOG.md) mới nhất → skill/contract/config theo task. Đối chiếu code thực và ngày kiểm chứng; ghi lại chỗ lệch thay vì áp dụng nguyên trạng một kết luận lịch sử.

## Phân vai

- Tích hợp sở hữu schema/token/config/shell dùng chung và quyết định thay ranh giới.
- Feature agent chỉ sửa file/module được giao; API/data agent làm adapter/service/contract theo scope.
- Domain agent xử lý tiền/ledger; UI chỉ trình bày kết quả và trạng thái.
- Reviewer kiểm tra hành vi và bằng chứng, không báo production-ready từ UI/localStorage.

Nếu chạy song song, file ownership không chồng nhau và hợp đồng đầu vào đã rõ. Với task nhỏ một agent có thể làm nhiều vai; không thêm nghi thức không giúp kiểm chứng.

## Trạng thái công việc

| Task | Hiện tại | Tiếp theo |
| --- | --- | --- |
| UI-02 | Next.js và config/components/lab đã có | Nghiệm thu UX thực tế và cải thiện từng screen |
| DATA-01 | Binance public; chart/báo giá10 ID VN và định giá VNINDEX có adapter opt-in; Gold/EIA và widget tham chiếu tách riêng | Kiểm lại nguồn theo task, đơn vị/quyền/quota và browserQA; chưa có official stream/broker |
| VN-CATALOG/SNAPSHOT | API danh mục rộng và preview/bản tin stock đã tích hợp; tách khỏi capabilitychart/NAV | BrowserQA, độ phủ/mapping nguồn và cấp capability mới khi được giao |
| PORT-01 | Số dư local/Decimal có | Ledger, phí, CSV, tiền mặt có lịch sử ở backend |
| ORG-01 | Chưa mở | Auth/ownership/API/stream và test thu hồi quyền |

Task mới dùng [task brief](templates/task-brief.md), screen/adapter template khi phù hợp. Ghi source, target files, acceptance, trạng thái dữ liệu và gate liên quan; không yêu cầu đọc toàn bộ repo.

Bàn giao bằng [handoff](templates/handoff.md). Đổi provider hoặc module boundary ghi ADR trong decisions. Không tự khởi tạo remote, công bố website, mua feed hoặc liên kết tài khoản ngoài scope task.

## Ghi nhận thay đổi để tiếp quản

Với thay đổi hành vi/API/schema/provider/kiến trúc, cập nhật cùng đợt:

1. Tài liệu chuẩn bị ảnh hưởng: config/modulemap, contracts, data sources, UI/spec hoặc guidehuman tương ứng; không chỉ thêm một ghi chú vào history.
2. CURRENT_STATE: trạng thái đang có, giới hạn và file cần đọc; không sao chép toàn bộ chi tiết từ các tài liệu chuẩn.
3. CHANGELOG: ngày, lý do, hành vi trước/sau, file/module, tương thích/migration, gate/bằng chứng và việc còn lại. Giữ kết quả cũ có ngày, không đổi ngày để làm mới kết quả.
4. ADR nếu chọn/đổi provider, contract boundary hoặc quyết định kiến trúc; ghi quyết định nào được bổ sung/thay thế. Không viết đề xuất chưa làm như implementation.
5. Handoff dẫn các mục trên; ghi commit/version chỉ khi có thật. Không đưa env/key/holdings vào tài liệu. Artifactignored có thể thiếu khi clone, nên luôn giữ tóm tắt kiểm chứng và cách chạy lại trong docs tracked.

Sửa chữ không đổi nghĩa không cần tạo entry rỗng hoặc chạy lại feed. Với docs đơn thuần, gate là `npm run check`; không suy kết quả đó thành build/API/browserPASS. Agent chỉ cập nhật các ghi nhận thuộc phạm vi việc đã làm hoặc bằng chứng đã đối chiếu.
