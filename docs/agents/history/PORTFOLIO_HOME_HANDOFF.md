# Bàn giao Danh mục của tôi — 05/12/2026

## Kết quả công việc

Task PORTFOLIO-HOME, agent tích hợp chính, giai đoạn cá nhân. Đưa danh mục vào trung tâm theo yêu cầu người dùng, ưu tiên chart và thông tin quan trọng trong viewport.

- `/` và brand đi `/portfolios/personal`, menu Danh mục của tôi đầu tiên; Market/Charts vẫn truy cập riêng.
- Summary NAV/P&L/vốn/cash/coverage; groupVND/USDT tách biệt, tìm/sắp xếp/chọn mã, selected symbol giữ query khi reload. Mã mới thêm được chọn và main trở về đầu sau lưu.
- Chart giá tài sản1năm và đường giá vốn hiện tại local; togglecost/ranges, resizefit, attribution giữ. Link phân tích mở workspace đúng mã cùng vốn local.
- Add/sửa tổng số dư/cash/bỏ/undo bằng native dialog; không là giao dịch mua bán, không tự thay tiền mặt khi bỏ. Lưu có notice và Escape/focus return. Query được xóa khi bỏ mã đang chọn, tránh tự mở lại editor.
- Phân bổ theo NAV gồm cash chỉ khi đủ giá; knownpartial được ghi rõ. Storage parse lỗi không ghi đè hoặc hiển thị NAV như danh mục rỗng.

File chính: config/app/navigation/portfolio/theme/architecture/documentation; AppShell/page; features/portfolio/PortfolioScreen; components/portfolio/*; market/DailyPriceChart và MarketOverviewChart; UI DataStatus compact; domain/money/portfolio-overview/format; tests/portfolio-overview. CSS nguồn application.css, đầu ra sinh bằng tokens; public chart assets sinh bằng chart:build. Human guide mới usage/PORTFOLIO_HOME.md, agent spec/architecture/contracts/currentstate/changelog riêng.

## Hợp đồng và phối hợp

Không đổi APIshape/provider/env/storageversion2. Domain gộp lot để đọc, không migrate số dư trong storage. `valuePositions` loại UNAVAILABLE dù cònprice; full NAV/P&L null khi thiếu, knownHoldings/knownNav chỉ được ghi một phần. Decimal cho mọi số tiền/lượng/tỷ trọng, Number chỉ vẽ chart/progress có phạm vi rõ. Edit ratio giữ tổng vốn của average tuần hoàn khi lưu lại; replace theo ID+currency, ID đầu ổn định.

DailyPriceChart dùng chung hai screen; Market không nhận giá vốn. Portfolio gọi history bằng publicID, statusok+currency đúng mới vẽ; cost chỉ là renderer prop, không gửi endpoint/query/widget. Không có NAV lịch sử, realized/dayP&L điều chỉnh dòng tiền, ledger/CSV/broker/auth mới. ADRprovider không áp dụng; ranh giới server/local không đổi.

## Ghi nhận hệ thống

Entry05/12 Portfolio trong CHANGELOG/CURRENT_STATE. Spec PORTFOLIO_HOME_SPEC, module map portfolioHome, UI_ARCHITECTURE/DATA_CONTRACTS và human guide/README/manual/docswhitelist được cập nhật. Không commit/push/deploy. Phụ thuộc: public MarketProvider/PriceHistory + local validation/money; không tạo dữ liệu mẫu runtime.

## Kiểm chứng thực tế

| Gate05/12 | Kết quả |
| --- | --- |
| `npm test` | PASS76;6case mới: gộp/currency/cashweights, partial/unavailable, stale/zero cost, replace scoped, repeating average, sort/format |
| `npm run typecheck` | PASS |
| `npm run build` | PASS gồm tokens/local chart assets/TypeScript |
| `npm run check` | PASS sau cập nhật tài liệu cuối |
| HTTPproduction | root theo redirect đến portfolio200; portfolio/market/charts/docs và downloadguide200 |
| CUAproduction | nhập/sửa/bổ sung/cash/bỏ/undo/tìm/nhóm/queryreload/costtoggle/analysis link/notice; dialog Escape/focus; missing opt-in=false trong test process |
| RegressionMarket | Daily renderer còn hiển thị, mặc định1năm, không overflow ngang hoặc consoleerror quan sát |

UI QA ở origin **127.0.0.1:3141**, tách khỏi origin người dùng3000. Số dư tổng hợp được nhập bằng form chỉ để thử quy trình:100FPT@50000→edit120→bổ sung10@40000 phải thành130CP/vốn6400000, không nhân đôi; cash1000000 không đổi P&L; bỏ+undo khôi phục130/vốn6400000. Thêm SSI kiểm selection mới/chartcost. Quote/history lấy từ nguồn thật; số dư này không là dữ liệu người dùng hoặc fixture runtime. Đã bỏ FPT/SSI, resetcash0 và reload xác nhận trống. Envfile và danh mục3000 không bị sửa. Process test từng chạy với DNSEopt-infalse để quan sát thiếugiá; sau đó restore processflags mặc định.

### Bounds DOM đã đo

Cùng book thử2mã/cash, stage bắt đầu ở đầu main, không pageoverflow ngang. Chiều cao canvas chứa time/price axes và attribution, không đồng nghĩa vùng nến thuần.

| Viewport | Canvas cao | Canvas bottom | Stage bottom |
| --- | --- | --- | --- |
| 360×800 | 119,91px | 714px | 792px |
| 390×844 | 187,41px | 758px | 836px |
| 768×1024 | 288,13px | 934px | 1012px |
| 1366×768 | 178,81px | 678px | 756px |
| 844×390 | 93,80px | 333px | 378px |

UI có loading/empty, số dư thật từ nhập test, thiếuquote/history khi nguồn test tắt và nhóm tiền trống. Giá trễ có timestamp; stale có domain test. Không tuyên bố browser storage-corruption đã thử. Proofignored: `artifacts/local/portfolio-home-browser-2026-12-05.json`, `portfolio-home-http-2026-12-05.json`, logtest ở /private/tmp/song-portfolio-tests.log; có thể không có sau clone.

## Rà soát và giới hạn

Đạt phạm vi current-balance hub được kiểm; không phát hiện lỗi chặn trong các scenario nêu trên. Đã sửa trong lượt review: metric min-height ép canvas, scroll sau save, label đơn vị theo loại tài sản, separator status, query của mã bị bỏ, giữ tổng vốn với average tuần hoàn và UNAVAILABLE cóprice.

Chưa kiểm thiết bị thật/bàn phím ảo/zoom200%, browserstorage exceptions hoặc toàn bộ Pro drawing/indicator/export/fullscreen; giới hạn fullscreenIAB trước đó vẫn còn. Viewport thấp có ít chi tiết chart dù toàn khung nằm trong màn hình. Chưa snapshotNAV/ledger/corporateactions/FX/importCSV/backend. Opening balances không cho lịch sử lợi nhuận trước ngày nhập và không tự điều chỉnh split/dividend. Quota/quyền/độ trễfeed không được audit lại từ UIQA.

Server test3141 do task mở được dừng sau smoke, development3000 có sẵn được giữ. Nhận việc sau: đọc config/portfolio/spec và các bất biến local/currency/partial trước khi mở rộng ledger hoặc nhậpfile, không đổi code để khớp mô tả prototype lịch sử.
