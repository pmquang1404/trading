# Bàn giao sửa deploy Vercel — 06/12/2026

## Kết quả và phạm vi

Người dùng yêu cầu kiểm tra lỗi trong Safari và sửa deploy. Safari đang mở project `web` trên Vercel, không có production phục vụ. Deployment commit192e765 compile xong rồi fail vì Next không nhận đủ TypeScript/@types. Không có bằng chứng đây là lỗi Safari rendering.

Thêm `apps/web/vercel.json` cho rootapp=`apps/web`, include outside-root bật. Cài dependency từ lockfile gốc với `--include=dev`; build qua pipeline gốc để sinh theme/layout/chart assets trước Next. TS và các types chuyển từ root sang workspace app, không nâng version. Next trace thêm các Markdown trong whitelist công bố để tải tài liệu hoạt động ở function production. Fixcommit `0ad65b2` đã push lên main.

Files: app/root package.json và lockfile; app vercel.json/next.config.ts; module map, CURRENT_STATE/CHANGELOG/UI architecture/human operations. Không đổi provider/APIcontract, tiền, UI hoặc local storage. Không migrate, không thêm mock, không cần ADR provider mới. Không chép `.env.local`/secret; trên Vercel chỉ thêm4config Production khớp opt-in local hiện có: DNSE_EXPERIMENTAL_ENABLED=true, CAFEF_EXPERIMENTAL_ENABLED=true, VN_TRADING_EXPERIMENTAL_ENABLED=true, VN_TRADING_SOURCE=dnse. Repo defaults vẫn false; Preview/Development không được tự bật.

## Kiểm chứng local mới

- Build chính PASS, typecheck/check PASS.
- Cài mới source ở thư mục thử riêng, không `.env.local`, node_modules hoặc output cũ: `npm ci --include=dev --offline` và `npm run build` PASS. Npm báo55packages thêm,57audited tại lần này; không coi đây là security audit toàn diện.
- Trace function tài liệu có đủ17Markdown và các file tồn tại. Không publish mọi file hoặc raw filesystem.
- Không chạy lại domain/APIupstream tests vì patch chỉ build/artifact; các kết quả76test ngày05/12 giữ ngày riêng.

## Production và giới hạn

- [Production công khai](https://web-alpha-rust-19.vercel.app) đã phục vụ. Vercel báo Ready cho deployment13dTYVYVpBeSM1g6MjQthggFWg8q của fixcommit0ad65b2; sau đó redeploy FzXxCr3AxMwCu3T4HRGxoCEUuj1g áp dụng4config Production, API/Safari đã đọc được dữ liệu VN.
- HTTP production đúng content-type, không redirect: Portfolio/Market/Charts200, frameHTML/JS/CSS và proCSS200,2Markdown tải200; IDkhôngwhitelist404. Trace17file chỉ là kiểm chứng build; HTTP xác nhận2tài liệu đại diện trên function thật.
- `/api/market`:20quotes,10mãVN có giá tại lần kiểm. VNINDEXdaily trả6349nến, asOf04/12/2026; catalogFPT trả5kết quả; snapshotFPT trả trạng thái stale với timestamp04/12; định giáVNINDEX trả ok/delayed, asOfnull giữ nguyên. Đây là quan sát ngày06/12, không chứng minh realtime/quota hoặc độ phủ toàn sở.
- Safari macOS: Portfolio empty, Market và BTCwidget tải; sau khi bật Productionconfig, chartFPT có nến/volume,3671nến từ20/03/2012–04/12/2026, mặc định1năm. Không nhập số dư thử hoặc sửa storage người dùng. Chưa QA iPhone, mọi công cụ chart hoặc fullscreen.
- Branchalias `web-git-main-pmquang1404s-projects.vercel.app` có Vercel protection: HTTPkhôngđăngnhập redirect đếnlogin trảHTML200. Không tính kết quả này là smokeAPI; dùng productiondomain công khai. Không tắt bảo vệ deployment.
- Vercel có cảnh báo npm cache-dir/install-scripts esbuild; buildchart và Next vẫn thành công. Không bỏ kiểm tra hoặc mở quyền installscript rộng để làm hết cảnh báo.
- Proofignored `artifacts/local/vercel-deploy-2026-12-06.json`; không có secrets/holdings. Không mô tả kết quả runtime này là quyền thương mại, SLA hoặc nghiệm thu mọi trình duyệt.
