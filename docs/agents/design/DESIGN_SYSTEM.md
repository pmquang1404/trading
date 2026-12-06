# Design system của SÓNG

Tên **SÓNG / Investment workspace** là tên làm việc. Thiết kế dark-first, tập trung đọc chart và quản lý danh mục; light theme là phần mở rộng. Tham khảo [khảo sát giao diện](../../human/design/REFERENCE_REVIEW.md), không xem website tham khảo là hợp đồng thiết kế.

## Nguồn chuẩn và token

Nguồn giá trị máy đọc: [config/theme/tokens.json](../../../config/theme/tokens.json). Khi sửa token, chạy npm run tokens để sinh app/theme.css và kiểm tra lại tương phản; không tạo palette riêng trong từng màn hình.

| Vai trò | Giá trị ban đầu | Cách dùng |
| --- | --- | --- |
| Background | `#0c0f14` | Nền app |
| Panel | `#131820` | Chart, bảng, vùng chức năng |
| Text | `#edf1f7` | Nội dung chính |
| Muted | `#9aa7ba` | Chú thích và thông tin phụ |
| Primary amber | `#e3b66c` | Hành động chính, tab đang chọn |
| Positive | `#58d3a0` | Biến động tăng/lãi |
| Negative | `#ff7f87` | Biến động giảm/lỗ |
| Blue | `#82b7ff` | Link và thông tin hỗ trợ |

## Kích thước và thứ bậc

- Body tối thiểu 16px; nhãn tác vụ thường dùng tối thiểu 14px; metadata phụ 12–13px. Dùng `rem`, hỗ trợ phóng to chữ.
- Tiêu đề trang 28–32px, tiêu đề panel 18–20px, số liệu nổi bật 24–32px. Không dùng toàn chữ hoa cho đoạn dài.
- Nhịp khoảng cách đề xuất 4, 8, 12, 16, 24, 32px; nội dung panel có padding 16–24px.
- Border mảnh và surface tạo nhóm; chỉ dùng bóng khi cần phân biệt lớp nổi. Bo góc nhất quán theo token.
- Số tài chính dùng chữ số tabular, căn phải trong bảng; mã chứng khoán căn trái, đậm hơn tên công ty.

## Bố cục responsive

| Kích thước viewport | Hành vi |
| --- | --- |
| Dưới 768px | Sidebar chuyển thành drawer; nội dung một cột; chart và bảng không ép nhỏ chữ |
| 768–1199px | Navigation thu gọn; watchlist/detail chuyển thành tab hoặc nằm dưới chart |
| Từ 1200px | Sidebar có nhãn; chart và bảng theo dõi đặt cạnh nhau; có thể thêm pane chi tiết |

Bảng rộng có vùng cuộn ngang được đặt tên; chỉ vùng bảng được tràn, không để toàn trang tràn ngang. Chuyển mã giữ ngữ cảnh workspace và không tự đổi đồng tiền báo cáo.

## Component và trạng thái

- Dùng chung `AppShell`, `WorkspaceSwitcher`, `InstrumentSearch`, `QuoteValue`, `DataStatus`, `MetricCard`, `DataTable`, `FilterBar`, `ChartPanel` và `StatePanel`.
- Mỗi màn hình phải xác định trạng thái loading, empty, error, dữ liệu thiếu và quyền không đủ. Không dùng số 0 giả để lấp trạng thái.
- Nút chính một mục đích rõ; nút phụ có mức nhấn thấp hơn. Biểu tượng đơn độc phải có accessible name. Không dùng mũi tên trang trí trên nút/link.
- Tác vụ nguy hiểm như xóa giao dịch hiển thị đối tượng và kết quả; lỗi nhập dữ liệu nằm gần trường gây lỗi.
- Nút có trạng thái disabled hoặc pending khi cần; thao tác lặp không tạo giao dịch trùng.

## Ngữ nghĩa tài chính và khả năng truy cập

- Tăng/giảm có dấu `+`/`−` hoặc nhãn tương đương; màu không là dấu hiệu duy nhất.
- Hiển thị đơn vị VND, cổ phiếu, phần trăm và khoảng thời gian của metric. Rút gọn số phải có giá trị đầy đủ có thể đọc được.
- Runtime không có fixture; mẫu component chỉ ở dev lab, test fixtures không là nguồn ứng dụng; `LIVE`, `EOD`, `STALE` mô tả feed; `OPEN`/`CLOSED` mô tả phiên và được hiển thị riêng.
- `asOf` trình bày theo Asia/Ho_Chi_Minh mặc định; vẫn lưu timestamp UTC. Trạng thái lỗi feed không bị che bằng dữ liệu demo.
- Focus bàn phím rõ, thứ tự tab theo thứ tự đọc, Escape đóng dialog/drawer, trả focus về nút mở. Không tạo modal không thể thoát bằng bàn phím.
- Mục tiêu tương phản WCAG AA: chữ thường tối thiểu 4.5:1, chữ lớn 3:1, thành phần tương tác/focus 3:1 khi áp dụng. Kiểm tra trên surface thực, không chỉ so với nền trang.
- Tôn trọng `prefers-reduced-motion`; không flash toàn dòng giá liên tục; nội dung biểu đồ có tóm tắt văn bản/bảng dữ liệu tương đương khi cần.

