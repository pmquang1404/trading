# Nguồn dữ liệu và phạm vi hoạt động

## Cập nhật 27/11/2026

Đã tích hợp [danh mục stock và bản tin giao dịch](VN_DATA_RUNTIME.md): DNSEwebsite cho danh mục phân trang/search và snapshotGraphQLgiá/OHL/volume có tradingTime; CafeF snapshot là tùy chọn cấu hình, không fallback tự động. Catalog rộng hơn số mã có chart/watchlist/portfolio. Volume DNSEboard2×10CP, CafeFgiữCP; cả hai khác volume một nến. Flags/cache/timestamp/giới hạn và cách test ở guide; không có dữ liệu mock. Các mục cũ bên dưới mô tả những nguồn đã có trước đợt bổ sung.

Kiểm chứng và cập nhật đến ngày 24/11/2026. Không có nguồn giá mock trong runtime.

## Đang hoạt động: Binance public

Base `https://data-api.binance.vision` không cần API key cho market data. [Tài liệu chính thức](https://github.com/binance/binance-spot-api-docs/blob/master/faqs/market_data_only.md).

- `/api/v3/ticker/24hr`: giá gần nhất, thay đổi, base volume và quote turnover cửa sổ 24 giờ.
- `/api/v3/klines`: OHLCV thật; chỉ giữ nến đóng trước server time để phân tích.
- `/api/v3/time`: thời gian nguồn để loại nến đang chạy. [REST API](https://github.com/binance/binance-spot-api-docs/blob/master/rest-api.md).
- Tập ban đầu: BTC, ETH, SOL, BNB, XRP, ADA cặp USDT trên Binance spot. Không đồng nhất USDT/USD hoặc cộng volume base khác nhau.
- Adapter mới đã gọi thành công 6 báo giá và 119 nến ngày đóng BTCUSDT. `npm run verify:api` kiểm tra lại và ghi bằng chứng local; số liệu thay đổi theo nguồn/thời điểm.

Đây là polling REST, chưa stream từng giao dịch. Timestamp ticker là cuối cửa sổ thống kê, không trình bày như thời gian giao dịch cuối. Score/RVOL có mốc nến riêng.

## VN: đã kết nối DNSE chart thử nghiệm cho bốn mã

- [SSI FastConnect V3](https://developers.ssi.com.vn/docs/faq/service-overview): công bố chưa thu phí, nhưng cần tài khoản/API key. Request OHLC không khóa đã thử và trả HTTP 401.
- [DNSE OpenAPI](https://developers.dnse.com.vn/docs/dnse/get-ohlc-history/): lịch sử chính thức cần [authentication](https://developers.dnse.com.vn/docs/guide/intro/authentication/).

Cập nhật24/11/2026: runtime local đã bật theo yêu cầu người dùng với `DNSE_EXPERIMENTAL_ENABLED=true`. Endpoint `https://api.dnse.com.vn/chart-api/v2/ohlcs/index` cho VNINDEX và `/stock` cho SSI/VCI/FPT không cần key trong tích hợp thử nghiệm này. Dữ liệu ngày được lấy toàn bộ phạm vi khả dụng; không còn giới hạn21nến của khảo sát ban đầu. Cổ phiếu nhân1000 sang VND, index giữ điểm; quote là close nến phút, chưa xác minh tick realtime. Xem [hướng dẫn DNSE & TradingView](DNSE_TRADINGVIEW_GUIDE.md) và [khảo sát ban đầu](VNINDEX_FREE_API_RESEARCH.md).

Endpoint chart này khác OpenAPI chính thức có authentication. Hợp đồng hỗ trợ/quota/quyền chia sẻ thương mại chưa được xác minh; flag mặc định trong env example vẫn tắt. Crypto là khu vực riêng, không thay giá cổ phiếu VN.

## Chart và lỗi nguồn

Tổng quan dùng Lightweight Charts với chuỗi giá ngày chỉ xem; chart kỹ thuật VN dùng KLineChart Pro với API ứng dụng. TradingView Widget ở tab riêng dùng feed TradingView. Giá có thể khác về nguồn/thời điểm; không lấy dữ liệu iframe cho danh mục.

HTTP 429/418 chờ theo Retry-After. Lỗi mạng có thể giữ giá thật trước đó, gắn STALE trong thời hạn cấu hình; quá hạn/chưa có giá trả UNAVAILABLE. Không fixture fallback.

API công khai không tự xác nhận quyền phân phối thương mại. Quyền dùng cho tổ chức/gói thương mại phải được kiểm chứng khi mở các giai đoạn đó.

## Bổ sung vàng, dầu và chỉ số — 22/11/2026

| Tài sản | Dữ liệu ứng dụng | Chart |
| --- | --- | --- |
| BTC và 5 crypto cũ | Binance API như trên | API OHLC hoặc TradingView |
| Vàng XAUUSD | Gold API, USD/troy oz, không cần key | OANDA:XAUUSD, nguồn chart riêng |
| WTI / Brent | EIA RWTC/RBRTE, USD/thùng theo ngày, công bố trễ | TVC:USOIL / TVC:UKOIL là CFD tham khảo, khác spot EIA |
| Dow Jones DJ:DJI | Chưa có feed API phù hợp, giá null | Nhúng FX:US30 (CFD từ FXCM), ghi rõ khác chỉ số gốc |
| VN-Index / SSI / VCI / FPT | DNSE chart thử nghiệm local, giá và daily history | Tổng quan read-only và chart kỹ thuật Pro; widget TradingView có hạn chế tùy mã |

[Gold API docs](https://gold-api.com/docs) và [FAQ](https://gold-api.com/faqs): `/price/XAU` không key, cập nhật khoảng30 giây. Runtime cache30 giây và giữ updatedAt của nguồn. Response là giá hiện tại; không cung cấp change24h, volume hoặc OHLC không key trong tích hợp này. Không tạo các trường thiếu bằng0 hoặc lấy số trên widget. Giá này không phải vàng SJC.

[EIA petroleum API](https://www.eia.gov/opendata/browser/petroleum/pri/spt) và [technical docs](https://www.eia.gov/opendata/documentation.php): lấy frequency=daily, series RWTC/RBRTE. App so với kỳ quan sát hợp lệ trước, không gọi đó là thay đổi24h. asOf lưu ngày quan sát ở00:00Z theo contract date-only, UI ghi “Ngày”; không phải giờ giao dịch. Giá được gắn EOD/“Giá theo ngày”, không gắn LIVE. Cache6 giờ, gộp hai chuỗi trong một request. Volume và OHLC chưa có trong adapter này.

Cập nhật24/11 sau khi DEMO_KEY trả429: khi chưa có EIA_API_KEY, quote/lịch sử dầu dùng file XLS chính thức được liên kết trên trang lịch sử EIA, không cần đăng nhập/key và không phụ thuộc quota khóa demo. Nếu cấu hình key riêng thì dùng REST API. Cache6giờ, không biến dữ liệu ngày thành realtime. Không gửi key vào chat hoặc NEXT_PUBLIC.

[EIA cho phép tái sử dụng dữ liệu của họ với ghi nguồn/ngày](https://www.eia.gov/about/copyrights_reuse.php). Widget vẫn chịu điều kiện riêng của TradingView và nguồn chart; truy cập API miễn phí không xác nhận toàn bộ quyền phân phối thương mại.

Dow Jones: [S&P DJI API](https://www.spglobal.com/spdji/en/landing/topic/api-data-solutions/) cần thuê bao/token. [FRED DJIA](https://fred.stlouisfed.org/series/DJIA) có giới hạn bản quyền/tái sử dụng, nên chưa đưa thành feed mặc định. Không thay Dow cash bằng US30 CFD hoặc DIA ETF ngầm định. [Widget Asia/Pacific](https://www.tradingview.com/widget-docs/markets/asia-pacific/) chưa xác nhận HOSE; có trang symbol không đồng nghĩa được embed.

Đã gọi lại adapter thật: Binance6 báo giá và119 nến ngày, Gold API1 báo giá, EIA2 giá spot ngày. API Next development trả universe19, có giá9, thiếu10; trạng thái từng provider độc lập. Kết quả phụ thuộc thời điểm/mạng/quota. File proof ở artifacts/local/ không là nguồn runtime.

### Kiểm tra nhúng chart ngày22/11/2026

Browser thực tế: `DJ:DJI`, `HOSE:VNINDEX`, `HOSE:SSI` báo “This symbol is only available on TradingView” (hoặc bản tiếng Việt). Theo [FAQ dữ liệu](https://www.tradingview.com/widget-docs/faq/data/), các mã này không được hiển thị trong widget tại thời điểm kiểm tra. Không lấy việc thiếu API làm điều kiện chặn xem chart.

`FX:US30` hiển thị nến và nguồn FXCM; đây là namespace đúng, không phải `FXCM:US30`. Trang tham khảo truyền `US30` và widget resolve thành `FX:US30`. App dùng mapping đầy đủ, ghi nhãn CFD, không thay quote cash index. `widget=false` trong config chỉ là khả năng nhúng đã quan sát, không là khả năng API; vẫn có đường mở trực tiếp và thử nhúng lại.

## Tích hợp nhóm Việt Nam — 23/11/2026

SSI, VCI, FPT và VNINDEX đã kết nối DNSE chart thử nghiệm khi opt-in. Nguồn giá quote/nến ngày, độ phủ, scale VND và các nến lịch sử bị loại được mô tả ở [DNSE & TradingView](DNSE_TRADINGVIEW_GUIDE.md). Nội dung nghiên cứu trước đó là lịch sử kiểm tra, không còn là trạng thái chưa tích hợp. Không dùng dữ liệu bị lỗi hoặc iframe làm fallback.
## Lịch sử dài cho trang Thị trường — 24/11/2026

Trang tổng quan dùng API nội bộ `/api/market/history`, riêng với API nến/chart kỹ thuật. DNSE giữ toàn bộ nến ngày hợp lệ nguồn cấp; Binance phân trang daily bằng startTime/endTime/limit1000, loại nến chưa đóng và cache15phút. EIA phân trang observations theo offset/length5000, cache6giờ và giữ giá âm lịch sử nếu có; không dựng OHLC hoặc volume. Không có lịch sử tổng quan cho vàng/Dow cash từ nguồn hiện tại. Xem hướng dẫn mới tại docs/human/development/MARKET_OVERVIEW.md; các thông tin API/kiến trúc có mục riêng trong app `/docs`.

Nguồn chính thức cho pagination: [Binance market data](https://developers.binance.com/docs/binance-spot-api-docs/rest-api/market-data-endpoints), [EIA API v2](https://www.eia.gov/opendata/documentation.php).



## CafeF: định giá VNINDEX — tích hợp thử nghiệm 24/11/2026

[Trang dữ liệu CafeF](https://cafef.vn/du-lieu.chn) gọi website JSON `GET https://cafef.vn/du-lieu/Ajax/PageNew/FinanceData/GetDataChartPE.ashx`. Đã xác minh HTTP200 không key/cookie và tích hợp P/E/P/B/vốn hóa VNINDEX qua `/api/market/valuation`, opt-in server CAFEF_EXPERIMENTAL_ENABLED. Local đã bật; môi trường mới mặc định tắt. Cấu hình ở config/valuation.ts, không gọi upstream từ UI.

Cache30phút, polling UI5phút; không realtime, asOf=null vì nguồn không có timestamp hệ số, receivedAt là lúc nhận. Có thể giữ STALE tối đa6giờ từ receivedAt nếu kết nối lỗi rồi chuyển sang thiếu. Vốn hóa API VND, UI tỷVND; không ghép sang giá DNSE hoặc NAV. Chưa xác minh quota/SLA/quyền tổ chức-thương mại. Xem [hướng dẫn CafeF](CAFEF_VALUATION_RESEARCH.md) và [danh mục kiến trúc](../../agents/architecture/DATA_SOURCES.md).
