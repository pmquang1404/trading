# Cài đặt SÓNG từ Git và đưa dự án lên repository

Cập nhật: 24/11/2026. Tài liệu dành cho người chưa dùng Git/Node.js và người nhận bàn giao source code. Các lệnh trong tài liệu là hướng dẫn để bạn thực hiện; việc viết tài liệu này không tự tạo Git repository, commit, push hoặc triển khai máy chủ.

## Mục lục

1. [Git, localhost và website online khác nhau thế nào?](#1-git-localhost-và-website-online-khác-nhau-thế-nào)
2. [Chuẩn bị máy tính](#2-chuẩn-bị-máy-tính)
3. [Người sở hữu source: đưa dự án lên Git](#3-người-sở-hữu-source-đưa-dự-án-lên-git)
4. [Người nhận source: clone và cài trên máy mới](#4-người-nhận-source-clone-và-cài-trên-máy-mới)
5. [Tạo cấu hình môi trường](#5-tạo-cấu-hình-môi-trường)
6. [Chạy development](#6-chạy-development)
7. [Chạy production trên máy cá nhân](#7-chạy-production-trên-máy-cá-nhân)
8. [Thử trên điện thoại cùng mạng](#8-thử-trên-điện-thoại-cùng-mạng)
9. [Lấy phiên bản mới và quay lại bản cũ](#9-lấy-phiên-bản-mới-và-quay-lại-bản-cũ)
10. [Lỗi cài đặt thường gặp](#10-lỗi-cài-đặt-thường-gặp)
11. [Hoàn tất bàn giao cài đặt](#11-hoàn-tất-bàn-giao-cài-đặt)

## 1. Git, localhost và website online khác nhau thế nào?

| Khái niệm | Ý nghĩa trong dự án |
| --- | --- |
| Git | Theo dõi phiên bản source code |
| GitHub/GitLab | Lưu repository để người khác tải về hoặc hệ thống build lấy code |
| Clone | Tạo một bản source code trên máy của bạn |
| Development | Chạy app để phát triển, tự cập nhật khi sửa code |
| Build | Biên dịch app và tạo bộ tài nguyên chart phục vụ production |
| Production server | Chạy bản đã build để phục vụ người dùng |
| Localhost | App chỉ chạy trên chính máy hiện tại |
| Domain + HTTPS | Địa chỉ website online và kết nối bảo mật tới máy chủ |

**Đẩy source lên Git chưa làm website chạy online.** Để có địa chỉ online, còn cần môi trường chạy Next.js server và cấu hình triển khai. GitHub Pages/static hosting đơn thuần không chạy được các API server của app này. Xem [vận hành và triển khai](DEVELOPER_OPERATIONS.md).

Không cần cài PostgreSQL, Redis, Python hoặc mở tài khoản chứng khoán để chạy bản cá nhân hiện tại. App chưa có đăng nhập hay đồng bộ danh mục vào database.

## 2. Chuẩn bị máy tính

### 2.1 Công cụ

- Git: tải từ [git-scm.com](https://git-scm.com/downloads) hoặc dùng bộ cài công cụ Git của hệ điều hành.
- Node.js và npm: tải bản LTS còn được hỗ trợ từ [nodejs.org](https://nodejs.org/en/download). Yêu cầu kỹ thuật trong package của dự án là Node.js >=20.9.0; mức tối thiểu này không đồng nghĩa mọi nhánh Node cũ còn phù hợp để vận hành. Chọn nhánh LTS còn hỗ trợ theo [lịch phát hành chính thức](https://nodejs.org/en/about/previous-releases), rồi chạy các kiểm tra của dự án trên đúng phiên bản đã chọn.
- Một trình soạn thảo như VS Code để mở cả thư mục dự án, sửa file môi trường và đọc Markdown.
- Trình duyệt hiện đại; cần kết nối Internet để tải package và dữ liệu thị trường/biểu đồ nhúng.

Trên Windows có thể dùng PowerShell hoặc Git Bash. Lệnh `cp`, `cat`, `curl` trong một số ví dụ bên dưới là cú pháp macOS/Linux/Git Bash; phần tương ứng sẽ có cách PowerShell khi cần.

### 2.2 Kiểm tra sau khi cài

Mở cửa sổ Terminal/PowerShell mới:

```sh
node --version
npm --version
git --version
```

Mỗi lệnh phải in phiên bản. Nếu báo không tìm thấy lệnh, đóng/mở terminal sau khi cài hoặc kiểm tra PATH. Không tiếp tục `npm ci` khi `node` chưa chạy được.

Ghi lại phiên bản Node/npm bạn dùng trong thông tin bàn giao hoặc CI. Bộ tài liệu này không thay cho việc kiểm thử mọi tổ hợp hệ điều hành/Node.

## 3. Người sở hữu source: đưa dự án lên Git

Bỏ qua mục này nếu repository đã có trên Git và bạn chỉ cần cài app.

### 3.1 Tạo repository từ giao diện

1. Đăng nhập tài khoản GitHub/GitLab của bạn.
2. Chọn tạo repository mới, đặt tên, chọn private/public phù hợp mục đích chia sẻ.
3. Khi đẩy một thư mục có sẵn, nên tạo repository trống để tránh phải giải quyết ngay xung đột README.
4. Sao chép URL HTTPS hoặc SSH của repository. Các URL `YOUR_ACCOUNT/YOUR_REPOSITORY` bên dưới là chỗ trống cần thay bằng thông tin thật, không phải repository đã được tạo sẵn.

Git hosting không phải nơi lưu API key hay dữ liệu danh mục cá nhân. Hướng dẫn nền tảng: [đưa source local lên GitHub](https://docs.github.com/en/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github).

### 3.2 Chuẩn bị thư mục

Mở terminal tại **thư mục gốc** có `package.json`, `package-lock.json`, `apps`, `config`, `docs`. Không bắt đầu tại `apps/web`.

Chỉ chạy `git init` khi thư mục chưa là repository. Nếu đã có Git, xem `git status` và dùng workflow hiện tại của nhóm.

```sh
git init
git branch -M main
git status
```

Nếu Git yêu cầu tên/email khi commit, thiết lập danh tính phù hợp cho repository; đây không phải mật khẩu dịch vụ dữ liệu.

```sh
git config user.name "YOUR_NAME"
git config user.email "YOUR_EMAIL"
```

### 3.3 Những file nên có trong Git

| Nên đưa lên | Lý do |
| --- | --- |
| Source trong apps/web/src, config, contracts | Code và cấu hình công khai |
| package.json, apps/web/package.json, package-lock.json | Cài đúng workspace và dependency |
| apps/web/.env.example | Mẫu cấu hình không chứa secret |
| scripts, tests, fixtures kiểm thử có nguồn gốc rõ | Build, kiểm tra và tái lập lỗi |
| docs/human, docs/agents, skills, AGENTS.md | Hướng dẫn người dùng/dev/agents tách riêng |
| CSS sinh đang nằm trong source app | Hiện dự án quản lý các file này; lệnh tokens tái sinh khi build |

Các thư mục/file sau đã được `.gitignore` loại: `node_modules`, `.next`, `.env*` thực, `artifacts/local`, `apps/web/public/chart-engine`, file cache TypeScript. File `.env.example` vẫn được cho phép.

Không cần upload thư mục chart bundle đã sinh: `npm run build` hoặc `npm run dev` sẽ tạo lại từ source. Không đưa file sao lưu localStorage, ảnh có số vốn riêng, token hoặc API key vào repository.

### 3.4 Kiểm tra trước commit

```sh
git add .
git status --short
git diff --cached --stat
git check-ignore apps/web/.env.local
```

Nếu có `.env.local`, lệnh cuối phải cho biết nó bị ignore. Xem danh sách file được stage trước khi commit. Có thể kiểm tra các file môi trường đã bị theo dõi nhầm bằng:

```sh
git ls-files -- apps/web/.env.local .env .env.local
```

Kết quả mong đợi: không có các file secret thật. `.gitignore` không tự gỡ một secret đã từng được commit. Nếu phát hiện secret đã lọt lên remote, thu hồi/đổi secret ở nhà cung cấp rồi xử lý lịch sử với người quản lý repository; chỉ xóa file ở commit mới chưa giải quyết bản cũ.

### 3.5 Commit và push

```sh
git commit -m "Add SONG application and documentation"
git remote add origin https://github.com/YOUR_ACCOUNT/YOUR_REPOSITORY.git
git push -u origin main
```

Nếu `origin` đã tồn tại, xem `git remote -v`, không thêm lần nữa hoặc ghi đè URL chưa kiểm tra. Xác thực Git qua cơ chế của nền tảng; không nhúng token vào URL trong tài liệu hoặc lịch sử terminal.

Sau push, kiểm tra giao diện repository có README, package-lock và `.env.example`, không có `.env.local`/node_modules. Các lệnh trên chưa thực hiện deploy.

## 4. Người nhận source: clone và cài trên máy mới

### 4.1 Clone

Mở terminal ở thư mục cha nơi muốn đặt dự án:

```sh
git clone https://github.com/YOUR_ACCOUNT/YOUR_REPOSITORY.git TradingProject
cd TradingProject
```

Tên `TradingProject` chỉ là thư mục local có thể đổi. Repository private yêu cầu bạn có quyền truy cập Git; quyền này độc lập với quyền API chứng khoán.

Nếu tải ZIP thay clone, giải nén rồi mở đúng thư mục có package gốc. Bản ZIP không có lịch sử Git và không cập nhật bằng `git pull` như một checkout bình thường.

### 4.2 Cài dependency

```sh
npm ci
```

Dùng `npm ci` cho source đã có package-lock và không chủ đích đổi dependency. Theo [npm](https://docs.npmjs.com/cli/v11/commands/npm-ci/), lệnh này cài theo lockfile và báo lỗi nếu package/lock không khớp. Không xóa lockfile để che lỗi; nhờ người sửa dependency cập nhật và commit đúng cặp file.

`npm install` dành cho lúc chủ động thêm/đổi package hoặc tạo lockfile lần đầu. Trong dự án này phải chạy ở gốc để npm hiểu workspace. SheetJS được khóa từ tarball chính thức trên `cdn.sheetjs.com`; mạng cài đặt cần truy cập được CDN này ngoài npm registry.

Không chạy `npm ci --omit=dev` trước build: pipeline hiện dùng công cụ build/check đặt ở devDependencies.

## 5. Tạo cấu hình môi trường

### 5.1 Vị trí đúng

Next app nằm trong `apps/web`, vì vậy file local là:

```text
apps/web/.env.local
```

**Chỉ tạo từ mẫu khi chưa có file. Không chép đè cấu hình đang dùng.** Có thể sao chép bằng trình quản lý file và đổi tên `.env.example` thành `.env.local`.

macOS/Linux/Git Bash:

```sh
if [ ! -e apps/web/.env.local ]; then
  cp apps/web/.env.example apps/web/.env.local
fi
```

PowerShell:

```powershell
if (-not (Test-Path "apps/web/.env.local")) {
  Copy-Item "apps/web/.env.example" "apps/web/.env.local"
}
```

### 5.2 Cấu hình trải nghiệm cá nhân có dữ liệu Việt Nam

Mở file vừa tạo. Mẫu dưới đây không chứa key thật:

```dotenv
NEXT_TELEMETRY_DISABLED=1
EIA_API_KEY=
DNSE_EXPERIMENTAL_ENABLED=true
CAFEF_EXPERIMENTAL_ENABLED=true
```

| Biến | Ý nghĩa và trường hợp dùng |
| --- | --- |
| NEXT_TELEMETRY_DISABLED | Tắt telemetry Next theo cấu hình môi trường |
| EIA_API_KEY | Tùy chọn; trống thì dầu dùng file lịch sử EIA công khai. Có key thì chọn REST API |
| DNSE_EXPERIMENTAL_ENABLED | `true` để thử feed Việt Nam hiện có; mẫu repository mặc định `false` |
| CAFEF_EXPERIMENTAL_ENABLED | `true` để thử P/E/P/B/vốn hóa VNINDEX; mẫu repository mặc định `false` |

Hai flag thử nghiệm là opt-in của người chạy, không phải API key hay chứng nhận quyền thương mại. Không đặt các giá trị này vào `NEXT_PUBLIC_*` khi bổ sung secret. Đổi `.env.local` xong hãy khởi động lại process của chính bạn để các module/cache nhận cấu hình mới.

### 5.3 Dữ liệu nào có ngay?

| Nhóm | Cấu hình cần cho bản hiện tại | Giới hạn |
| --- | --- | --- |
| BTC/ETH/SOL/BNB/XRP/ADA | Không key | Cặp USDT, dữ liệu spot |
| 9 cổ phiếu Việt Nam + VNINDEX | Bật DNSE flag | Feed thử nghiệm, không cam kết tick realtime/toàn thị trường |
| P/E/P/B/vốn hóa VNINDEX | Bật CafeF flag | Chưa có timestamp riêng/methodology của hệ số |
| Vàng | Giá hiện tại không key; chart tham chiếu | API history cần key và adapter riêng, chưa nối trong app |
| WTI/Brent | Không bắt buộc key | Quan sát EIA theo ngày, có độ trễ, không OHLC |
| Dow | Widget US30 CFD tham chiếu | Quote chỉ số Dow cash chưa có |
| Mỹ/Forex mới trong catalog | Widget chart | Chưa có quote API để định giá danh mục |

Không thêm SSI/DNSE secret ngẫu nhiên vào env: adapter broker có xác thực chưa triển khai. Đọc [hướng dẫn kết nối](../data/DATA_CONNECTION_GUIDE.md) nếu cần dữ liệu sâu hơn.

## 6. Chạy development

```sh
npm run dev
```

Giữ terminal này mở. Khi thấy server sẵn sàng, mở `http://127.0.0.1:3000/market`.

Lệnh gốc chạy ba bước: sinh theme/layout → build bundle chart Pro local → chạy Next dev. Vì thế hãy dùng script ở gốc, không chỉ chạy Next trực tiếp ngay sau clone.

Nhấn `Ctrl+C` trong terminal của process do bạn mở để dừng. Không đóng hoặc kill process người khác đang dùng chỉ để giải phóng cổng.

### 6.1 Quan sát đúng kết quả

1. Trang Thị trường mở được, mặc định VNINDEX và khoảng1 năm.
2. Nếu bật DNSE, đợi tải giá/lịch sử; không coi dấu thiếu ở lần render đầu là lỗi ngay.
3. Mở `/charts?symbol=HOSE:FPT`: có biểu đồ nội bộ và công cụ phân tích, không widget Việt Nam.
4. Mở `/watchlists/personal`: mặc định trống là đúng.
5. Mở `/docs`: có hướng dẫn, nút tải Markdown và mục kiểm tra kết nối.
6. Mở `/dev/ui` nếu muốn xem mẫu giao diện; trang này chỉ dành cho development.

### 6.2 Các lệnh kiểm tra

```sh
npm run check
npm run typecheck
npm test
npm run build
```

`check` kiểm cấu trúc/config/docs/token/ranh giới import. `typecheck` kiểm TypeScript. `test` kiểm domain bằng dữ liệu kiểm thử, không mặc định gọi mạng. `build` kiểm biên dịch production và tạo tài nguyên chart.

Kiểm chứng mạng riêng, dùng khi bạn cần xác nhận feed và đã có cấu hình:

```sh
npm run verify:api
npm run verify:vn
npm run verify:vnindex
```

Hai lệnh VN đọc `apps/web/.env.local`; file phải tồn tại và flag VN phải bật. `verify:api` là kiểm chứng bộ adapter công khai theo script hiện có, không thay kiểm tra từng nguồn mở rộng. Lỗi mạng/quota không đồng nghĩa unit test sai. Bằng chứng ghi vào `artifacts/local`, không push cùng source.

## 7. Chạy production trên máy cá nhân

Dùng terminal riêng, chọn cổng không trùng dev đang chạy. Production cũng cần toàn bộ dependency ở bước build.

```sh
npm run build
```

Nếu cổng3000 rảnh:

```sh
npm start
```

Nếu muốn giữ dev3000, chạy Next production rõ cổng3001 từ gốc:

```sh
node node_modules/next/dist/bin/next start apps/web --hostname 127.0.0.1 --port 3001
```

Mở `http://127.0.0.1:3001`. URL/cổng mới là origin khác: danh mục/watchlist của cổng3000 không tự xuất hiện ở3001. Đây không phải việc build đã xóa dữ liệu.

`npm start` không tự build. Khi báo thiếu production build hoặc tài nguyên chart, quay lại `npm run build` ở gốc. `/dev/ui` không phải trang chức năng production.

## 8. Thử trên điện thoại cùng mạng

Chỉ áp dụng cho mạng thử nghiệm bạn quản lý. Sau khi chạy bước sinh/build cần thiết:

```sh
npm run tokens
npm run chart:build
node node_modules/next/dist/bin/next dev apps/web --hostname 0.0.0.0 --port 3002
```

1. Máy tính và điện thoại cùng mạng.
2. Tìm địa chỉ IP LAN của máy tính trong cài đặt mạng.
3. Mở `http://IP_LAN_CUA_BAN:3002` trên điện thoại; không nhập `0.0.0.0` hoặc `127.0.0.1` của máy tính vào điện thoại.
4. Cho phép kết nối trong firewall của mạng thử nếu cần; đây không phải cấu hình public Internet.

Một số API trình duyệt như [`crypto.randomUUID`](https://developer.mozilla.org/en-US/docs/Web/API/Crypto/randomUUID), tính năng clipboard/fullscreen có yêu cầu về ngữ cảnh bảo mật hoặc quyền. HTTP trên IP LAN không tương đương localhost/HTTPS. Nếu tạo watchlist hoặc lưu vị thế không chạy, kiểm tra secure context và dùng bản HTTPS để nghiệm thu đầy đủ; đừng kết luận dữ liệu nguồn bị lỗi từ trường hợp này.

## 9. Lấy phiên bản mới và quay lại bản cũ

### Cập nhật khi working tree sạch

```sh
git status
git pull --ff-only
npm ci
npm run check
npm run typecheck
npm test
npm run build
```

Khởi động lại process chạy app sau khi cập nhật. Nếu đang có thay đổi chưa commit, tự commit vào branch hoặc lưu riêng trước; không dùng reset cưỡng bức để bỏ việc đang làm.

Không chép lại `.env.example` đè `.env.local`. So sánh tên biến mới rồi bổ sung thủ công. Các bản cập nhật có thể đổi schema localStorage: đọc changelog/handoff và sao lưu dữ liệu cá nhân trước khi nâng cấp quan trọng.

### Thử bản cũ an toàn hơn

Tạo một worktree/thư mục khác tại commit/tag đã biết, cài/build và chạy trên cổng khác. Đây là bản thử riêng; chưa tự khôi phục dữ liệu trình duyệt cũ. Với production xem quy trình release/rollback ở [tài liệu vận hành](DEVELOPER_OPERATIONS.md).

## 10. Lỗi cài đặt thường gặp

| Hiện tượng | Kiểm tra | Cách xử lý |
| --- | --- | --- |
| Không có node/npm/git | Phiên bản, PATH, terminal mới | Cài công cụ đúng hệ điều hành, mở lại terminal |
| Không thấy package.json | Thư mục hiện tại | `cd` tới gốc repository |
| npm ci lỗi lockfile | package và lock có cùng commit không | Lấy source đúng phiên bản; không xóa lockfile tùy tiện |
| Không tải được xlsx | Có truy cập cdn.sheetjs.com không | Kiểm tra proxy/firewall/CDN; không đổi sang package cùng tên chưa kiểm chứng |
| EADDRINUSE | Cổng có process nào đang chạy | Dùng cổng khác hoặc dừng đúng process của bạn |
| Việt Nam không có giá | DNSE flag, vị trí file env, process đã restart chưa | Bật opt-in đúng file, xem `/docs#system-data` |
| P/E/P/B thiếu | CafeF flag và trạng thái nguồn | Không thay bằng số0; kiểm tra guide định giá |
| Chart local404 | Bundle có được sinh không | `npm run chart:build`, sau đó tải lại trang |
| Vàng không có history API | App chưa nối key history | Dùng chart tham chiếu hoặc xem guide dữ liệu toàn cầu |
| Dow không có giá chỉ số gốc | Phạm vi app | US30 CFD chỉ tham chiếu, không phải lỗi cài Node |
| Các widget không lên | Mạng trình duyệt, CSP, extension | Thử link mở chart ở tab mới, xem Console/Network |
| Danh mục trống trên máy/cổng khác | Origin trình duyệt | LocalStorage không tự đồng bộ; xem phần sao lưu trong manual |
| Windows chặn script npm.ps1 | Chính sách PowerShell | Có thể dùng Command Prompt hoặc `npm.cmd`; không tắt chính sách toàn máy chỉ để chạy thử |
| Build thành công nhưng tải tài liệu404 | Có đóng gói thư mục docs không | Giữ Markdown trong artifact server; xem guide vận hành |

Không gửi file `.env.local`, ảnh token hoặc nội dung danh mục riêng khi báo lỗi. Gửi lệnh đã chạy, phiên bản Node/npm, đường dẫn lỗi, HTTP status và thời điểm; che thông tin riêng.

## 11. Hoàn tất bàn giao cài đặt

- Source clone được từ một máy/thư mục khác.
- Có package-lock và cài thành công bằng npm ci.
- Người nhận biết tạo env riêng, không cần lấy env của người viết app.
- Các kiểm tra code đạt; biết tách lỗi feed thật khỏi lỗi build.
- Mở được market/chart/watchlist/portfolio/docs.
- Hiểu dữ liệu cá nhân lưu theo browser origin, chưa có tài khoản backend.
- Có liên kết tới [manual sử dụng](../usage/USER_MANUAL.md) và [guide developer/vận hành](DEVELOPER_OPERATIONS.md).


## Bằng chứng kiểm tra hướng dẫn

Ngày24/11/2026 đã tạo một bản sao source sạch trong thư mục tạm, loại node_modules/.next/bundlechart/.env thực và chỉ copy env mẫu. Trên macOS arm64 với Node20.20.2/npm10.8.2 đã chạy thành công: npm ci → check → typecheck →63tests → build. Production được mở bằng Next CLI tại cổng riêng3138 và đã dừng sau kiểm tra; không dùng hoặc thay server làm việc của người dùng.

HTTP200 cho market/charts/docs, frame.html/frame.js và ba Markdown install-from-git/user-manual/developer-operations. Env mẫu tắt DNSE cho response unavailable đúng chủ đích. Đây là kiểm tra cài/build/start local, không phải chứng nhận tương tác browser, ma trận Windows/Linux/Node LTS khác hoặc deployment cloud. Chọn môi trường mới vẫn cần chạy lại gate tương ứng. Cấu hình Git remote/push chỉ là hướng dẫn, chưa tự thực hiện.
