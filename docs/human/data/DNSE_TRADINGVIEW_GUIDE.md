# Dữ liệu chứng khoán Việt Nam và TradingView

Cập nhật24/11/2026. App dùng Next.js16 / React19 / TypeScript. Không cần cài Python cho tích hợp hiện tại. Đây là nguồn thử nghiệm cá nhân được người dùng yêu cầu bật; chưa xác nhận quyền phân phối tổ chức/thương mại hoặc độ trễ realtime. Muốn kết nối API chính thức/key/OAuth, đọc [hướng dẫn chi tiết](DATA_CONNECTION_GUIDE.md); endpoint tổng hợp dành cho agents tại [DATA_SOURCES](../../agents/architecture/DATA_SOURCES.md).

## Nhóm Việt Nam và phạm vi lịch sử

Cột trái và trang Thị trường Việt Nam ưu tiên **SSI, VCI, FPT, VN-Index** theo thứ tự trong config/markets.ts. Các metadata VN cũ vẫn giữ để không làm hỏng watchlist/danh mục đã lưu.

Mở `/charts?symbol=HOSE:SSI` hoặc chọn mã ở cột trái. Nhóm này mặc định **Phân tích**, khung **1 ngày** bằng KLineChart Pro, tải lịch sử DNSE đang trả. Có range, chỉ báo và công cụ vẽ; Pro thu nhỏ tối đa1pixel/nến nên có thể kéo để xem thêm lịch sử dài. Chuyển **1 phút** để theo dõi gần phiên hiện tại. Trang Thị trường dùng chartgiá ngày đơn giản và bảng10phiên; hướng dẫn đầy đủ ở [workspaceVN](../development/VN_CHART_WORKSPACE.md).

| Mã | Ngày đầu DNSE trả khi kiểm tra | Nến ngày hợp lệ đến23/11/2026 | Đơn vị trong app |
| --- | --- | --- | --- |
| SSI | 20/03/2012 | 3.663 | VND/cổ phiếu |
| VCI | 07/07/2017 | 2.341 | VND/cổ phiếu |
| FPT | 20/03/2012 | 3.663 | VND/cổ phiếu |
| VNINDEX | 28/07/2000 | 6.341 | điểm |

Đây là **ngày đầu dữ liệu nguồn**, không khẳng định ngày IPO/niêm yết. Đã thử riêng SSI/FPT trước20/03/2012 và nhận mảng rỗng; không dựng thêm dữ liệu. Số nến có thể thay đổi sau lần kiểm tra.

Nguồn có một số nến cũ vi phạm quan hệ OHLC: SSI1, VCI2, FPT1, VNINDEX29 nến trong lần đọc này. App loại những nến đó khỏi chart, hiển thị số lượng/ngày bị loại; không tự sửa high/low/open/close. Không gọi đây là lịch sử hoàn chỉnh đã được audit. Chưa xác nhận chính sách điều chỉnh cổ tức/chia tách của feed.

## Các thành phần khác nhau

| Thành phần | Vai trò trong dự án | Có tự cấp giá không? |
| --- | --- | --- |
| Next.js + React | Route/API server, cache, chuẩn hóa, UI | Gọi nhà cung cấp qua server |
| KLineChart Pro/core9 | Chart kỹ thuật VN có bộ công cụ/chỉ báo, chạy trong iframe nội bộ | Không; app cấp dữ liệu DNSE qua Datafeed |
| TradingView Lightweight Charts5 | Overview giá ngày và API chart ngoài VN | Không; app đưa dữ liệu nguồn vào |
| TradingView Advanced Chart widget miễn phí | Nhúng chart do TradingView lưu trữ, có toolbar/chỉ báo riêng | Feed TradingView riêng, phụ thuộc mã được phép nhúng |

