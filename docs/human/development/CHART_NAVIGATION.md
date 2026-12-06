# Chọn thị trường và mở biểu đồ

Trong **Biểu đồ kỹ thuật**, dùng bộ chọn ở đầu danh sách bên trái:

| Nhóm | Các mã ban đầu |
| --- | --- |
| Việt Nam | VNINDEX, SSI, VCI, FPT và các mã Việt Nam trong catalog |
| Mỹ | AAPL, MSFT, NVDA, Dow Jones |
| Forex | EURUSD, GBPUSD, USDJPY |
| Coin | BTC, ETH, SOL, BNB, XRP, ADA theo cặp USDT |
| Hàng hóa | Vàng, dầu WTI, dầu Brent |
| Yêu thích | Những mã bạn đã lưu trong danh sách đang chọn |

Bấm nhóm để mở mã mặc định. Ô tìm chỉ lọc mã trong nhóm hiện tại; không còn danh sách dài ghép mọi thị trường. Khi có nhiều mã, chỉ phần danh sách cuộn, bộ chọn thị trường vẫn ở trên. Bấm sao cạnh mã để thêm/bỏ khỏi danh sách đang chọn. Trong Yêu thích có dropdown đổi danh sách và liên kết quản lý.

Trên điện thoại, bấm **Chọn mã**. Bạn có thể đổi nhóm ngay trong cửa sổ này, chọn mã xong cửa sổ đóng. Nút đóng hoặc Escape trả lại focus về nút Chọn mã.

Những mã Việt Nam đã có dữ liệu phân tích mở chế độ **Phân tích**; những mã khác mở **Biểu đồ**. Mỹ và Forex mới có biểu đồ nhúng, chưa có giá riêng để định giá danh mục. Giá của các mã này xem trong biểu đồ; ứng dụng không tự sao chép giá từ biểu đồ sang danh mục.

Các trạng thái giá cũ, có thể trễ, chưa có giá và đơn vị vẫn hiển thị khi cần. Dow có biểu đồ US30 CFD tham chiếu, khác Dow cash; dầu trên biểu đồ CFD có thể khác giá dầu giao ngay.

Nguồn, API, cache, nhật ký kiểm tra giá và kiến trúc nằm tại **Hướng dẫn & tài liệu → Giới thiệu hệ thống, nguồn dữ liệu và trạng thái kết nối**, cùng các file Markdown dành cho developer/agents. Giao diện đầu tư chỉ giữ thông tin cần để sử dụng; chữ ghi công của thư viện/biểu đồ vẫn được giữ.

Tùy chỉnh nhóm/defaults tại `config/chart-groups.ts`, metadata mã tại `config/instruments.ts`, bộ màu/kích thước tại `config/theme/tokens.json`. Tài liệu kiến trúc cho agents: [UI_ARCHITECTURE](../../agents/architecture/UI_ARCHITECTURE.md), [CHART_WORKSPACE_SPEC](../../agents/design/CHART_WORKSPACE_SPEC.md).