Xem mẫu và thử height/màu tại `/dev/ui` (development). Guide cho dev ở `docs/human/development/CUSTOMIZATION.md`. Chiều cao chart/control/topbar lấy từ nhóm layout của token, không khai báo trong feature.

Một thay đổi design system phải nêu ảnh hưởng tới component đang dùng, viewport và trạng thái dữ liệu; thay đổi cục bộ thông thường chỉ cần tái sử dụng token hiện có.

Breakpoint/preset runtime nay đọc từ config/responsive.json. Xem docs/human/development/RESPONSIVE.md về format và compiler alias; CSS output app/layout.css được sinh, không sửa trực tiếp. Height chart có token riêng mobile/tablet/desktop; widget thêm chart-widget-extra cho toolbar. Các profile ở UI lab là viewport CSS, không là device emulation đầy đủ.

HeaderPulse: SVG ECG trang trí aria-hidden, pointer-events none, flex item co theo khoảng trống thật giữa hai nhóm header; không tăng height topbar. Không dùng offset% gây lệch/đè tìm kiếm. SVG giữ tỷ lệ, height32px/maxwidth640px từ token, mobileẩn; lớp nền mờ và segment chạy9s giảm glow, không flash/không biểu đạt freshness; reduced-motion giữ sóng tĩnh. Duration/dimensions ở theme tokens, không dùng JS timer hoặc request dữ liệu.

Chart workspace hiện dùng flex100dvh với topbar chiếm chiều cao thực; stage grid summary/canvas/insights và flex canvas. Không áp min-height480–560px của standalone chart vào workspace. Nội dung phụ popup có max-height và scroll riêng; không cắt/xóa chức năng để vừa màn hình. Pro source và help mở overlay; identity/quote compact, action vẽ/mức giá/fullscreen/export giữ gần canvas. Khi sửa, kiểm tra desktop/ngang thấp/mobile với browser nếu khả dụng; code CSS không chứng minh đã đo viewport thực.


Quy ước product hiện tại: thông tin nhà cung cấp/API/cache/kiến trúc chuyển về Docs và Markdown. Màn hình đầu tư giữ trạng thái thời gian/độ mới/đơn vị, thiếu/cũ và nhãn công cụ tài chính cần để hiểu số liệu. Không dùng tên nguồn trong tiêu đề giá, bảng hoặc banner. Không xóa metadata trong contract hoặc che attribution thuộc thư viện/widget.

Cập nhật05/12/2026: Market cũng có stage vừa main; thông tin phụ bên dưới và thống kê overlay. compactHeight trong responsive.json sinh --short; không suy chiều cao header từ breakpoint. Xem UI_ARCHITECTURE và VIEWPORT_LAYOUT_HANDOFF để tiếp quản quy tắc và kết quả đo có ngày.

## Thứ bậc và nhịp đọc — 05/12/2026

Source mới: `tokens.rhythm` và `font.workspace-title`/`font.title-mobile` trong theme, shared `components/ui/InstrumentHeading.tsx`. Page thông thường28px/mobile25px; workspace Market/Portfolio22px để giữ canvas; panel/instrument18px, subtitle/nhãn tác vụ14px, metadata13px. Paragraph giải thích16px/lineheight1.65 cả mobile; không dùng metadata scale cho đoạn văn.

Title→description12px; label→value8px; nhóm thông tin16px; panelinset20px (workspace12–16px theo vùng); khoảng section24px. Mã/tên/giá/nút là các nhóm riêng: InstrumentHeading dùng heading đúng cấp và paragraph tên có title đầy đủ; Market/Charts xếp tên dưới mã, Portfolio desktop có thể cùng hàng với gap16px. Tên trên mobile được thu gọn theo capability picker, không dính vào ticker.

Các trang có chart tiếp tục dùng flex main thực, không tăng min-height để bù khoảng đệm. Mobile dùng nhãn tab ngắn có aria-label đầy đủ và nút Thêm gọn; không làm nhỏ chữ để nhét thêm nút. Giữ units/freshness/asOf/missing/stale và attribution. TooltipPro có colon giữa nhãn/giá trị, margin đọc từ rhythm; sửa source frame/locale, build lại asset, không sửa bundle.

Watchlist management mặc định đóng trong native details; picker/xem mã là nội dung chính. Docs/settings/explanatory cards có padding và body scale chung. Workspace trình bày trạng thái chưa mở với ngôn ngữ sản phẩm, điều kiện backend nằm trong Docs; không mô phỏng cộng tác. Khi custom cần đo lại core canvas>0, bottom trongviewport; kiểm tra header longtext/paragraph và bàn phím, không chỉ đọc CSS.