[Lightweight Charts](https://tradingview.github.io/lightweight-charts/docs) được import ở client và vẽ trong div bằng `createChart`, `addSeries`, `setData`. Giữ attribution. Đây là thư viện chart, không phải endpoint cấp dữ liệu thị trường.

## DNSE: endpoint app thực sự gọi

```text
GET https://api.dnse.com.vn/chart-api/v2/ohlcs/stock
    ?symbol=SSI|VCI|FPT&resolution=1D|1&from=<Unix giây>&to=<Unix giây>
GET https://api.dnse.com.vn/chart-api/v2/ohlcs/index
    ?symbol=VNINDEX&resolution=1D|1&from=<Unix giây>&to=<Unix giây>
```

- Nến ngày: `resolution=1D`, `from=0`, `to=giờ server hiện tại`, giữ các nến ngày hợp lệ đã đóng; không cắt còn300 nến.
- Nến phút: `resolution=1`, cửa sổ10 ngày lịch, chart giữ tối đa300 nến đóng gần nhất. Giá trên thẻ lấy close nến phút mới nhất, có thể còn hình thành.
- Response là các mảng song song `t,o,h,l,c,v` và `nextTime`; t là Unix giây. Tất cả request đã kiểm tra có nextTime=0; tích hợp chưa có paging của một cursor khác0, không hứa độ phủ quá giới hạn server trả.
- Giá cổ phiếu thô theo nghìn đồng: adapter nhân1000 bằng Decimal cho OHLC/quote; chỉ số nhân1. Không nhân volume. Đối chiếu20/11: SSI20 ->20.000VND, FPT45 ->45.000VND, phù hợp [bài tổng kết DNSE](https://www.dnse.com.vn/senses/tin-tuc/vn-index-giam-khong-dang-ke-hon-400-co-phieu-van-chim-trong-sac-do-35304012). Không suy đơn vị từ độ lớn của số tại runtime.
- Không có turnover/reference rõ ràng thì để null, không lấy close×volume làm giá trị giao dịch thật. Giá vốn chỉ vẽ khi khớp đúng mã/đồng tiền; VNINDEX không phải cổ phiếu để nhập vị thế.

Đường chart này đọc được **không key/cookie**, khác **DNSE OpenAPI chính thức** tại openapi.dnse.com.vn. Tài liệu chính thức [OHLC](https://developers.dnse.com.vn/docs/dnse/get-ohlc-history/) dùng `/price/ohlc` và cần quyền/key; trang tài liệu đó không phải hợp đồng hỗ trợ cho chart-api/v2. Chưa có cam kết quota/SLA/độ trễ cho endpoint thử nghiệm.

## API nội bộ và cấu hình

```text
GET /api/market
GET /api/market/history?instrumentId=HOSE:SSI
GET /api/market/sessions?instrumentId=HOSE:SSI
GET /api/market/candles?instrumentId=HOSE:SSI&interval=1d
GET /api/market/candles?instrumentId=HOSE:VCI&interval=1m
```

Browser gọi API nội bộ; Next server gọi DNSE. history là chuỗi giá dài cho tổng quan; sessions là10phiên OHLCV đã đóng; candles cho chart kỹ thuật. Không cần CORS DNSE trên browser, không lộ key, không gửi danh mục/giá vốn tới nguồn.

Bật/tắt bằng `DNSE_EXPERIMENTAL_ENABLED=true|false` trong `apps/web/.env.local`, khởi động lại nếu server chưa nhận biến mới. Bản mẫu `.env.example` mặc định false; local của người dùng đã bật theo yêu cầu. Mapping/path/TTL/limits ở config/market-data.ts, capability/default frame ở config/instruments.ts. Nhóm ở config/markets.ts và config/chart.ts.

- Quote/nến phút cache15 giây, browser kiểm tra20 giây khi đang hiển thị.
- Lịch sử ngày cache5 phút; quote mới cập nhật đường Giá API riêng.
- Mỗi mã/khung có cache và request coalescing riêng; lỗi một mã không thay giá các mã khác. Lỗi429 chờ Retry-After, mất nguồn giữ stale có hạn hoặc thiếu thật.
- Thẻ kiểm tra có giá, mốc nến nguồn, thời điểm server nhận, tuổi mốc và nhật ký trong lần mở trang. Nhịp polling/tuổi mốc nến không chứng minh độ trễ giao dịch hoặc LIVE.

## TradingView: cách nhúng đang dùng

Component TradingViewEmbed tạo container có kích thước từ token, gắn script:

```text
https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js
```

Truyền cấu hình JSON gồm symbol có venue, interval, theme, locale vi_VN, timezone Asia/Ho_Chi_Minh, autosize, toolbar/details theo breakpoint. Khi đổi mã thì dọn widget cũ và nhúng lại. Xem [cấu hình Advanced Chart widget](https://www.tradingview.com/widget-docs/widgets/charts/advanced-chart/).

Ví dụ mapping: BINANCE:BTCUSDT, OANDA:XAUUSD, TVC:USOIL, FX:US30 (CFD FXCM). Với nhóm HOSE, có thể chuyển sang tab TradingView hoặc mở trực tiếp; việc có symbol page không đảm bảo nhúng được. [FAQ TradingView](https://www.tradingview.com/widget-docs/faq/data/) giải thích giới hạn mã và việc widget không cấp API xuất giá/chèn dữ liệu riêng. Vì vậy app dùng chartlibrary nhận dữ liệu riêng (Pro cho VN) để vẽ DNSE và giá vốn local; không đọc iframe hoặc nạp DNSE vào widget miễn phí.

## Kiểm tra lại

- `npm run verify:vnindex`: kiểm tra feed VN-Index.
- `npm run verify:vn`: kiểm tra cả bốn mã, đơn vị và lịch sử ngày; bằng chứng ghi artifacts/local, không là runtime fallback.
- `npm run check`, `npm run typecheck`, `npm test`, `npm run build`: các gate của dự án.
