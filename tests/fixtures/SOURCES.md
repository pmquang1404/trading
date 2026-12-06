# Nguồn dữ liệu kiểm tra

Hai file Binance trong thư mục này là response công khai đã tải thật ngày 22/11/2026 để kiểm tra parser. Chúng không được import vào app runtime và không phải fallback khi API lỗi.

- `GET https://data-api.binance.vision/api/v3/ticker/24hr?symbol=BTCUSDT`
- `GET https://data-api.binance.vision/api/v3/klines?symbol=BTCUSDT&interval=1d&limit=5`

Các object nhỏ tạo trực tiếp trong test chỉ kiểm tra ca biên/thuật toán; không được dùng làm báo giá ứng dụng.

Ngày22/11/2026 bổ sung response thật Gold API /price/XAU và EIA /v2/petroleum/pri/spt/data/ daily RWTC/RBRTE, length12. Fixture EIA đã loại request echo để không lưu key; ngày quan sát giữ nguyên2026-11-17. Hai fixture chỉ dành cho test, không được dùng làm fallback.

Ngày23/11/2026: DNSE index/stock daily from0/to lúc đọc, symbol SSI/VCI/FPT/VNINDEX. history-SSI.json và history-VNINDEX.json là response đầy đủ (có OHLC lỗi thật để kiểm tra quarantine); history-VCI.json và history-FPT.json là trích mảng đồng bộ các nến đầu/lỗi/20-11/nến cuối từ response thật. Không import vào runtime. Raw request metadata ở artifacts/local/dnse-full/proof.json; guide đơn vị và phạm vi ở docs/human/data/DNSE_TRADINGVIEW_GUIDE.md.
