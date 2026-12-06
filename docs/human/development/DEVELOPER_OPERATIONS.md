# Phát triển, triển khai và vận hành SÓNG

Cập nhật: 24/11/2026. Tài liệu cho developer nhận source, người tự host và người chuẩn bị pilot. Đây là hướng dẫn con người; quy trình điều phối agents ở [docs/agents](../../agents/README.md), không trộn vào manual người dùng.

## Mục lục

1. [Trạng thái hiện tại](#1-trạng-thái-hiện-tại)
2. [Cấu trúc và luồng dữ liệu](#2-cấu-trúc-và-luồng-dữ-liệu)
3. [Lệnh và nguồn cấu hình](#3-lệnh-và-nguồn-cấu-hình)
4. [Quy trình phát triển theo loại thay đổi](#4-quy-trình-phát-triển-theo-loại-thay-đổi)
5. [Git workflow và CI](#5-git-workflow-và-ci)
6. [Triển khai từ Git lên môi trường Node](#6-triển-khai-từ-git-lên-môi-trường-node)
7. [Ví dụ tự host Linux](#7-ví-dụ-tự-host-linux)
8. [Đóng gói tài nguyên và Markdown](#8-đóng-gói-tài-nguyên-và-markdown)
9. [Quan sát và xử lý sự cố](#9-quan-sát-và-xử-lý-sự-cố)
10. [Cập nhật và rollback](#10-cập-nhật-và-rollback)
11. [Chuẩn bị scale theo từng bước](#11-chuẩn-bị-scale-theo-từng-bước)
12. [Mẫu bàn giao phiên bản](#12-mẫu-bàn-giao-phiên-bản)

## 1. Trạng thái hiện tại

Stack đang khóa qua package-lock: Next.js 16.4.6, React 19.3.1, TypeScript, npm workspaces. Renderer VN là KLineChart Pro 0.1.1/core 9.8.12; overview lịch sử dùng Lightweight Charts 5.3; gold/Dow có Symbol Overview hosted tham chiếu. Decimal.js xử lý tiền, Zod kiểm cấu trúc, SheetJS CE 0.20.3 chỉ phục vụ đọc XLS EIA phía server.

Bản hiện tại dành cho cá nhân/pilot kiểm soát phạm vi. Không có backend auth/ledger tổ chức, DB chính hoặc hệ thống lệnh. Cài được trên server không tự biến localStorage thành dữ liệu tài khoản.

`featureConfig.vietnamFeed=false` là cờ capability toàn thị trường cũ, không phải công tắc bật DNSE10 mã. Công tắc feed thực là biến server `DNSE_EXPERIMENTAL_ENABLED`. Không đổi feature flag rồi suy rằng API đã được cấp quyền.

## 2. Cấu trúc và luồng dữ liệu

```text
apps/web/src/app/              Pages/layout/API routes
apps/web/src/features/         Screen theo chức năng
apps/web/src/components/       Shell, UI, chart và thành phần dùng chung
apps/web/src/lib/hooks/        Fetch/lifecycle và state local phía client
apps/web/src/lib/domain/       Quy tắc, chuẩn hóa, Decimal, schema
apps/web/src/lib/server/       Service/cache/provider/HTTP
apps/web/src/chart-engine/     Source của iframe Pro nội bộ
apps/web/public/chart-engine/  Bundle sinh, không commit
config/                       Mặc định, endpoint, mapping, tokens, module map
contracts/                    Kiểu TypeScript và JSON Schema dùng chung
scripts/                      Tokens, chart bundle, project gates, verify API
tests/                       Unit tests và fixture có nguồn gốc
docs/human/                  Tài liệu người dùng/developer
docs/agents/                 Kiến trúc/quality gates/template cho agents
 skills/                      Các gói hướng dẫn portable của dự án
 archive/                     Prototype cũ, không là runtime dependency
```

Luồng ứng dụng:

```text
UI → API Next nội bộ → service/cache → provider → validate/normalize → contract → UI
Danh mục local → Decimal projection → quote cùng currency → valuation/overlay local
Widget hosted → nguồn widget riêng → chỉ hiển thị, không đọc iframe để tính NAV
```

Routes chính:

| GET | Hợp đồng/phạm vi |
| --- | --- |
| /api/market | Snapshot giá, signals, provider status, coverage |
| /api/market/candles?instrumentId=...&interval=1d | Nến đóng theo whitelist/capability |
| /api/market/history?instrumentId=... | Chuỗi quan sát ngày dài cho tổng quan |
| /api/market/sessions?instrumentId=... | Tối đa10 phiên đóng, OHLCV và so sánh phiên trước |
| /api/market/valuation?instrumentId=HOSE:VNINDEX | Hệ số định giá thử nghiệm, không thay quote |
| /api/documents?id=... | Markdown từ whitelist, không nhận đường dẫn bất kỳ |

Các response dữ liệu thiếu có thể trả HTTP 200 với status unavailable. HTTP 200 một mình không phải tiêu chí feed thành công; kiểm status, rows/points, currency, source, asOf và receivedAt. Unknown input trả400 hoặc404 tùy route.

## 3. Lệnh và nguồn cấu hình

### 3.1 Lệnh ở gốc repo

| Lệnh | Chạy khi nào? |
| --- | --- |
| npm ci | Nhận clone/lockfile mới, cài tái lập |
| npm run dev | Phát triển: tokens + chart build + Next dev |
| npm run tokens | Sửa token hoặc CSS nguồn chứa media alias |
| npm run chart:build | Đổi catalog/engine code/config dùng trong Pro iframe |
| npm run check | Kiểm cấu trúc/docs/link/config/token/ranh giới |
| npm run typecheck | Kiểm TypeScript |
| npm test | Unit tests offline |
| npm run build | Tạo bộ production, sinh lại tokens/chart assets |
| npm start | Serve production đã build, mặc định127.0.0.1:3000 |
| npm run verify:api | Gọi thật nhóm adapter công khai theo script |
| npm run verify:vn / verify:vnindex | Kiểm DNSE thật; đọc .env.local, cần opt-in |
| npm run format | Format source theo phạm vi script; có thể chạm nhiều file |

Không dùng verify mạng làm unit gate mặc định của mọi pull request: quota, giờ giao dịch và nguồn ngoài không ổn định theo code commit. Ghi bằng chứng network riêng khi thay provider/mapping.

### 3.2 Chọn đúng file để custom

| Mục tiêu | File chuẩn |
| --- | --- |
| Tên app, locale, currency mặc định | config/app.ts |
| Menu | config/navigation.ts |
| Metadata mã, market/kind/currency/capability | config/instruments.ts |
| Nhóm chart, default symbol, route scope | config/chart-groups.ts |
| Tập VN và các nhóm overview | config/markets.ts |
| Overview1 năm, quickcards, ranges/poll | config/market-overview.ts |
| Khung/poll/API endpoint/cache | config/market-data.ts |
| Chart workspace/renderer preferences | config/chart.ts, config/chart-engine.ts |
| Định giá CafeF | config/valuation.ts |
| Limits/keys watchlist | config/watchlists.ts |
| Màu, spacing, chart height | config/theme/tokens.json |
| Breakpoints/preset | config/responsive.json |
| CSS gốc | apps/web/src/styles/foundation.css, application.css |
| CSS sinh | apps/web/src/app/theme.css, layout.css |
| Danh mục Markdown được tải qua app | config/documentation.ts |
| Bản đồ module | config/architecture.json |

Không sửa bundle chart hoặc CSS sinh để làm thay đổi bền vững. Sửa nguồn rồi chạy generator. Không đưa secret vào JSON config hoặc script truyền xuống widget.

## 4. Quy trình phát triển theo loại thay đổi

### 4.1 UI/thay đổi bố cục

1. Đọc [design system](../../agents/design/DESIGN_SYSTEM.md), spec screen tương ứng và guide custom/responsive.
2. Chốt hành vi desktop/tablet/mobile và loading/empty/error/missing/stale.
3. Dùng token và shared components; thông tin API/provider để trong Docs, main giữ đơn vị/thời điểm/trạng thái.
4. Sửa CSS nguồn, chạy tokens.
5. Chạy check/typecheck, build khi tác động runtime/bundle.
6. Kiểm tra browser thực: khung hẹp/ngang thấp, focus, tìm/chọn mã, dialog/details, scroll và canvas.
7. Nếu không có browser khả dụng, ghi NOT RUN; ảnh/HTML/API không thay bằng chứng tương tác.

### 4.2 Thêm mã thị trường

1. Xác định ID có venue/cặp tiền, currency, kind, volumeUnit và providerSymbol riêng.
2. Phân biệt tradingViewSymbol với API provider mapping.
3. Thử payload thật, xác minh price multiplier, timestamp, lịch sử và trường thiếu.
4. Chỉ bật apiHistory/apiIntervals sau khi adapter thực hỗ trợ.
5. Mã chỉ widget phải đánh dấu chartOnly; không cho lọt vào snapshot/NAV/form danh mục như đã có quote.
6. Với VN, thêm cả DNSE whitelist, metadata và nhóm VN; mặc định mọi stocks-vn dùng local API renderer. Không sửa fallback để thử widget khi feed lỗi.
7. Rebuild Pro bundle khi catalog thay đổi.
8. Kiểm mapping/source/unit/order/duplicate/future/missing và cập nhật docs.

Không đưa một mã chưa có dữ liệu vào config rồi gọi đó là “đã tích hợp”. Các API ngoài có giới hạn sử dụng độc lập với quyền truy cập repository.

### 4.3 Thêm hoặc sửa provider

- Chỉ server giữ key; UI gọi API nội bộ.
- Thêm schema và normalizer; số tiền/giá giữ decimal string hoặc null.
- Tách asOf nguồn với receivedAt lúc nhận, không gia hạn receipt qua cache.
- Có timeout, giới hạn byte/row/page, coalesce và cooldown theo Retry-After khi có.
- Không biến lỗi page sau thành lịch sử đầy đủ của page trước.
- Không đưa fixture/archive vào runtime fallback.
- Test biến thể sai schema/unit/date, duplicate, stale,429 và khôi phục thích hợp.
- Lưu payload bằng chứng đã loại secret trong artifacts/local; không log URL có api_key.
- Cập nhật contract, producer, consumer, tests và catalog nguồn cùng lúc.

EIA không key hiện dùng published XLS, cùng cache6h cho quote/history. SheetJS có khóa phiên bản/CDN riêng; đừng đổi sang gói npm cũ chỉ vì cùng tên. Đọc [GLOBAL_MARKET_DATA](../data/GLOBAL_MARKET_DATA.md).

### 4.4 Sửa danh mục/storage

Đọc domain money/validation và [hợp đồng dữ liệu](../../agents/architecture/DATA_CONTRACTS.md). Kiểm Decimal, currency, missing/stale, gộp số dư và migration. Không đổi version để ép một bản lưu cũ qua validation; không ghi đè lỗi localStorage bằng document trống.

Khi có schema mới, viết migration và đường phục hồi cụ thể, ghi hướng dẫn trước nâng cấp. App chưa có server backup của vị thế để tự sửa sai cho người dùng.

## 5. Git workflow và CI

Một vòng làm việc thông thường:

```sh
git switch -c feature/your-change
npm ci
npm run check
npm run typecheck
npm test
npm run build
```

Sau khi sửa, kiểm lại các gate bị tác động. Review diff, commit các file nguồn/cấu hình/lockfile/docs liên quan. Không stage env, log hoặc artifact có dữ liệu cá nhân.

CI nên checkout đúng commit, dùng Node LTS đã chọn, cài bằng npm ci rồi chạy bốn gate code ở trên. Lưu log/build artifact cần thiết. Feed thử nghiệm có thể để tắt trong job build; unit/build không cần key broker. Job kiểm mạng thật nên tách riêng và giữ key trong secret store của CI.

Repository hiện chưa cung cấp sẵn workflow CI/Dockerfile/compose/reverse proxy hoàn chỉnh. Các phần dưới là cách cấu hình minh họa, không phải file đã được triển khai hay kiểm tra trên cloud của bạn.

## 6. Triển khai từ Git lên môi trường Node

### 6.1 Yêu cầu hosting

App có API server và đọc file Markdown/XLS, nên chọn môi trường chạy Node.js Next server hoặc nền tảng hỗ trợ Next server đầy đủ. Static export/GitHub Pages không thay thế backend API này. Đối chiếu [Next self-hosting](https://nextjs.org/docs/app/guides/self-hosting) và tài liệu đúng phiên bản đã cài trong node_modules/next/dist/docs.

Không mặc định gói hosting miễn phí sẽ đủ timeout, outbound network hoặc quota cho mọi adapter. Xác minh điều kiện của môi trường bạn chọn; guide không cam kết giá/gói của một nhà cung cấp hosting.

### 6.2 Thiết lập một deployment nhận code từ Git

| Cấu hình | Giá trị/cách kiểm tra |
| --- | --- |
| Working/root directory | Gốc monorepo để npm thấy package-lock, scripts, config và docs |
| Install command | npm ci |
| Build command | npm run build ở gốc |
| Runtime | Node phù hợp phiên bản đã kiểm thử |
| Start | Next production server của apps/web, bind/port theo hosting |
| Env | DNSE/CafeF opt-in và EIA_API_KEY tùy chọn trên server |
| Publish/output | Next server artifact; không chọn thư mục HTML tĩnh tùy ý |
| Files | Có chart bundle sinh và các Markdown whitelist |

Nếu nền tảng yêu cầu root=apps/web, phải bảo đảm vẫn có quyền dùng file ngoài app (config/contracts/docs/scripts/lockfile) và chạy script build gốc đúng cách. Không để auto-detect gọi chỉ `next build` trong app rồi bỏ qua bước tạo bundle chart.

#### Vercel — cấu hình của dự án

Đặt Root Directory=`apps/web`, Framework Preset=`Next.js`, bật **Include files outside the root directory in the Build Step**. Giữ Output Directory mặc định của Next.js. `apps/web/vercel.json` định nghĩa:

- Install: `cd ../.. && npm ci --include=dev` để cài từ lockfile gốc, có cả công cụ build.
- Build: `cd ../.. && npm run build` để sinh theme/layout, bundle chart rồi mới build Next.

Không đặt override trên dashboard trái với file này. TypeScript và các gói `@types` được khai báo tại workspace app; `esbuild` ở gốc phục vụ chart. Không bỏ qua typecheck để né lỗi thiếu dependency. `next.config.ts` dùng danh sách `config/documentation.ts` để đưa đúng17Markdown được công bố vào function tải tài liệu; thêm tài liệu vào whitelist sẽ cập nhật trace ở lần build sau.

Ngày06/12/2026, deploy đầu tiên thất bại ở bước TypeScript khi dùng lệnh build mặc định trong app. Đã kiểm tra bản sửa bằng cài mới không có `.env.local` và không có build output cũ. Khi deploy, môi trường Vercel vẫn cần cấu hình opt-in dữ liệu theo hướng dẫn; env trên máy không tự được đưa lên Git hoặc Vercel. Không bật nguồn chỉ để làm build thành công.

Kiểm tra sau deploy: trang `/portfolios/personal`, `/market`, `/charts`, các file `/chart-engine/`, tải `/api/documents?id=portfolio-home` và phản hồi API. Build thành công không chứng minh nguồn dữ liệu realtime hoặc Safari/iPhone đều đã được kiểm thử.

Production được kiểm tra ngày06/12/2026 tại [SÓNG online](https://web-alpha-rust-19.vercel.app). Đã thêm riêng môi trường Production các cấu hình DNSE_EXPERIMENTAL_ENABLED=true, CAFEF_EXPERIMENTAL_ENABLED=true, VN_TRADING_EXPERIMENTAL_ENABLED=true, VN_TRADING_SOURCE=dnse và redeploy; đây là các cờ thử nghiệm công khai khớp local, không phải khóa broker. Defaults trong repo và môi trường khác giữ nguyên. Lần kiểm này có10mãVN trả giá, chartFPT có nến/khối lượng trên Safari; timestampVN mới nhất04/12, không chứng minh realtime trong phiên. Dùng domainproduction để chia sẻ; branchalias có thể yêu cầu đăng nhập Vercel, trangloginHTML200 không là phản hồi API thành công.

Default npm start đang bind127.0.0.1:3000. Hạ tầng container/proxy quản lý cổng có thể yêu cầu0.0.0.0 hoặc cổng động; dùng lệnh Next trực tiếp phù hợp thay vì hy vọng biến PORT thắng flag3000 đã hardcode.

Ví dụ listener0.0.0.0:8080, sau khi build:

```sh
node node_modules/next/dist/bin/next start apps/web --hostname 0.0.0.0 --port 8080
```

Ví dụ đọc PORT do host cấp, cú pháp shell POSIX:

```sh
node node_modules/next/dist/bin/next start apps/web --hostname 0.0.0.0 --port "${PORT:-3000}"
```

Giữ nguyên process local của người khác khi thử deploy; dùng workspace/môi trường khác.

### 6.3 Bước kiểm tra sau deploy

1. `/market` và `/charts?symbol=HOSE:FPT` trả trang đúng.
2. `/chart-engine/frame.html` và các bundle con truy cập được.
3. `/api/market` trả JSON contract, không trang lỗi proxy.
4. Khi bật VN, `/api/market/candles?instrumentId=HOSE:FPT&interval=1d` có statusok và candles, không chỉ HTTP 200.
5. `/api/documents?id=user-manual` tải được Markdown UTF-8.
6. Kiểm cache/Retry-After/failure trong Docs, không công khai key trong response.
7. Browser thật kiểm CSP, widget, canvas, resize và localStorage trên HTTPS domain đích.

Thử với một browser profile mới để kiểm onboarding trống; không dùng dữ liệu danh mục của một thiết bị rồi giả định thiết bị khác phải nhìn thấy.

## 7. Ví dụ tự host Linux

Đây là mẫu điều chỉnh cho hạ tầng của bạn; tên user, đường dẫn và binary không được dự án tự tạo. Không chạy mẫu dưới tài khoản root nếu mục tiêu chỉ là phục vụ app.

### 7.1 Bố trí release

```text
/srv/song/releases/<commit>/   Source + dependency + build của một phiên bản
/srv/song/shared/song.env      Biến môi trường server, ngoài Git
/srv/song/current              Symlink tới release đang phục vụ
```

Chuẩn bị bằng quy trình quản trị của máy chủ: user chạy app có quyền đọc code/build/env và ghi cache Next nếu cần, không cần quyền quản trị toàn hệ thống. Không đặt file env dưới public hoặc trong thư mục được web server phục vụ tĩnh.

Clone đúng commit vào release mới, chạy npm ci/check/typecheck/test/build. Giữ env cần cho quá trình build/runtime theo cơ chế của hạ tầng; không chép key vào image công khai hoặc gửi qua log build.

### 7.2 Process manager/systemd mẫu

Tham khảo [systemd.service](https://www.freedesktop.org/software/systemd/man/latest/systemd.service.html). File minh họa, thay đường dẫn npm/Node bằng kết quả kiểm tra trên máy chủ của bạn. Nếu cài Node qua version manager, service không tự nạp shell profile; cần PATH/binary rõ.

```ini
[Unit]
Description=SONG Next.js server
After=network.target

[Service]
Type=simple
User=song
WorkingDirectory=/srv/song/current
Environment=NODE_ENV=production
EnvironmentFile=/srv/song/shared/song.env
Environment=PATH=/usr/local/bin:/usr/bin:/bin
ExecStart=/usr/bin/npm start
Restart=on-failure
RestartSec=5

[Install]
WantedBy=multi-user.target
```

Mẫu dùng npm start hiện tại, bind127.0.0.1:3000, phù hợp reverse proxy trên cùng máy. Nếu binary không nằm ở/usr/bin hoặc dùng cổng khác, sửa đúng trước khi bật service. Quản trị viên cài unit, kiểm tra cấu hình và xem journal; không đặt secret trực tiếp trong dòng ExecStart.

### 7.3 Reverse proxy và HTTPS

Tham khảo [proxy module chính thức](https://nginx.org/en/docs/http/ngx_http_proxy_module.html). Ví dụ block HTTP Nginx phía trước process local, cần sửa domain và tích hợp cấu hình HTTPS/chứng chỉ của hạ tầng:

```nginx
server {
    listen 80;
    server_name YOUR_DOMAIN;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_buffering off;
    }
}
```

Block trên chưa cấp chứng chỉ, chưa là cấu hình HTTPS hoàn chỉnh. Dùng quy trình chứng chỉ/DNS/firewall của hạ tầng. Trước reload Nginx, quản trị viên kiểm cú pháp. Không thêm cache dài cho mọi `/api/market` ở proxy: mỗi provider có chính sách độ mới riêng và route có Cache-Control thích hợp.

HTTPS/domain đích làm đổi origin so với localhost; phải có kế hoạch chuyển dữ liệu local nếu cần. Public website hiện vẫn chưa có auth; giới hạn truy cập pilot ở tầng hạ tầng nếu chưa muốn mở công khai. Tránh coi việc ẩn menu tổ chức là bảo vệ API.

## 8. Đóng gói tài nguyên và Markdown

### Chart assets

`npm run chart:build` tạo HTML/JS/CSS vào apps/web/public/chart-engine. File sinh bị ignore là chủ đích. Kiểm bước build thực sự chạy trong CI/image, rồi giữ thư mục này trong artifact phục vụ.

### Tài liệu Markdown

Route documents đọc filesystem tương đối từ project root. Danh mục file được whitelist ở config/documentation.ts. Artifact production phải có **đúng các đường dẫn docs/human và docs/agents cần đọc**.

Khi đóng gói standalone/serverless, cần cấu hình file tracing/include hoặc copy tương ứng; không mặc định mọi file Markdown ngoài apps/web sẽ được nền tảng tự mang theo. Test download trên artifact thật, không chỉ trên source checkout.

Không khắc phục404 bằng cách cho route nhận filesystem path từ query. Không whitelist .env, local backups hoặc thư mục artifact riêng.

## 9. Quan sát và xử lý sự cố

| Tầng | Cách kiểm tra | Diễn giải |
| --- | --- | --- |
| Browser UI | Console/Network, thao tác thực | Script/widget/CSP/hydration khác với upstream API |
| API app | HTTP status + JSON status/rows | 200 không bảo đảm có dữ liệu |
| Provider | Docs health, asOf/receivedAt/retryAt | Không log key hoặc URL chứa key |
| Cache | Receipt có giữ nguyên khi trả cache không | Không gia hạn dữ liệu cũ để giả mới |
| Runtime | Log process, memory, timeout | Phân biệt compile với network/parser error |
| Artifact | Tồn tại chart assets/Markdown | Source checkout đủ file chưa chứng minh artifact đã đủ |
| Storage người dùng | Origin/schema/version | Server deploy không chứa bản local của mỗi browser |

### Lỗi thường gặp theo nguồn

- VN unavailable: flag, metadata/map/currency/venue, DNSE health, daily source quality. Không fallback widget VN để che lỗi.
- Dầu REST429: kiểm đang dùng key riêng hay nhánh published; khi thiếu key runtime dùng XLS chính thức. Bảo toàn rate limit của từng endpoint.
- Download XLS406: Accept phải phù hợp binary; JSON Accept không dùng cho file Excel. Đã có test hồi quy.
- Vàng history: API chưa nối key; widget tham chiếu không phải history endpoint đã có dữ liệu.
- Dow cash: chưa có adapter là trạng thái capability, không sửa bằng việc ghi US30price vào DJquote.
- Widget lỗi: link mởtab là đường hỗ trợ; dữ liệu quote và iframe độc lập.
- localStorage lỗi: giữ nguyên bản hỏng và lấy bản sao trước khi sửa, không xoá để qua lỗi.

### Mẫu báo lỗi

Ghi commit/buildID, Node/npm/OS, route/mã/khung, thời điểm, status/đoạn JSON đã che dữ liệu riêng, bước tái hiện, kỳ vọng/thực tế và gate đã chạy. Không cần gửi toàn bộ snapshot portfolio hoặc env để phân tích một lỗi market public.

## 10. Cập nhật và rollback

Một release có thể làm theo:

1. Ghi commit/tag hiện tại và trạng thái người dùng cần giữ.
2. Sao lưu biến môi trường bằng công cụ vận hành, độc lập repository.
3. Build commit mới trong thư mục/release khác.
4. Chạy gate code và smoke trên cổng/môi trường thử riêng.
5. Kiểm artifact chart/docs và browser HTTPS.
6. Chuyển traffic/process sang release đã kiểm tra theo quy trình hạ tầng.
7. Theo dõi lỗi và giữ release trước đó để rollback nếu cần.

Rollback code không tự rollback localStorage/schema đã ghi trên browser. Khi đổi storage version cần migration tương thích/khôi phục riêng; không chỉ checkout bản cũ rồi coi dữ liệu người dùng đã quay lại. App hiện chưa có hệ thống backup backend để làm thay phần này.

Không dùng git reset --hard trên thư mục có thay đổi người khác chưa lưu. Không restart dịch vụ production trước khi build thành công và có bản rollback cụ thể.

## 11. Chuẩn bị scale theo từng bước

### Cá nhân

Một instance, cache process và localStorage có thể đáp ứng trải nghiệm hiện tại. Vẫn kiểm mạng, độ trễ, bộ nhớ và source availability; không đồng nhất một lần gọi thành công với SLA.

### Pilot tổ chức

Cần thiết kế thêm auth/membership/authorization server, data ownership, consent, cơ chế lưu/khôi phục và phân biệt workspace. Chọn quyền sử dụng dữ liệu đúng phạm vi pilot. Không bật một boolean tổ chức rồi coi đã có backend bảo mật.

### Nhiều instance

Cache và cooldown hiện trong process. Nhân nhiều instance có thể nhân request upstream và tạo sai lệch cache. Thiết kế shared cache/quota, request coalescing giữa instance, backoff, ngân sách historical pages và quan sát lỗi theo nguồn trước khi tăng số instance.

### Thương mại

Đây là giai đoạn mở rộng riêng: quyền dữ liệu/attribution, entitlement, privacy, backup/restore, ledger chuẩn, theo dõi chi phí/giới hạn, kiểm thử browser và vận hành. HTTP public hoặc key miễn phí của cá nhân không tự xác nhận quyền phân phối cho mọi khách hàng.

## 12. Mẫu bàn giao phiên bản

```text
Commit/tag:
Ngày và môi trường:
Node/npm:
Env cần có (chỉ tên, không giá trị secret):
Nguồn đã bật và phạm vi:
Cách cài/build/start:
Kiểm tra code đã chạy:
API thật đã kiểm tra (thời điểm/nguồn/đơn vị):
Browser viewport và thao tác đã quan sát:
Thay đổi storage/migration:
Giới hạn chưa xử lý:
Đường rollback:
Người vận hành nhận bàn giao:
```

Không ghi “realtime/đã deploy/đa người dùng” chỉ từ việc unit test hoặc build thành công. Giữ guide người đọc và chuẩn agents cập nhật cùng implementation để người clone lần sau không nhận mô tả cũ.


Các mẫu systemd/Nginx/CI trong tài liệu là điểm bắt đầu cấu hình; chưa được chạy trên máy chủ Linux/cloud thực trong lần viết guide. Bằng chứng cài/build/start từ bản sao source sạch local nằm trong phần cuối [guide cài đặt](INSTALL_FROM_GIT.md); browser tương tác và migration/restore thủ công không được xác nhận chỉ từ smoke HTTP.
