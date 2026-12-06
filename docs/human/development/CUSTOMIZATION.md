# Custom giao diện, height và constants

## Quan sát mẫu trước khi sửa

Chạy `npm run dev`, mở [UI lab](http://127.0.0.1:3000/dev/ui). Có palette, button/input/badge/state và khung chart theo height thật. Thử màu/kéo height chỉ đổi preview trên trang lab, chưa ghi source hoặc tác động giá.

Bấm “Sao chép JSON”, ghép các khóa thay đổi vào [token gốc](../../../config/theme/tokens.json), rồi chạy:

```sh
npm run tokens
npm run check
```

Next nhận CSS mới bằng hot reload. Không sửa [theme.css](../../../apps/web/src/app/theme.css) trực tiếp vì lần sinh sau sẽ ghi đè. Kiểm tra tương phản/focus khi đổi chữ/nền; check palette không thay việc xem màn hình thật.

## Bản đồ nơi cần sửa

| Muốn đổi | File nguồn | Khóa ví dụ |
| --- | --- | --- |
| Màu chính/nền/tăng giảm | `config/theme/tokens.json` → `color` | `accent`, `panel`, `positive`, `negative` |
| Height chart | cùng file → `layout` | `chart-height*`, `chart-widget-extra`; workspace `/charts` dùng `chart-workspace-min/reserve/mobile` |
| Topbar/sidebar/control/bảng | cùng file → `layout` | `topbar`, `topbar-mobile`, `sidebar`, `sidebar-tablet`, `sidebar-mobile`, `control-height`, `table-row-height` |
| Breakpoint/preset thiết bị | [config/responsive.json](../../../config/responsive.json) | tablet/desktop/wide, profiles width/height |
| Font/spacing/radius | cùng file | `font.label`, `space.4`, `radius.md` |
| Tên/locale/múi giờ | [config/app.ts](../../../config/app.ts) | `name`, `locale`, `timeZone` |
| Menu/route | [config/navigation.ts](../../../config/navigation.ts) | `label`, `href`, `id` |
| Mã tài sản/mapping | [config/instruments.ts](../../../config/instruments.ts) | ID/sàn/currency/provider symbol; không đặt giá vào đây |
| Polling/cache/timeout/khung nến | [config/market-data.ts](../../../config/market-data.ts) | `clientPollMs`, `snapshotTtlMs`, `intervals` |
| Ngưỡng chỉ báo | cùng file | `rvolLookback`, `emaFast`, `emaSlow`, `indicatorVersion` |
| Preset bộ lọc | [config/screener-presets.json](../../../config/screener-presets.json) | điều kiện AND, null không qua so sánh số |
| Feature flags | [config/features.ts](../../../config/features.ts) | không bật org khi chưa có backend quyền |
| Ranh giới kiến trúc | [config/architecture.json](../../../config/architecture.json) | screen/provider/domain/docs |
| Control trên lab | [config/ui-lab.ts](../../../config/ui-lab.ts) | color keys, dimension min/max |

Trang Thị trường ưu tiên Việt Nam/VNINDEX theo cấu hình hiện tại; chart có mặc định riêng trong config/app.ts và config/chart.ts.

## Header nhịp sóng và chiều cao chart

HeaderPulse ở components/shell/HeaderPulse.tsx dùng SVG từ mẫu ECG, màu semantic positive và một vệt sáng chạy chậm. Đây chỉ là trang trí, không báo nguồn realtime. Đổi tốc độ tại config/theme/tokens.json → motion.header-pulse-duration; chiều cao/maxwidth tại layout.header-wave-height/header-wave-max. prefers-reduced-motion giữ sóng tĩnh. Sóng là flex item giữa breadcrumb và tìm kiếm, co theo khoảng trống thực, không dùng left/right phần trăm; SVG giữ tỷ lệ và crop nhẹ. Mobile ẩn để ưu tiên thao tác. pointer-events none, không tăng height header hoặc chặn nút.

Trang Biểu đồ dùng grid/flex lấp phần còn lại của 100dvh sau topbar, thay cho ép Pro/widget tối thiểu480–560px. Identity/giá gom thành chart-summary-bar; các công cụ chính và thanh range luôn ở cạnh canvas. Thông tin phụ và nguồn mở thành bảng nổi có cuộn riêng, không đẩy canvas ra dưới màn hình. Các chart ngoài trang workspace giữ height token riêng. Xem section chart viewport ở styles/application.css nguồn, rồi npm run tokens; không sửa generated layout.css.

## Ví dụ token

```json
{
  "color": {"accent": "#e3b66c"},
  "layout": {"chart-height": "400px", "chart-height-mobile": "300px"}
}
```

Đây là **patch minh họa**, ghép vào token hiện tại, không thay cả file bằng object trên. Component dùng `var(--color-accent)` và `var(--layout-chart-height)`.

CSS bố cục nền ở [foundation.css](../../../apps/web/src/styles/foundation.css); component và màn hình Next ở [application.css](../../../apps/web/src/styles/application.css). Ưu tiên sửa token trước; chỉ đổi CSS khi cần thay bố cục/hành vi responsive.

## Cấu trúc frontend

```text
app/           Route, layout, API và trang dev
features/      Screen theo nghiệp vụ
components/    Shell, primitive và chart adapter dùng chung
lib/hooks/     Request/lưu trữ browser-local
lib/domain/    Decimal, danh mục, filter và chỉ báo
lib/server/    HTTP/cache/service/provider thật
```

Tạo screen trong `features/`, ghép bằng page mỏng ở `app/`. Component dùng API ứng dụng; thêm provider ở `lib/server/providers`, chuẩn hóa về `contracts/domain.ts`. Thêm field phải cập nhật JSON Schema và test.

Xem [format responsive và mẫu media query](RESPONSIVE.md). Sửa source CSS cũng phải chạy `npm run tokens` để sinh `app/layout.css`; không import trực tiếp CSS chứa alias vào globals.

## Trước khi bàn giao

- Xem desktop, 1024px, 390px; bảng chỉ cuộn trong region.
- Đổi mã, dùng bàn phím, xem loading/lỗi/mã chưa có giá.
- Kiểm tra dấu tăng/giảm, đơn vị USDT/VND và timestamp.
- Chạy check/typecheck/test/build theo tác động. Đổi provider cần gọi thử thật bằng verify:api; fixture không chứng minh tích hợp đã hoạt động.

Chart workspace: `config/chart.ts` giữ `defaultView`, `widget` và `groups` cột trái. `config/instruments.ts` giữ `tradingViewSymbol`, `chartNote` và giới hạn nhúng `widget=false` đã kiểm tra; không suy khả năng nhúng từ API. Xem [watchlist/chart](WATCHLISTS_CHARTS.md).

## Chỉnh độ thoáng và tiêu đề

Từ05/12/2026, theme có nhóm `rhythm` để chỉnh khoảng cách thống nhất: `title-content`12px, `label-value`8px, `group-gap`16px, `panel-inset`20px, `workspace-inset`12px, `section-gap`24px, `legend-gap`16px. Sửa ở config/theme/tokens.json rồi chạy `npm run tokens`; khi chạm tooltip chartVN chạy thêm `npm run chart:build`.

`InstrumentHeading` trong components/ui là mẫu dùng cho mã và tên tài sản; titlepage dùng `PageHeading`. Dùng fontworkspace-title22px cho trang có chart, panel-title18px cho tiêu đề khối, nhãn thao tác14px, đoạn giải thích16px. Tên tài sản và số liệu cần khoảng riêng; tránh nối tên công ty ngay sát mã hoặc dùng cỡ metadata cho đoạn hướng dẫn.

Trang có chart lấy phần chiều cao còn lại của màn hình. Sau khi tăng padding, kiểm tra lại mobile/ngang/laptop để chart vẫn hiện đầy đủ; ưu tiên nhãn responsive ngắn có tên truy cập đầy đủ, không giảm cỡ chữ tùy tiện. Phần quản lý danh sách theo dõi nằm trong Quản lý danh sách để các thao tác ít dùng không lấn nội dung quan sát.
