# Danh mục mã Việt Nam, cập nhật giao dịch và ngân sách API

Kiểm chứng ngày **27/11/2026**, giờ Việt Nam. Đây là khảo sát nguồn và đề xuất kiến trúc; các nguồn mới bên dưới **chưa được tích hợp vào runtime**. Search của app vẫn dùng catalog cấu hình sẵn. Kết quả HTTP không thay thế quyền khai thác dữ liệu, quota hoặc SLA.

**Cập nhật sau khi đọc bundle DNSE cùng ngày:** `/market-api/tickers` và POST `/market-api/tickers/_suggest_all` của website đã trả200 không key; hai trang nhỏ có total2142 mã nhiều loại, filterFPT trả một cổ phiếu HOSE. Đây là API website khác OpenAPI `/market/instruments` cần khóa trong khảo sát ban đầu bên dưới. Xem [phân tích mới](REFERENCE_WEBSITE_DATA_ARCHITECTURE.md) để không hiểu nhầm DNSE không có nguồn danh mục không khóa. Chưa tích hợp, tải hết danh mục hoặc xác nhận quota/quyền của endpoint website.

## Kết quả theo nhà cung cấp

| Nguồn | Danh mục/search đã kiểm tra | Dữ liệu giao dịch | Kết luận cho app |
| --- | --- | --- | --- |
| CafeF | File JSON danh mục trả 200 không khóa: 3.133 hồ sơ, không trùng Symbol trong mẫu toàn bộ | Endpoint snapshot giá FPT/SSI trả 200 không khóa; kiểm tra biến động riêng bên dưới | Ứng viên thử nghiệm cho danh mục và snapshot; chưa có quota/quyền sử dụng được xác nhận |
| FireAnt | JavaScript website có endpoint tìm mã; request không Authorization trả 401 | Endpoint chi tiết FPT cũng trả 401 khi không Authorization; tài liệu MetaKit mô tả dữ liệu tick/phút nhưng là sản phẩm khác | Chưa xác nhận API get-all không khóa; không lấy token trong bundle hoặc sao chép phiên đăng nhập |
| Simplize | Endpoint suggestions trả 200 không khóa, 15 kết quả mặc định; trang cổ phiếu công bố 1.626 mã tại lần khảo sát | Endpoint giá theo ticker trả 403 Cloudflare; dừng kiểm tra endpoint đó | Search có dữ liệu nhưng chưa chứng minh get-all; không suy gói web thành quyền API |
| DNSE | API chính thức `/market/instruments` hỗ trợ danh mục/phân trang; thiếu X-API-Key trả 401 | Endpoint chart thử nghiệm đang dùng cập nhật nến trong phiên; OpenAPI chính thức có REST và WebSocket riêng | Giữ nguồn hiện tại ở trạng thái thử nghiệm/có thể trễ; kết nối chính thức khi được cấp quyền |

Số mã giữa các nguồn khác nhau vì phạm vi, loại chứng khoán và trạng thái lưu trữ khác nhau. Chưa xác minh đầy đủ niêm yết/hủy niêm yết/tạm ngừng của từng bản ghi.

## CafeF: đã tìm thấy file danh mục không khóa

Website CafeF tự tham chiếu tài nguyên này trong trang screener:

```http
GET https://cafefnew.mediacdn.vn/Search/company.json
```

Response là mảng có các trường `Symbol`, `Title`, `Description`, `AvatarUrl`, `RedirectUrl`, `CenterId`, `Orderby`, `IsVn30`, `IsHnx30`. Ví dụ FPT có tên doanh nghiệp và đường dẫn HOSE.

Tại lần lấy mẫu:

| CenterId | Nhóm đối chiếu từ đường dẫn website | Số hồ sơ |
| --- | --- | --- |
| 1 | HOSE | 731 |
| 2 | HNX, đường dẫn `hastc` | 464 |
| 9 | UPCOM | 1.152 |
| 8 | OTC | 786 |

**3.133 hồ sơ không đồng nghĩa 3.133 cổ phiếu đang giao dịch.** Có ETF và OTC; thiếu trường trạng thái niêm yết/tạm ngừng chuẩn hóa. Không dùng quy tắc độ dài ticker để xác định loại chứng khoán. Không tự đưa OTC, ETF hoặc hồ sơ lịch sử vào universe cổ phiếu đang hoạt động.

