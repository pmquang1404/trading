# Search danh mục và stock snapshot — 27/11/2026

## Mục tiêu và hợp đồng

- Vùng: AppShell search dialog, MarketScreenstockVN; không thêm route màn hình mới.
- Tác vụ: tìm cổ phiếu theo mã/tên rộng hơn danh sách chart đã cấu hình, xem metadata và bản tin giá/volume cùng nguồn/thời điểm.
- Inputs: querytext, VietnamStock, instrumentId. Outputs: previewstock, chartnavigation chỉ khi chartSupported.
- Contracts: VietnamCatalogResponse/StockTradingResponse, APIinstruments và market/trading. Configvietnam-data; không đưa providerURL vào UI.
- Ownership: components/market/VietnamCatalogSearch.tsx, StockTradingSummary.tsx; AppShell/MarketScreen; CSSnguồnapplication.css. Tái dùng formatters và sessionmetrics/theme/responsive.

## Bố cục và tương tác

| Vùng | Hành vi | Responsive |
| --- | --- | --- |
| Searchinput | Giữ shortcut `/`, debounce300ms và abortquerycũ | Dialog hiện có, resultsmax60dvh |
| Tài sản đã hỗ trợ | Giữ nút mở chart như trước | Tên/mã/nhóm rõ |
| Tra cứu VN | Kết quả mã/tên/sàn, số match và giới hạn12 | Tên wrap, không kéo ngang |
| Chọn một stock | Metadata+snapshot, chỉ1preview mở | Metrics2cột trongdialog |
| Thị trườngstock | Snapshotriêng, cạnh dữ liệu phiên đóng | Reusegrid4/2cột theo breakpointhiện có |

State search/selected local, không ghi danh mục cá nhân hoặc truyền vị thế ra mạng. Đóng dialog resetquery và trảfocus vềtrigger; các kết quả là button, CTA là link; aria-expanded/aria-busy/status và label rõ.

## Trạng thái

- Loading: có chữ đang tải; không tạo giá giả.
- Ready: metadata, giá/OHLV, timestamp nguồn, nhãn có thể trễ.
- Empty: số kết quả0; không fallback sang cổ phiếu demo.
- Disabled/unavailable: giải thích dữ liệu chưa bật/chưa tải; catalogstatic hiện có vẫn độc lập.
- UnknownasOf: không gán ngày hôm nay; sourceperiodreported-session.
- Stale: nhãn bản tin cũ, receivedAt/asOf gốc; networkclientlỗi bỏbản tin thay vì giả mới.
- Unknownchartcapability: giải thích chart/watchlist/portfolio chỉmãđãcấu hình, không điều hướng sai mã mặc định.

## Acceptance và kiểm chứng

- QueryFPT/namekhôngdấu trả mã đúng; previewVIC ngoàichartcatalog đọcđượcquote/volume nhưng không cấpchart/portfolio.
- Thayquery/mã hủyrequestcũ, preview không nhận dữ liệu mãkhác; nhiềuuserquery không làm upstreamquét mỗi phím vìservercoalesce/cache.
- Source/unit/timestamp ở contract, UI không hiển thịAPI/providerID. CPphân biệt volume1nến/ngàykhác, zero thật khácnull.
- Viewport cần quan sát: mobile/tablet/desktop; keyboardclose/focus và tên dài. Chưa nghiệm thu trực quan vì browserhostunavailable.
- HTTPproduction3139đạt market/docs/catalog/search/trading3sàn/VIC/download và400invalidparams. Domain70tests +1serverboundarytest, typecheck/check/buildPASS. Proofignored artifacts/local/vn-data-integration-2026-11-27.json.
