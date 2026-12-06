# Custom responsive theo thiết bị

Dự án có một giao diện đáp ứng theo chiều rộng viewport, không tách bản mobile/tablet/desktop thành các website riêng.

## Nguồn cấu hình

| Thành phần | File nguồn | Cách áp dụng |
| --- | --- | --- |
| Breakpoint, preset xem trước | [responsive.json](../../../config/responsive.json) | Sửa ngưỡng hoặc thêm profile width/height |
| Màu, spacing, kích thước | [tokens.json](../../../config/theme/tokens.json) | Sửa semantic token, không rải số vào screen |
| Bố cục nền | [foundation.css](../../../apps/web/src/styles/foundation.css) | Rule dùng alias responsive |
| Bố cục component | [application.css](../../../apps/web/src/styles/application.css) | Thêm rule cho component dùng chung |
| Control chỉnh height/màu trên lab | [ui-lab.ts](../../../config/ui-lab.ts) | Thêm khóa token và min/max của slider |

Chạy `npm run tokens` sau khi sửa bất kỳ nguồn CSS/token/breakpoint. Lệnh này sinh `app/theme.css` và `app/layout.css`; không sửa hai file sinh. Next hot reload khi các file đầu ra đổi. `npm run check` phát hiện đầu ra không khớp nguồn.

## Format hiện tại

```json
{
  "breakpoints": { "tablet": 768, "desktop": 1200, "wide": 1600 },
  "compactHeight": 600,
  "profiles": [
    { "id": "mobile", "label": "Mobile", "width": 390, "height": 844 }
  ]
}
```

Đây là ví dụ format; khi custom hãy giữ các profile đang dùng hoặc ghép profile mới vào mảng, không thay cả file chỉ để thêm một thiết bị.

| Phạm vi | Hành vi |
| --- | --- |
| <768px | Drawer điều hướng, heading/action xuống dòng, một cột nội dung; metrics hai cột; bảng cuộn trong region |
| 768–1199px | Sidebar hẹp, pane phụ xuống dưới; chart API cao theo token tablet |
| >=1200px | Sidebar đầy đủ, chart và danh sách bên cạnh |
| >=1600px | Bố cục tận dụng màn hình rộng theo content-max |

Chiều cao API chart: `chart-height-mobile` 290px, `chart-height-tablet` 320px, `chart-height` 350px. Widget TradingView cộng `chart-widget-extra` 150px cho toolbar. Topbar/sidebar/control/table-row có token riêng; CSS alias chọn token phù hợp.

## Mẫu rule cho dev

```css
/* Trong src/styles/application.css — cú pháp nguồn được compiler của dự án thay thế. */
@media (--mobile) { .your-component { grid-template-columns: 1fr; } }
@media (--tablet) { .your-component { gap: var(--space-4); } }
@media (--tablet-down) { .your-component { min-width: 0; } }
@media (--short) { .your-component { gap: var(--space-1); } }
@media (--wide) { .your-component { max-width: var(--layout-content-max); } }
```

Alias không phải media query native có thể import thẳng vào browser. Bộ sinh trong [build-tokens.mjs](../../../scripts/build-tokens.mjs) chuyển alias thành query chuẩn từ config, giữ thứ tự cascade của hai file nguồn. Globals chỉ import CSS đã sinh.

## Quan sát trên UI lab

Chạy `npm run dev`, mở `/dev/ui`. Chọn preset 360, 390, 768, 1024, 1440 hoặc 1920px trong “Xem trước responsive”. Iframe có đúng width/height từ config; màn hình rộng hơn vùng chứa được cuộn trong khung xem trước.

Đây là ứng dụng thật cùng origin và viewport CSS, không mô phỏng iOS/Android, DPR, touch hay bàn phím ảo. Preview đọc API công khai; danh mục local dùng chung với tab chính. Màu/height đang thử ở lab chưa truyền sang iframe đến khi ghi token và sinh CSS.

Trước khi bàn giao: kiểm tra thêm browser DevTools/device thật, đổi hướng màn hình, zoom chữ, drawer bằng bàn phím, tên tài sản dài và bảng cuộn ngang. Không kết luận tương thích mọi thiết bị chỉ từ các preset này.

## Market và workspace biểu đồ (05/12/2026)

Hai màn hình dùng toàn bộ chiều cao viewport100dvh. Header có chiều cao thực, vùng nội dung nhận phần còn lại bằng flex; không tự trừ72/64px trong screen. AppShell đo content-box của main qua ResizeObserver, đặt `--workspace-height` cho stage thị trường. Chart kỹ thuật không cần cuộn trang; Market có thể cuộn xuống thông tin và10phiên ở phía dưới.

Dưới1200px, danh sách chọn mã mở bằng dialog để dành chiều rộng cho chart. Với viewport cao≤`compactHeight` (mặc định600px), alias `--short` làm gọn header, nội dung lặp và chuyển explorer kỹ thuật thành dialog cả trên desktop. Các thông tin giá, đơn vị, độ mới và thời điểm vẫn giữ gần chart. Market nhóm thị trường có thể chọn trong dialog khi màn hình thấp.

Token `topbar-compact`, `market-compact-actions` điều khiển header và khoảng dành cho hành động trên màn hình thấp. `chart-height*`/`market-chart-height*` phục vụ vùng chart độc lập; chúng không ép min-height vào stage vừa viewport. Không sửa file CSS sinh. Các profile mới laptop1366×768 và mobile ngang844×390 có trong UI lab.

Biểu đồ tổng quan tự fit lại khoảng đang xem khi resize/xoay. Màn hình rất thấp vẫn giới hạn độ chi tiết; mở Toàn màn hình chart kỹ thuật để có thêm không gian. Cần kiểm tra bàn phím ảo, zoom chữ và thiết bị thật riêng trước phát hành rộng.

## Danh mục của tôi

Danh mục cũng dùng viewport-shell/content-box của main. Desktop có danh sách và chart cạnh nhau, dưới1200px mở picker dialog. Mobile ưu tiên NAV/P&L; cash ở context, vốn chi tiết trong disclosure/chi tiết. Với --short, tổng quan/currency ở picker, dòng chọn mã có NAV/P&L; chart được ưu tiên. Các token mới có prefixportfolio ở layout và config/portfolio.ts giữ ranges/sort. [Hướng dẫn](../usage/PORTFOLIO_HOME.md).