Trang [screener CafeF](https://cafef.vn/du-lieu/screener.aspx) còn nhúng `jsonData` có 1.554 hàng, gồm mã/tên/sàn/EPS/PE/giá/UpdatedDate. Đây là dữ liệu website, không phải hợp đồng API được cam kết; thời gian cập nhật và phạm vi từng hàng cần kiểm tra riêng. Không lấy số 1.554 hoặc 3.133 làm tổng chính thức của sàn.

File danh mục trả `Cache-Control: no-cache, no-store, must-revalidate` trong lần kiểm tra. Không mặc định xây kho lưu/cache lâu dài từ tài nguyên này khi chưa xác nhận chính sách phù hợp. Đề xuất đồng bộ danh mục hằng ngày bên dưới chỉ áp dụng với nguồn cho phép lưu/cache. Có thể trao đổi qua mục Liên hệ dữ liệu ở website CafeF về quyền danh mục, lưu trữ, hiển thị và hạn mức.

### Snapshot giao dịch CafeF

JavaScript [stock.min.js](https://cafefnew.mediacdn.vn/scripts/stock.min.js) của CafeF tham chiếu:

```http
GET https://cafef.vn/du-lieu/Ajax/PageNew/RealtimePricesHeader.ashx?symbols=FPT;SSI
```

Response object theo ticker; đã thấy `Price`, `RefPrice`, `Volume`, `OpenPrice`, `HighPrice`, `LowPrice`, `LastTradeDate`, bid/ask và khối ngoại. Không chuyển mọi trường 0 thành số đo thật khi chưa biết ý nghĩa missing. Giá stock cần đối chiếu đơn vị nghìn VND trước khi nối vào contract VND của app; volume, board, phạm vi khớp/thỏa thuận và thứ tự bid/ask cần xác minh riêng.

Website đặt `AUTO_REFRESH_TIME=15000` trong script. Đây là chu kỳ client của chính website, **không phải quota được cấp cho app bên ngoài hoặc SLA 15 giây**. Kiểm tra hai snapshot cách nhau khoảng 30 giây được lưu ở proof local; không có load test.

Hai request bắt đầu lúc 10:15:58 và 10:16:28 ngày 27/11/2026 đều trả 200:

| Mã | Price raw ở cả hai mẫu | Volume raw mẫu đầu | Volume raw mẫu sau |
| --- | --- | --- | --- |
| FPT | 45 | 5.125.400 | 5.133.400 |
| SSI | 19,2 | 3.116.700 | 3.117.900 |

`LastTradeDate` cũng tiến theo thời gian. Có thay đổi snapshot trong phiên dù giá giữ nguyên; chưa xác định được mọi khớp lệnh có xuất hiện hay không. Không suy độ trễ dưới một giây từ trường này vì chưa đối chiếu event của sàn hoặc xác minh ý nghĩa timestamp bằng đặc tả. Thời điểm local trong proof là lúc bắt đầu request (`requestedAt`), không giả làm timestamp nhận xong response.

## FireAnt: cần phân biệt website, API và MetaKit

Trong bundle công khai của website có các request:

```http
GET https://restv2.fireant.vn/symbols/search?keywords=FPT&offset=0&limit=10
GET https://restv2.fireant.vn/symbols/FPT
```

Cả hai request không Authorization trả **401**. Không tiếp tục dùng token nhúng, token của người khác hoặc né xác thực. Chưa xác nhận endpoint get-all không khóa, quota REST cho ứng dụng ngoài, phương thức cấp quyền và phí API.

Tài liệu [MetaKit](https://help.fireant.vn/fireant-metakit/intro/) và [loại dữ liệu](https://help.fireant.vn/fireant-metakit/cac-loai-du-lieu/) mô tả dữ liệu cổ phiếu tick/phút cập nhật trong phiên qua phần mềm cho AmiBroker/MetaStock; cần hội viên Thiết yếu trở lên. Mua hội viên hoặc xem miễn phí trên website không tự xác nhận quyền dùng REST/stream trong web app khác. Chưa đo được độ trễ feed FireAnt trong phiên do không có kết nối được cấp quyền.

## Simplize: search có kết quả, chưa xác minh get-all API

Bundle website tham chiếu endpoint sau; gọi không query và không token trả 200 với 15 gợi ý:

```http
GET https://api2.simplize.vn/api/search/company/suggestions
```

Trường đã thấy: `companyId`, `ticker`, `name`, `stockExchange`, `type`, ảnh và trường highlight. Chưa xác minh tham số tìm kiếm/phân trang để lấy toàn bộ danh mục. Không gọi request rỗng rồi coi 15 gợi ý là get-all.

Header thực tế có `x-ratelimit-limit: 2000`, `x-ratelimit-remaining: 1965`, `x-ratelimit-reset: 14`. **Chưa biết cửa sổ thời gian, đơn vị reset hoặc phạm vi IP/tài khoản/endpoint**; không suy ra được 2.000 request/phút hay quyền fetch liên tục.

Endpoint giá tìm thấy trong bundle:

```http
GET https://api2.simplize.vn/api/company/se/market/tickers?tickers=FPT,SSI
```

Request kiểm tra trả **403 Cloudflare**. Không đổi fingerprint/proxy/token để vượt chặn; chưa đo được cadence hoặc độ trễ. Trang [cổ phiếu](https://simplize.vn/co-phieu) công bố danh mục rộng, nhưng [điều khoản](https://simplize.vn/terms) hạn chế sao chép/phân phối khi chưa có sự đồng ý. Dùng tích hợp ngoài cần xác nhận quyền với nhà cung cấp; không bật nguồn này làm feed mặc định.

## DNSE: hai hệ thống khác nhau

### Chart thử nghiệm app đang sử dụng

```http
GET https://api.dnse.com.vn/chart-api/v2/ohlcs/stock?symbol=FPT&resolution=1&from=<unix>&to=<unix>
GET https://api.dnse.com.vn/chart-api/v2/ohlcs/index?symbol=VNINDEX&resolution=1&from=<unix>&to=<unix>
```

Đã lấy VNINDEX/FPT/SSI lúc 10:12:09, 10:12:29, 10:12:50 và 10:14:50 ngày 27/11/2026. Các response trả 200, không có header rate-limit trong mẫu đầu:

| Lúc lấy mẫu, giờ VN | Nến mới nhất | VNINDEX, điểm | FPT, VND | SSI, VND |
| --- | --- | --- | --- | --- |
| 10:12:09 | 10:11 | 1.660,86 | 45.000 | 19.200 |
| 10:12:29 | 10:11 | 1.660,86 | 45.000 | 19.200 |
| 10:12:50 | 10:11 | 1.660,86 | 45.000 | 19.200 |
| 10:14:50 | 10:13 | 1.661,44 | 45.050 | 19.200 |

Volume của cả ba nến mới nhất cũng khác ở mẫu sau. Kết luận: **nguồn có cập nhật trong phiên**, chưa chứng minh push liên tục theo từng khớp. `t` là đầu nến phút; tuổi nến khoảng 70–110 giây ở các mẫu này không phải độ trễ của giao dịch cuối. Không có timestamp sàn tương ứng để xác nhận end-to-end latency hay tần suất cập nhật tối đa.

App hiện poll 20 giây khi tab hiển thị, cache quote/phút 15 giây, cache ngày 5 phút. Chỉ báo dùng nến đóng; có `closeDelayMs=60000`. Đây là chờ đóng nến phục vụ phân tích, khác độ trễ báo giá. Không đổi freshness thành LIVE chỉ từ mẫu trên. Quota chính thức OpenAPI bên dưới **không áp dụng mặc nhiên** cho chart endpoint này.

### OpenAPI chính thức

[Danh mục mã](https://developers.dnse.com.vn/docs/dnse/get-instruments/): `GET https://openapi.dnse.com.vn/market/instruments`, hỗ trợ lọc loại chứng khoán/sàn và phân trang. Không có `X-API-Key` nhận 401. Chưa gọi thành công bằng khóa, chưa xác minh gói phí/quyền cụ thể của tài khoản.

[Rate limits](https://developers.dnse.com.vn/docs/guide/ratelimits/) tại ngày khảo sát, theo API key và endpoint:

| Nhóm endpoint | Request/giờ | Request/24 giờ |
| --- | --- | --- |
| Instruments | 1.000 | 10.000 |
| OHLC | 50.000 | 100.000 |
| Latest trades / latest quotes | 10.000 | 100.000 |
| Market index | 1.000 | 10.000 |

Vượt rate có thể trả 429; vượt quota ngày có thể trả 403. Cần theo dõi header/reset và quyền thực tế thay vì chỉ dựa số trong tài liệu.

[Market Data WebSocket](https://developers.dnse.com.vn/docs/guide/market-data/connect/) công bố `wss://ws-openapi.dnse.com.vn`: tick/quotes/OHLC đang hình thành theo sự kiện, OHLC đóng theo kỳ, chỉ số theo chu kỳ 5 giây trong bảng tần suất. Tài liệu có giới hạn 10 connections/user, 200 streams/connection và phiên kết nối tối đa 8 giờ; không suy stream bằng một mã hoặc giấy phép phân phối. App chưa tích hợp WebSocket chính thức. Độ trễ thực tế chưa đo; cần cấp quyền rồi kiểm tra event time, heartbeat, reconnect và backfill.

## Miễn phí có liên quan đến fetch liên tục thế nào?

Miễn phí nói về giá và quyền của gói, còn chu kỳ cập nhật, số lần gọi và quyền lưu/hiển thị là các điều kiện riêng. Một URL trả 200 không khóa chưa chứng minh có API miễn phí không giới hạn.

- Fetch nhanh hơn có thể gặp 429, hết quota hoặc bị chặn; không làm upstream cập nhật nhanh hơn.
- Không thể suy ra tự phát sinh phí khi gọi nhiều nếu chưa có điều khoản tính phí tương ứng. Gói tính credit/request có thể tiêu hao hạn mức; phải đọc biểu phí được cấp.
- Trả phí cũng cần tuân thủ quota và phạm vi dữ liệu. Gói cá nhân không mặc nhiên cho phép phân phối cho tổ chức/công khai.
- Không thử tìm quota bằng cách tăng tải đến khi bị chặn. Các phép đo ở đây chỉ là số ít request kiểm chứng.

## Chu kỳ đề xuất cho SÓNG

Các giá trị sau là **đề xuất kỹ thuật**, không phải cấu hình mới hoặc tần suất nhà cung cấp bảo đảm:

| Dữ liệu | Chu kỳ khởi đầu | Phạm vi |
| --- | --- | --- |
| Danh mục mã | 1 lần/ngày trước phiên | Chỉ nguồn cho phép lưu/cache; phân trang, không fetch upstream mỗi lần gõ |
| Search trong catalog | Debounce 250–300 ms ở UI | Tìm nội bộ; ưu tiên ticker chính xác, tên không dấu, sàn/loại rõ |
| Snapshot giá nguồn chưa có quota/SLA | 20–30 giây | Chỉ vài mã đang xem/watchlist; không cam kết an toàn chỉ từ khoảng nghỉ này |
| Nến phút | 30–60 giây | Chỉ mã/khung đang mở; fetch phần mới nếu nguồn hỗ trợ |
| Nến ngày dài hạn | Khoảng 5 phút trong phiên hoặc theo nhu cầu | Tải lịch sử ban đầu một lần; hợp nhất phần mới, chốt sau phiên |
| P/E/P/B và dữ liệu cơ bản | 30 phút đến 1 ngày tùy nguồn | App hiện cache định giá VNINDEX 30 phút; không cần poll theo giây |
| Nguồn WebSocket được cấp quyền | Subscribe theo sự kiện | UI có thể gom render 250–1.000 ms; đây là nhịp render, không phải polling upstream |

Ngoài giờ, nghỉ trưa hoặc ngày nghỉ: giảm/ngừng polling theo lịch và trạng thái phiên đã xác minh, vẫn cần lần đối soát sau phiên. Tab ẩn dừng vòng poll, khi mở lại fetch một lần. Một cổ phiếu không có giao dịch mới hoặc đang ATO/ATC không nhất thiết hỏng feed; giá dự khớp là trường riêng.

Độ trễ người dùng thấy gồm độ trễ nguồn, thời gian dựng nến, cache và chờ lần poll tiếp theo. Không cộng mọi TTL thành một con số SLA cố định vì nhiều lớp có thể chồng lấp. Muốn đo đúng cần `exchangeEventTime`, thời điểm nhận ở server và thời điểm render cùng đồng hồ đã đồng bộ; luôn giữ `asOf` và `receivedAt` riêng.

### Ngân sách request khi mở rộng

Nếu mỗi mã cần một request, 10 mã/20 giây tương đương **1.800 request/giờ** cho một collector, chưa tính retry/lịch sử. 2.000 mã/20 giây là **360.000 request/giờ**. Số này vượt các ví dụ quota OpenAPI bên trên; không dùng chart thử nghiệm để quét toàn thị trường.

Đề xuất: browser → API của app → collector/cache chung → upstream. Gom request nếu provider hỗ trợ; chia kết quả cho nhiều client theo quyền, không để mỗi người tự gọi upstream. In-process cache hiện tại chỉ giảm trùng trong một process; nhiều replica cần shared cache, điều phối collector và ngân sách theo key/endpoint. Dự phòng quota cho retry/backfill. Với 429 tôn trọng Retry-After/reset, backoff có jitter; 401/403 dừng và kiểm tra quyền/quota thay vì đổi IP hoặc khóa.

## Kết luận áp dụng và bằng chứng

CafeF là ứng viên danh mục không khóa đã gọi thành công; cần lọc loại/trạng thái và xác nhận điều kiện lưu/sử dụng. DNSE chart hiện tại có cập nhật trong phiên theo nến phút, tiếp tục hiển thị có thể trễ. Realtime theo tick nên đi qua API/stream được cấp quyền. Chưa đổi provider, polling, search hay UI trong đợt khảo sát này.

Bằng chứng local trong `artifacts/local/` (ignored, không import runtime):

- `vn-sources-research-2026-11-27.json`: trạng thái HTTP, metadata và kết quả so sánh snapshot; không có khóa/token.
- `vn-source-cadence-2026-11-27.json`: bốn vòng DNSE trực tiếp, timestamp nến, lúc bắt đầu request và duration khi đã đo.

Đây là kiểm tra upstream, không phải xác nhận màn hình app/end-to-end hoặc cam kết feed luôn có cùng độ trễ.
