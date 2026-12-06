# Bàn giao chart workspace v0.5

Ngày22/11/2026. Yêu cầu: danh sách mã/watchlist bên trái, chọn mã mở TradingView mặc định; API riêng không là điều kiện xem widget.

## Kết quả

- AppShell reuse navigation dạng rail trên route chart. ChartExplorer có watchlist nhóm/sao/tìm kiếm và các nhóm chỉ số, hàng hóa, cổ phiếu VN, crypto. Mobile dùng dialog.
- ChartScreen bỏ bảng giá API/nguồn chiếm vùng chart; chuyển giá vốn, API status, rule score vào details. API tab chỉ mở khi có nến; chọn mã mới về TradingView.
- TradingViewEmbed có locale vi_VN, details desktop, toolbar dọc tablet/desktop, fallback link/script error; Strict Mode script append sau rAF.
- DJ:DJI vẫn là identity chỉ số cash và quote null. Chart tham chiếu FX:US30 (CFD nguồn FXCM) có nhãn rõ. Không sửa provider, contract tiền hoặc storage người dùng.
- VNINDEX/SSI: widget=false chỉ là giới hạn nhúng được quan sát; có nút mở full chart và thử nhúng lại. Các symbol mapping còn lại vẫn được phép thử widget độc lập API.
- Xóa QuickWatchlist cũ không còn consumer. Chuẩn màn hình tại docs/agents/design/CHART_WORKSPACE_SPEC.md. Guide human tại docs/human/development/WATCHLISTS_CHARTS.md; config ở config/chart.ts, instruments.ts, theme/tokens.json, responsive.json.

## Bằng chứng quan sát

- Native Chrome: DJ:DJI và HOSE:VNINDEX/SSI trả thông báo mã chỉ có trên TradingView. Không suy từ việc thiếu API.
- FX:US30 hiển thị nến, nguồn FXCM, trạng thái đóng cửa. Trang tham khảo dùng US30 và widget resolve FX:US30; FXCM:US30 là mapping sai và đã sửa.
- VN-Index link mở TradingView đầy đủ, chart HOSE_DLY:VNINDEX hiển thị. Đóng gợi ý đăng nhập Google, không đăng nhập hay cấp quyền.
- Desktop full window, tablet1024px, mobile390px: chart/menu hiển thị. Mobile menu chọn vàng tự đóng, focus về nút mở; toolbar dọc/details ẩn để dành vùng nến.
- Nút sao ETH trong explorer đồng bộ vào nhóm Yêu thích và sao header; đã bỏ ETH sau test, giữ nguyên nhóm Yêu thích có BRENT của người dùng. Không nhập/sửa vị thế tài chính.
- Chuyển BTC sang Dữ liệu API hoạt động; tìm ETH chỉ còn hàng Ethereum; chọn ETH trở về TradingView và render đúng symbol.
- Cảnh báo môi trường: extension ColorZilla thêm cz-shortcut-listen trên body gây hydration attribute warning. Không suppress và không thay settings extension. TradingView có console cảnh báo unload policy và support-portal403; nến vẫn tải. Lỗi vendor querySelector trong effect replay cũ không còn trong reload sau fix rAF quan sát được; không coi đây là cam kết về script bên thứ ba.

## Gate

- PASS npm run check, typecheck,20 domain tests, production build.
- Browser QA như trên. Không thay adapter nên không chạy lại upstream verify:api.
- PASS HTTP smoke production: chart DJ/VNINDEX/BTC và watchlist trả200; /dev/ui trả404. Đây là HTTP smoke, không thay browser hydration QA. Đã dừng cả dev và production preview sau kiểm tra.

## Giới hạn

- Không thể ép TradingView cấp feed bị giới hạn nhúng. Xem FAQ chính thức https://www.tradingview.com/widget-docs/faq/data/ . Khả năng nguồn có thể đổi; cập nhật widget flag sau kiểm tra thực.
- App không đọc iframe lấy giá/tín hiệu hoặc ghi giá vốn vào iframe. Quote API VN vẫn thiếu cho NAV.
- Chuyển breakpoint hoặc đổi mã remount widget, không lưu bản vẽ/zoom widget qua các lần mount.
