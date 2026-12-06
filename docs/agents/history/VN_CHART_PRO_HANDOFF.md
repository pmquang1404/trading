# Bàn giao Pro chart Việt Nam và UX — 24/11/2026

## Phạm vi

User yêu cầu bổ sung các khả năng custom chart Việt Nam và giảm rối UI. Tích hợp Pro0.1.1/core9.8.12 cho SSI/VCI/FPT/VNINDEX với feed DNSE hiện có; đổi workspace sang header giá, chart trọng tâm, tools on-demand, insights mở từng mục. Không đổi upstream/provider/auth/trading hoặc dữ liệu danh mục người dùng.

## File ownership

- config/chart-engine.ts, config/theme/tokens.json, config/architecture.json.
- apps/web/src/chart-engine/*: frame/Datafeed/locale/CSS/core bridge/accessibility.
- components/market/ProChart.tsx, InstrumentChart.tsx, ChartExplorer.tsx; features/charts/ChartScreen.tsx; shell AppShell.tsx; styles/application.css và generated token outputs.
- scripts/build-chart-engine.mjs, package.json + lock/workspace dependencies + gitignore generated assets.
- domain/pro-chart.ts và tests/pro-chart.test.ts; human VN_CHART_WORKSPACE.md/research và agent architecture/spec/template/indices.

## Hành vi

Toàn bộ toolbox/chỉ báo của pinned Pro được đưa vào chart, locale Việt; chỉ frame1m/1d đã có nguồn. Native chart settings, persist styles/indicator params và drawings riêng mã/khung. Drawing toolbar ẩn mặc định; đóng mở ở host. Giá vốn/quote/8 mức giá local không gửi upstream; PNG/CSV tải khi người dùng bấm. Không có background alerts/orders/Pine.

iframe nội bộ giải quyết lifetime của upstream wrapper thiếu public dispose. Public core API decorator capture instance; không monkey-patch private field/bundle. Hủy iframe khi mã/period đổi, origin+source guard, server API vẫn whitelist; lỗi hiển thị và thử lại. Pro asset build local, khóa versions và license đi kèm; npm run dev/build tạo bundle. Đổi source khi server dev đang chạy cần npm run chart:build.

## Kiểm chứng

- PASS check cấu trúc/source boundary/token/link (172 files); typecheck và 38 tests đều pass.
- PASS production build Next16.4.6 gồm host wrapper, recovery/accessibility và bundle chart local. Sửa cuối tránh reset cờ history initial trong subscribe; typecheck và chart build chạy lại sau sửa.
- PASS HTTP local charts và bốn asset HTML/JS/CSS; daily API status ok: SSI3663, VCI2341, FPT3663, VNINDEX6341 nến. Đây là API thật, không chứng minh renderer hoặc realtime.
- NOT RUN browser desktop/tablet/mobile/keyboard: CUA getBrowser trả “The browser access host is unavailable”. Đã kết thúc phiên CUA bằng completion_summary; không dùng browser-control khác để vượt giới hạn.

## Giới hạn và việc cần nghiệm thu trực quan

Chưa quan sát canvas Pro thật/luồng click trong trình duyệt. Ưu tiên kiểm tra init, nội dung toolbar, mở native modal, đổi mã/1m/1d, vẽ/kéo/khóa/ẩn/xóa/reload, mức giá/giá vốn, PNG/CSV và iframe resize. Kiểm tra width360/768/1440, dialogs keyboard/return focus, modal scroll khi chart thấp. Không coi CSS media query là bằng chứng đã test thiết bị.

Daily giữ tất cả nến nhưng core min1px/nến giới hạn fitToAll trên màn hình nhỏ; minute chỉ300nến. Adjustment/source SLA/realtime/quyền thương mại DNSE chưa xác minh. Không migrate drawings từ Lightweight hoặc overwrite corrupted keys.
