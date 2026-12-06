# Bàn giao mở rộng tài sản và responsive

Ngày kiểm chứng: 22/11/2026. Phạm vi cá nhân/local; chưa bật tổ chức hoặc thương mại.

## Hành vi

- Universe19: 6 crypto Binance, vàng Gold API, 2 dầu spot EIA, Dow Jones, VN-Index và 8 cổ phiếu VN (có SSI).
- Development đã gọi thật qua Next API: có giá9, thiếu10. Giá Dow/VN/SSI để null; có popular links, search/watchlist và trang chart với liên kết TradingView bên ngoài.
- Vàng USD/troy oz có updatedAt, không tạo volume/change24h. Dầu USD/thùng có ngày quan sát, EOD và so với quan sát trước, không bịa OHLC hoặc giá realtime. Gold và oil chart dùng feed riêng trên widget.
- Dow cash không đổi sang US30 CFD/DIA ETF. Chart dầu TVC USOIL/UKOIL được mô tả rõ là CFD tham khảo, khác spot EIA.
- Provider routing/cache/failure độc lập. Gold TTL30s, EIA6h; retention EIA6h+5min để cache ngày không bị expire như crypto. Demo key EIA chỉ development; production cần EIA_API_KEY miễn phí.
- Responsive có nguồn chuẩn config/responsive.json, 6 profile360/390/768/1024/1440/1920. CSS nguồn dùng alias; npm run tokens sinh theme.css và layout.css, globals chỉ import đầu ra. Check bắt đầu ra lệch, profile lỗi/trùng ID và breakpoint hardcode trong CSS nguồn.
- Token có height chart mobile/tablet/desktop và chart-widget-extra; sidebar mobile/tablet/desktop, topbar mobile/desktop. UI lab có slider tablet và iframe chọn viewport. Đây không phải giả lập phần cứng/touch.
- Widget được bọc trong container lấy height từ token để script TradingView không ghi đè chiều cao responsive của app.

## Hợp đồng đã đổi

Quote thêm changePeriod (24h/previous-observation/null), volumeUnit thêm none. Instrument thêm kind/provider/apiHistory/widget/priceUnit/description; market thêm global. Cập nhật JSON Schema, normalizer và consumer. Portfolio local hiện hỗ trợ VND/USDT, chưa mở USD; không đưa chỉ số POINT vào vị thế cổ phiếu.

Đường vào: config/markets.ts cho tab/popular; config/instruments.ts cho tài sản/capability; config/market-data.ts cho TTL/endpoint; config/responsive.json và config/theme/tokens.json cho custom.

## Kiểm chứng

- PASS check, TypeScript, 14 test offline, production build.
- verify:api gọi thật Binance6 quote +119 nến ngày đóng, Gold1 quote và EIA2 quote ngày; proof ignored ở artifacts/local/live-api-proof.json. EIA response thử có ngày quan sát2026-11-17, giữ nguyên ngày thay vì đổi thành ngày nhận.
- Chrome native: quan sát widget OANDA:XAUUSD, TVC:USOIL, TVC:UKOIL; SSI, VN-Index, Dow có CTA external đúng symbol và giá thiếu. Desktop xem thật; UI lab chuyển360 và1024, quan sát drawer/header/button wrap, không coi đó là audit mọi thiết bị. 390/768/1440/1920 là preset đã cấu hình, chưa chạy lại toàn bộ ma trận trong lượt này.
- Một warning hydration do ColorZilla thêm cz-shortcut-listen vào body được quan sát và xác định riêng; không che hydration toàn cục hoặc đổi extension của user.
- PASS production HTTP: market global200, chart VN-Index200, UI lab404, mã nến lạ400; API universe19/available7/unavailable12 khi không có EIA_API_KEY. EIA trả lỗi cấu hình và quote null, không dùng demo key ở production.

## Giới hạn tiếp nhận

1. Còn thiếu API chính thức không key phù hợp cho Dow/VN/SSI. Danh sách widget chính thức không xác nhận HOSE; symbol page không chứng minh embed/data export.
2. API Gold lịch sử/OHLC cần key; EIA adapter hiện chỉ có báo giá ngày. Không tính EMA/RVOL/score từ nến của iframe.
3. EIA demo chỉ thử local, quota thấp; production dùng key miễn phí và cache chung khi nhiều instance. Chưa kiểm thử tải, failover nhiều instance hay quyền tổ chức.
4. Iframe UI lab dùng app thật cùng origin và localStorage; màu/height đang thử ở lab chưa truyền sang iframe đến khi ghi token/sinh CSS. Cần DevTools và thiết bị thật để kiểm tra touch, DPR, virtual keyboard.
5. Preview do agent mở được dừng khi bàn giao. Chạy npm run dev, /market?market=global hoặc /dev/ui để xem lại. Không có deploy.
