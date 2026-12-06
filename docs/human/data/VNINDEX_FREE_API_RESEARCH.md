# API VN-Index miễn phí — kết quả tìm hiểu

Đây là hồ sơ nghiên cứu trước khi tích hợp. Trạng thái triển khai hiện tại và hướng dẫn xem ở [DNSE & TradingView](DNSE_TRADINGVIEW_GUIDE.md).

Kiểm tra ngày **23/11/2026, khoảng08:00 giờ Việt Nam**. Đây là báo cáo nghiên cứu và các request đọc thử, chưa là adapter đang chạy trong app.

## Kết quả chính

**Có endpoint không cần key đang trả dữ liệu VN-Index:**

```text
GET https://api.dnse.com.vn/chart-api/v2/ohlcs/index
    ?symbol=VNINDEX
    &resolution=1D
    &from=<Unix giây>
    &to=<Unix giây>
```

Đã gọi trực tiếp từ Node server, không API key/cookie, không giả Origin/Referer. [Request ngày đã kiểm tra](https://api.dnse.com.vn/chart-api/v2/ohlcs/index?symbol=VNINDEX&resolution=1D&from=1792713600&to=1795392000) trả **HTTP200,21 bản ghi OHLCV** trong khoảng23/10–20/11/2026. Sáu mảng t/o/h/l/c/v có cùng độ dài; kiểm tra thứ tự thời gian và quan hệ OHLC hợp lệ trong response ngày đã lấy.

Endpoint chart này khác **OpenAPI chính thức** tại openapi.dnse.com.vn. Việc request công khai thành công không xác nhận quota, cam kết cập nhật, quyền phân phối hoặc quyền thương mại. Chưa tìm được tài liệu chính thức DNSE công bố hợp đồng hỗ trợ cho đường chart-api/v2/ohlcs này.

## Kết quả thử thật

| Request | Xác thực | Kết quả |
| --- | --- | --- |
| DNSE chart `/index`, VNINDEX,1D | Không | HTTP200,21 bản ghi; nến cuối phiên20/11/2026 |
| DNSE chart `/index`, VNINDEX,1 phút | Không | HTTP200,90 bản ghi trong cửa sổ yêu cầu13:00–15:00 phiên20/11; không suy rằng các phút liên tục/đủ mọi khớp lệnh |
| DNSE chart `/stock`, SSI,1D | Không | HTTP200,21 bản ghi; đơn vị giá cổ phiếu cần đối chiếu trước tích hợp |
| SSI chính thức `/api/v3/data/indexSummary?index=VNINDEX...` | Không | HTTP401 Unauthorized |
| DNSE chính thức `/price/ohlc?symbol=VNINDEX...` | Không | HTTP401, yêu cầu X-API-Key |

VN-Index nến ngày cuối được trả: O1671.25, H1688.79, L1666.41, C1688.79 điểm. Đây là số quan sát lịch sử, **không là báo giá hiện tại**. Request thực hiện trước phiên sáng23/11, nên chưa đo độ trễ khi thị trường mở. Dữ liệu phút đã đọc là lịch sử, không chứng minh có stream realtime hoặc độ trễ xác định.

Bằng chứng metadata/request lưu local ở `artifacts/local/vnindex-research-proof.json` (ignored, không là runtime data hay fixture fallback). Không lưu dữ liệu tài khoản hoặc credential.

## Những lựa chọn còn lại

| Nguồn | Chi phí/điều kiện đã xác minh từ tài liệu | Phù hợp |
| --- | --- | --- |
| DNSE chart endpoint công khai | Gọi không key thành công; chưa xác minh chính sách API/quota | Nghiên cứu local, thử nghiệm có thể tắt |
| SSI FastConnect V3 | SSI công bố hiện chưa thu phí; cần tài khoản chứng khoán và key | Đường tích hợp chính thức cho cá nhân có tài khoản |
| DNSE OpenAPI | Cần tài khoản ACTIVE, đăng ký LightSpeed API và key; chưa xác nhận mức phí hiện hành trong tài liệu đã đọc | REST OHLC và WebSocket chỉ số theo tài khoản được cấp |
| Vnstock thế hệ6 | Connector vnstock-oapi miễn phí cá nhân/nghiên cứu, vẫn cần key OpenAPI của nguồn | Công cụ Python kết nối, không thay thế quyền truy cập nguồn |

SSI có [indexSummary](https://developers.ssi.com.vn/en/docs/api-reference/data-indexSummary) cho VNINDEX và [OHLC](https://developers.ssi.com.vn/en/docs/api-reference/data-ohlc) cho lịch sử. [FAQ SSI](https://developers.ssi.com.vn/docs/faq/service-overview) xác nhận phí/điều kiện; có thể cấp key chỉ đọc Market Data. Chưa thử response có key vì người dùng chưa có credential.

[DNSE OHLC](https://developers.dnse.com.vn/docs/dnse/get-ohlc-history/) công bố dữ liệu nến cho chỉ số. [Market Data WebSocket](https://developers.dnse.com.vn/docs/guide/market-data/connect/) có kênh VNINDEX, mô tả nhịp Market Index5 giây. Đây là đặc tả chính thức, chưa đo stream thực tế với tài khoản. [Điều khoản DNSE](https://hdsd.dnse.com.vn/die-u-khoa-n-di-ch-vu-dnse/dieu-khoan-san-pham-dich-vu/dieu-khoan-san-pham-lightspeed-api) yêu cầu chấp thuận khi phân phối dịch vụ/dữ liệu cho bên thứ ba; không suy từ truy cập cá nhân sang pilot tổ chức hoặc thương mại.

[Vnstock6](https://vnstocks.com/docs/vnstock/v6/gioi-thieu) chuyển sang kết nối bằng key của nguồn. Các hướng dẫn VCI/KBS không key của phiên bản cũ không chứng minh cách dùng hiện hành. App Next.js không cần thêm Python chỉ để gọi REST VNINDEX.

## Cách gắn vào app khi triển khai

Luồng đề xuất:

```text
ChartScreen / MarketScreen
  -> Next API route
  -> market service + cache
  -> adapter DNSE chart (chế độ thử nghiệm opt-in)
  -> normalized VNINDEX OHLCV
  -> Lightweight Charts và chỉ báo local
```

- Giữ TradingView ở chế độ hiện có. Dữ liệu DNSE dùng cho tab **Dữ liệu API**/chart ứng dụng; không thể nạp feed DNSE vào widget TradingView miễn phí để mở khóa HOSE bị giới hạn.
- Nếu chọn hướng không tài khoản: thêm adapter thử nghiệm có cấu hình bật/tắt, mặc định tắt; chưa dùng cho tổ chức/thương mại khi quyền chưa rõ. Không đổi runtime trong lượt nghiên cứu này.
- Endpoint/cache/capability đặt trong config, mapping `HOSE:VNINDEX` -> `index`/`VNINDEX`; gọi upstream ở server. Hai response đọc không có Access-Control-Allow-Origin; không dựa vào fetch trực tiếp từ browser (đây chưa là kiểm tra CORS với Origin thực).
- Bắt đầu bằng nến ngày đã đóng và nhãn EOD. Giá close nến không phải last-trade quote realtime. Chỉ mở nến phút/nhãn trong phiên sau khi kiểm tra độ trễ vào giờ giao dịch.
- Trường t của nến ngày cuối là20/11/2026 09:00 Việt Nam: đó là mốc bắt đầu nến, không phải lúc chốt phiên/asOf của một giao dịch. Không dùng receivedAt để làm giá trông mới.
- VNINDEX là điểm (POINT), không nhân1000 hay nhập như cổ phiếu. Với SSI, đơn vị20 trong response không được coi ngay là20VND hoặc tự nhân1000 trước khi đối chiếu nguồn/điều chỉnh giá.
- Nguồn không có turnover/reference/phiên thì giữ thiếu. Không dựng quoteVolume bằng close×volume để giả giá trị giao dịch thật; contract Candle hiện bắt buộc quoteVolume/closeTime nên cần sửa producer/consumer/schema một cách rõ ràng khi triển khai.
- Chỉ hỗ trợ resolution đã gọi thử và xác minh ngữ nghĩa; không gửi thẳng1h/4h của Binance sang DNSE. Kiểm tra pagination nextTime, warm-up, nến đang chạy, nghỉ lễ và ATC trước khi phân tích.
- Cache/coalesce request ở server, cadence ban đầu bảo thủ do ứng dụng chọn (không phải quota DNSE đã xác nhận), backoff429/timeout; không đổi nguồn hoặc dùng fixture âm thầm.

## Khuyến nghị cho dự án

**Giai đoạn cá nhân chưa có tài khoản:** DNSE chart là ứng viên không key đã có bằng chứng kỹ thuật, có thể phát triển thành adapter thử nghiệm opt-in. Chưa hứa realtime hoặc quyền chia sẻ.

**Đường vận hành được công bố:** ưu tiên SSI FastConnect V3 nếu chấp nhận đăng ký tài khoản/key, vì thông tin hiện chưa thu phí được SSI xác nhận rõ. Với pilot tổ chức/thương mại, cần quyền hiển thị/phân phối phù hợp từ nguồn, không tái sử dụng mặc định key cá nhân.
