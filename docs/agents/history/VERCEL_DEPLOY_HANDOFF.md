# Bàn giao sửa deploy Vercel — 06/12/2026

## Kết quả và phạm vi

Người dùng yêu cầu kiểm tra lỗi trong Safari và sửa deploy. Safari đang mở project `web` trên Vercel, không có production phục vụ. Deployment commit192e765 compile xong rồi fail vì Next không nhận đủ TypeScript/@types. Không có bằng chứng đây là lỗi Safari rendering.

Thêm `apps/web/vercel.json` cho rootapp=`apps/web`, include outside-root bật. Cài dependency từ lockfile gốc với `--include=dev`; build qua pipeline gốc để sinh theme/layout/chart assets trước Next. TS và các types chuyển từ root sang workspace app, không nâng version. Next trace thêm các Markdown trong whitelist công bố để tải tài liệu hoạt động ở function production.

Files: app/root package.json và lockfile; app vercel.json/next.config.ts; module map, CURRENT_STATE/CHANGELOG/UI architecture/human operations. Không đổi provider/APIcontract, tiền, UI, env hoặc local storage. Không migrate, không thêm mock, không cần ADR provider mới.

## Kiểm chứng local mới

- Build chính PASS, typecheck/check PASS.
- Cài mới source ở thư mục thử riêng, không `.env.local`, node_modules hoặc output cũ: `npm ci --include=dev --offline` và `npm run build` PASS. Npm báo55packages thêm,57audited tại lần này; không coi đây là security audit toàn diện.
- Trace function tài liệu có đủ17Markdown và các file tồn tại. Không publish mọi file hoặc raw filesystem.
- Không chạy lại domain/APIupstream tests vì patch chỉ build/artifact; các kết quả76test ngày05/12 giữ ngày riêng.

## Production và giới hạn

Đang chờ Git/Vercel build và smoke/browser production; không đánh dấu deployed từ build local. Khi hoàn tất ghi URL/trạng thái và kiểm tra ở đây. Không thay env opt-in hoặc giả dữ liệu để làm production có giá. Chưa QA iPhone, mọi công cụ chart, quota/realtime hoặc điều kiện thương mại của nguồn.
