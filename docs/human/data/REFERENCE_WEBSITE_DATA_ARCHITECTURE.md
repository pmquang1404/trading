# Các website tham khảo tổ chức API và datafeed như thế nào?

**Cập nhật sau khảo sát:** SÓNG đã nối catalog/search và snapshotstock DNSEwebsite, CafeFsnapshot tùy chọn. Xem [triển khai hiện tại](VN_DATA_RUNTIME.md). Các đoạn mô tả khoảng cách runtime trong báo cáo dưới đây là trạng thái lúc khảo sát, trước đợt tích hợp.

Khảo sát ngày **27/11/2026**: SH Chứng Khoán, FireAnt, CafeF, Simplize và DNSE Entrade X. Mục đích là học cách phân tách dữ liệu và điều phối cập nhật cho SÓNG. Không sao chép ứng dụng hoặc bật các endpoint website thành nguồn vận hành mặc định.

## Cách đọc kết quả

Có bốn mức bằng chứng:

- **HTTP đã kiểm tra:** đã gửi request đọc dữ liệu, ghi status và hình dạng response.
- **Mã client:** có trong HTML/JavaScript mà website công khai tải; chứng minh có implementation đó trong bản build, chưa chứng minh luồng được thực thi ở mọi màn hình/tài khoản.
- **Tài liệu chính thức:** nhà cung cấp mô tả hợp đồng tích hợp; chưa đồng nghĩa kết nối của SÓNG được cấp quyền hoặc đã chạy.
- **Suy luận/đề xuất:** kết luận kiến trúc hoặc lựa chọn cho SÓNG từ các bằng chứng trên.

Đợt này đọc HTML, script ứng dụng và tài liệu công khai, kiểm tra một số API đọc. Không có HAR từ phiên trình duyệt đã đăng nhập, không đo WebSocket market thực tế, không gọi API đặt lệnh hoặc dữ liệu tài khoản. Request bị 401/403 được dừng; không lấy token trong bundle, không đổi proxy/fingerprint để vượt chặn. Không xác nhận được database, hạ tầng cache/server, SLA, phí hay quyền phân phối chỉ từ frontend.

## Kết luận chính

Một app không nhất thiết có một API riêng cho mỗi mã hoặc mỗi loại tài sản. Các nguồn khảo sát thường có **API dùng chung nhận ticker/type/resolution**, đồng thời tách đường tải danh mục, snapshot, lịch sử, stream và thông tin cơ bản.

```mermaid
flowchart LR
  U[Người dùng chọn mã và tác vụ] --> C[Danh mục: mã / sàn / loại / capability]
  C --> S[Snapshot hiện tại]
  C --> H[Lịch sử theo khoảng và độ phân giải]
  C --> F[Định giá / hồ sơ / tin tức]
  S --> V[Bảng giá và thẻ thông tin]
  H --> B[Chart adapter]
  R[Stream theo mã / topic] --> V
  R --> B
  F --> P[Tab phân tích cơ bản]
  A[Tài khoản và quyền riêng] --> O[Lệnh / vị thế / số dư]
```

Đây là sơ đồ tổng hợp để giải thích mô hình, không phải sơ đồ backend đã xác minh của bất kỳ website nào.

| Website | Điều quan sát được | Cách xử lý đáng học |
| --- | --- | --- |
| SH | Chart TradingView và sidebar đã quan sát ngày 22/11; HTTP khảo sát mới trả 403 | Tách lớp chọn tài sản khỏi chart nhúng; chưa xác minh API của SH |
| FireAnt | Next.js; REST cho nhiều nhóm thông tin; SignalR/WebSocket và MessagePack trong code báo giá | Dùng chung kết nối, quản lý subscriber, gom cập nhật UI, resubscribe khi reconnect |
| CafeF | Trang dữ liệu, REST snapshot, bảng giá SignalR; có code GraphQL và các thư viện chart | Snapshot để khởi tạo/đối soát, stream để cập nhật; phân biệt code đang khởi tạo với code comment |
| Simplize | Next.js, dữ liệu ban đầu trong HTML, REST theo tính năng và WebSocket theo ticker | Không fetch lại mọi khối cùng nhịp; quản lý số nơi đang dùng cùng một ticker |
| DNSE | SPA React với module riêng; service URL theo nghiệp vụ; chart datafeed có history và realtime riêng | Phân tách market/chart/account/order; chart engine không đồng nghĩa nguồn dữ liệu |

## SH Chứng Khoán

Nguồn: [bieudo.shchungkhoan.com](https://bieudo.shchungkhoan.com/), [khảo sát giao diện trước đây](../design/REFERENCE_REVIEW.md).

- Ngày 22/11 đã quan sát sidebar chọn nhóm tiền tệ/chỉ số/hàng hóa/crypto, chart TradingView lớn và toolbar.
- Ngày 27/11, request HTML trả 403; công cụ đọc web cũng không truy cập được. Không có bundle mới để xác nhận danh sách API hoặc trình tự request của SH.
- Vì vậy chưa kết luận SH có backend báo giá riêng, mua data ở đâu hoặc có quyền lấy giá từ TradingView.

**Suy luận có giới hạn:** giao diện như SH có thể được xây bằng một catalog symbol và widget được đổi symbol khi chọn mã. Đây là mô hình khả thi, không phải khẳng định implementation của SH. Theo [FAQ widget TradingView](https://www.tradingview.com/widget-docs/faq/general/) và [Datafeed API](https://www.tradingview.com/charting-library-docs/latest/connecting_data/Datafeed-API/), cần phân biệt widget có feed của TradingView với thư viện chart được nối feed riêng. Nhìn thấy chart không cung cấp API giá cho NAV, watchlist hoặc P/E/P/B của app.

## FireAnt: REST và một lớp điều phối stream

Nguồn đã đọc: [trang chủ](https://fireant.vn/), bundle `/_next/static/chunks/pages/_app-4c2dccf1ff20dd19.js` của bản build khảo sát. Trang `/dashboard` trả 403 trong đợt này; phân tích dưới đây là code client, không phải trace dashboard đang chạy.

### Phân nhóm dữ liệu

| Nhóm | API/method tìm thấy | Mức xác minh |
| --- | --- | --- |
| Tìm mã | REST `/symbols/search`; hub `SearchSymbols`, `GetSymbol` | REST thử không Authorization trả 401; hub chưa kết nối |
| Lịch sử biểu đồ | Hub `GetBars`, `GetIntradayBars` | Mã client |
| Báo giá/sổ mua bán | Hub `SubscribeQuotes`, `UnsubscribeQuotes`; nhận cập nhật giá/order book | Mã client |
| Khớp lệnh | Hub `SubscribeTrades`, `UnsubscribeTrades` | Mã client |
| Hồ sơ và tài chính | REST `/symbols/{symbol}/profile`, `/fundamental`, `/financial-reports` | Mã client; chưa thử toàn bộ |
| Ngành | REST `icb/{id}/symbols`, statistics | Mã client |

REST origin quan sát: `https://restv2.fireant.vn`. Hub host được truyền vào lớp kết nối; không coi một URL suy đoán là endpoint được cấp quyền.

### Điều phối phía client

Code ứng dụng dùng SignalR `HubConnectionBuilder`, WebSocket transport, MessagePack, access-token factory và reconnect. Có các map giá, callback và subscription theo mã, không chỉ một vòng fetch toàn thị trường.

Các cơ chế đã thấy trong code:

- Nhiều component có thể dùng chung một mã và các callback nhận dữ liệu tương ứng.
- Gom yêu cầu subscribe quote trong cửa sổ khoảng 100 ms.
- Gom thay đổi trong map, flush callback theo `BATCH_INTERVAL=33` ms; không phải gọi API mỗi 33 ms.
- Có khoảng chờ 5 giây trước khi hủy subscribe nếu không còn nơi sử dụng, giúp giảm bật/tắt liên tục khi chuyển giao diện.
- Khi reconnect, code đăng ký lại các mã/luồng đang được theo dõi.
- `GetBars` tải lịch sử tách với các cập nhật giá và intraday.

**Bài học:** một stream manager dùng chung và một lớp gom cập nhật giúp tránh một socket cho mỗi thẻ giá. Chưa có bằng chứng về quota hoặc hiệu năng thực tế của gói miễn phí. [MetaKit](https://help.fireant.vn/fireant-metakit/intro/) là sản phẩm tích hợp khác, không dùng quyền hội viên của nó để suy quyền truy cập REST/stream cho SÓNG.

## Simplize: dữ liệu ban đầu, REST chuyên biệt và WebSocket theo mã

Nguồn: [trang cổ phiếu](https://simplize.vn/co-phieu) và bundle `/_next/static/chunks/pages/_app-dc261a3b217cc0d6.js` đã tải trong khảo sát cùng ngày. Request trực tiếp `/chart?ticker=VNINDEX` và `/co-phieu/FPT` ở đợt sâu hơn trả 403; không khẳng định đã quan sát hai màn hình này hoạt động trong phiên.

### Dữ liệu ban đầu và phân nhóm request

HTML trang cổ phiếu có `__NEXT_DATA__.props.pageProps` chứa `summary`, 30 hàng `dataFilter`, preset screener và danh mục ngành. Đây là bằng chứng dữ liệu được gửi kèm HTML để client khởi tạo; chưa đủ phân biệt chính xác server render mỗi request với cơ chế tạo/cache trang của backend.

Các nhóm endpoint trong code, origin `https://api2.simplize.vn`:

| Nhóm | Endpoint/path |
| --- | --- |
| Gợi ý tìm mã | `/api/search/company/suggestions` |
| Giá snapshot theo nhiều ticker | `/api/company/se/market/tickers?tickers=...` |
| Chart tổng quan | `/api/historical/prices/chart?ticker=...&period=...&type=...` |
| OHLCV | `/api/historical/prices/ohlcv` |
| Lịch sử khác | `/api/historical/prices/his-chart`, `/api/historical/quote/prices` |
| Công ty/định giá | `/api/company/summary/{ticker}`, `/api/company/analysis-metrics` |
| Ngành | `/api/company/se/sector-performance` |
| Watchlist/danh mục cá nhân | Namespace `/api/personalize/...` |

Không mặc định tất cả path chấp nhận GET hoặc cùng schema/query; bảng này ghi các bề mặt tìm thấy, chưa phải SDK tích hợp. Suggestions không query trả 200 với 15 gợi ý. API snapshot đã thử trả 403; các nhóm còn lại không được gọi hàng loạt.

### Stream manager trong code

Có URL `wss://stream2.simplize.vn/ws`, thông điệp subscribe/unsubscribe theo topic `STOCK_RETIME_LIST` và danh sách mã. Code quản lý subscriber cùng số nơi tham chiếu một ticker: có người dùng thêm thì tăng tham chiếu; khi không còn ai dùng mới đưa mã vào thông điệp hủy.

Queue gửi có nhịp 100 ms; ping được lên lịch 60 giây; khi socket đóng có code đợi khoảng 2 giây rồi kết nối lại, gửi lại tập mã đang cần khi mở. Đây là các khoảng thời gian trong bản code khảo sát, không phải SLA hay quota được công bố. Chưa mở socket hoặc đo nhận event thực tế.

**Bài học:** khi thị trường, sidebar và watchlist cùng hiển thị FPT, nên tái sử dụng một subscription thay vì đăng ký ba lần. Không lấy endpoint frontend hoặc gói người dùng làm quyền phân phối dữ liệu; xem [điều khoản Simplize](https://simplize.vn/terms).

## CafeF: nhiều thế hệ giao diện, snapshot và stream cùng tồn tại

Nguồn: [screener](https://cafef.vn/du-lieu/screener.aspx), [bảng giá](https://liveboard.cafef.vn), [liveboard.js](https://liveboard.cafef.vn/client/js/liveboard.js), [signalr-direct.js](https://liveboard.cafef.vn/client/js/signalr-direct.js), [highchart.js](https://liveboard.cafef.vn/client/js/highchart.js).

### Danh mục và dữ liệu theo nhóm

| Nhóm | Bề mặt tìm thấy | Trạng thái |
| --- | --- | --- |
| Danh mục tìm kiếm | `https://cafefnew.mediacdn.vn/Search/company.json` | 200; 3.133 hồ sơ gồm OTC/ETF, chưa phải số cổ phiếu hoạt động |
| Snapshot một nhóm mã | `/du-lieu/Ajax/PageNew/RealtimePricesHeader.ashx?symbols=FPT;SSI` | 200; hai mẫu có biến động volume, xem [báo cáo cadence](VN_SYMBOLS_AND_UPDATE_CADENCE.md) |
| Snapshot bảng theo sàn/rổ | `ajax/ajaxliveboard.ashx?floorcode=...` trên liveboard | Code `GetAPI(floorName)`; chưa gọi trong đợt này |
| Lịch sử giá | `/du-lieu/Ajax/PriceHistory/PriceHistory.ashx` | Code chart tham chiếu; chưa xác minh toàn bộ tham số |
| Định giá VNINDEX | `/du-lieu/Ajax/PageNew/FinanceData/GetDataChartPE.ashx` | Đã tích hợp thử nghiệm opt-in trước đợt này |
| Thống kê/khối ngoại | GraphQL trên `https://msh-pcdata.cafef.vn/graphql/` | Có code fetch query; chưa xác minh mọi operation |
| Stream bảng giá | SignalR hub `https://realtime.cafef.vn/hub/priceshub` | Có code khởi tạo từ HTML; chưa bắt event socket |

HTML tải cả jQuery/DataTables, thư viện chart, Apollo/GraphQL, Socket.IO và SignalR. **Tải một thư viện không chứng minh thư viện đó đang điều khiển feed.** Có đoạn GraphQL subscription cũ trong `liveboard.js` đang comment; không dùng nó để khẳng định bảng giá hiện chạy GraphQL WebSocket.

### Đường SignalR được HTML khởi tạo

HTML hiện có code tạo `SignalRDirect`, gọi `start()`, join các mã của bảng đang hiển thị, hook đổi tab để đăng ký mã tương ứng. Lớp direct nhận event `RealtimePrice`, gọi hub `JoinChannel` theo symbol và có logic rejoin khi reconnect. Chưa khẳng định có hủy hết kênh cũ khi đổi tab vì chưa quan sát toàn bộ vòng đời tại runtime.

Ngoài stream, HTML đặt đối soát snapshot khoảng **30 giây** cho những bảng sàn/rổ được hỗ trợ. Code kiểm tra snapshot có quá ít mã, hợp nhất bản ghi và có nhánh thử lại. Một số đoạn comment nhắc nguyên nhân backend; comment không phải bằng chứng xác nhận hệ thống Redis/server thật.

Đường render có map lưu packet mới nhất theo symbol và dùng `requestAnimationFrame` để cập nhật. Khi tab ẩn có nhánh interval nền; không suy mọi website đều dừng stream khi tab ẩn. Tên script có chữ `mock` trong danh sách tải cũng không đủ để kết luận bảng giá dùng dữ liệu giả.

**Bài học:** stream cho tốc độ, snapshot để khởi tạo và phục hồi/đối soát. SÓNG nên dùng timestamp/sequence để hòa giải hai luồng; không chép ngưỡng số mã cứng hoặc cơ chế ghi đè không kiểm tra thứ tự từ website khác.

## DNSE Entrade X: tách service nghiệp vụ và chart datafeed

Nguồn: [Entrade X](https://entradex.dnse.com.vn/), bundle CDN `dnse-trading/assets/index-Dvb275Dy.js`, public configuration `env/config.js`. HTML và các file đều trả 200. HTML có app entry module và vendor React/MUI/Redux/RxJS; không suy từ đó rằng backend cũng dùng Node/React.

### Các service base URL được frontend cấu hình

| Nhóm | Base URL quan sát |
| --- | --- |
| Metadata/search | `https://api.dnse.com.vn/market-api` |
| Snapshot/query giá | `https://api.dnse.com.vn/price-api` |
| Lịch sử chart | `https://api.dnse.com.vn/chart-api` |
| Lưu bố cục/chart | `https://api.dnse.com.vn/chart-storage-api` |
| Socket dữ liệu công khai | `wss://datafeed-krx.dnse.com.vn/wss` |
| Socket nghiệp vụ khác | `wss://realtime-krx.dnse.com.vn/wss` |

Các URL xuất hiện trong cấu hình client; chưa đo stream hoặc xác nhận nội dung/quyền của từng socket. Có namespace riêng cho tài sản, lệnh, phái sinh và xác thực; đợt này không gọi chúng. Base URL tách riêng không chứng minh mỗi URL là một microservice độc lập hay có database riêng.

### Phát hiện mới: danh mục và gợi ý không khóa

Bundle có `getTickers` với `_start`, `_end`, `floor`, `symbol`, `include_delisted_stock`, và hàm suggest gửi `{text}`. Đã xác minh:

```http
GET https://api.dnse.com.vn/market-api/tickers?_start=0&_end=5&include_delisted_stock=false
GET https://api.dnse.com.vn/market-api/tickers?_start=5&_end=10&include_delisted_stock=false
GET https://api.dnse.com.vn/market-api/tickers?symbol=FPT&_start=0&_end=5&include_delisted_stock=false
POST https://api.dnse.com.vn/market-api/tickers/_suggest_all
Content-Type: application/json

{"text":"FPT"}
```

Cả bốn request trả **200 không Authorization/API key**. Hai trang có `from/to/size/total`, tổng báo **2.142 mã**, mỗi trang trả 5 hàng khác nhau. Chưa tải hết 2.142 hàng nên không khẳng định đã kiểm chứng toàn bộ danh mục hoặc tổng cổ phiếu đang giao dịch. Filter FPT trả đúng một hàng `HOSE`, `type=STOCK`, `isListed=true`, `listedDate=2006-12-13`.

Suggest FPT còn có chứng quyền liên quan. Dữ liệu có `symbol`, `floor`, `type`, `groupType`, `isListed`, `name` và metadata khác. `groupType=STOCK` vẫn có thể chứa chứng quyền; cần kiểm `type`, không chỉ group. Có cả mã phái sinh `type=FU`; mã kỹ thuật và alias VN30F1M cần giữ riêng.

Đây là **API website thử nghiệm**, khác [OpenAPI instruments chính thức](https://developers.dnse.com.vn/docs/dnse/get-instruments/) vẫn yêu cầu khóa. Kết quả mới bổ sung cho khảo sát trước chỉ thử OpenAPI: không thể kết luận DNSE không có danh mục không khóa. Chưa có quota/SLA/phí/quyền sử dụng của hai endpoint website được xác nhận.

### Chart: REST history + subscription riêng

Code datafeed có `onReady`, `searchSymbols`, `resolveSymbol`, `getBars`, `subscribeBars`, `unsubscribeBars`. Lịch sử gọi `/v2/ohlcs/{kind}` và nhánh `/v2/ohlcs/global-index`, chuyển các mảng t/o/h/l/c/v sang bars cho chart. Các lựa chọn theo loại sản phẩm không nằm trong việc đổi màu/nút của UI.

`subscribeBars` chuyển sang realtime provider; phần nhận nến hiện tại tách khỏi HTTP tải lịch sử. Code còn tách marks giao dịch cá nhân, chỉ tải khi có token. Sự xuất hiện của chart library không đồng nghĩa chart lấy dữ liệu từ hosted widget TradingView.

Lớp socket có worker, pool stream theo topic, tập topic đang đăng ký và cơ chế dọn subscription; code có các thao tác connect/disconnect/reconnect. Đây là bằng chứng kiến trúc client theo topic. Chưa xác minh protocol wire hoặc thuật toán server; không gọi một WebSocket bất kỳ trong bundle là market stream vì có cả tính năng khác dùng socket.

DNSE có [hợp đồng Market Data WebSocket chính thức](https://developers.dnse.com.vn/docs/guide/market-data/connect/) và [Trading Data WebSocket](https://developers.dnse.com.vn/docs/guide/market-data/trading_connect/) cho ứng dụng được cấp quyền. Không coi public socket của website là cùng hợp đồng OpenAPI này.

## Nên áp dụng gì cho SÓNG?

### Tách theo nhu cầu dữ liệu và đặc tính sản phẩm

| Nhóm sản phẩm | Catalog cần có | Snapshot/history/stream cần phân biệt |
| --- | --- | --- |
| Cổ phiếu Việt Nam | Sàn, loại STOCK/ETF/chứng quyền, trạng thái, đơn vị giá | Khớp lệnh, dự khớp ATO/ATC, lô lẻ, OHLCV, quyền/điều chỉnh |
| Chỉ số | Tên/sàn, POINT | Không coi volume là số cổ phiếu; không giả chỉ số là tài sản nắm giữ |
| Crypto | Sàn, base/quote, trạng thái cặp | Spot/futures tách riêng; volume base khác quote; 24h khác phiên VN |
| Forex | Nhà cung cấp, base/quote, timezone | Bid/ask/mid và phiên; không mặc định có volume giao dịch toàn thị trường |
| Vàng | Loại vàng, thị trường, currency và đơn vị | XAUUSD/ounce khác vàng SJC/lượng; giá tham chiếu khác giá mua/bán trong nước |
| Dầu | Spot/futures/CFD, kỳ hạn, đơn vị thùng | EIA ngày khác giá CFD hoặc hợp đồng tương lai; không dựng OHLC từ một giá ngày |
| Cổ phiếu Mỹ | Sàn, session, currency, loại feed | Feed hợp nhất khác một venue; pre/post-market khác phiên chính |

Đây là mô hình cần thiết kế cho SÓNG, không phải khẳng định mọi website khảo sát cung cấp đủ từng nhóm trong bảng.

### Thứ tự triển khai đề xuất

1. **Catalog/search riêng:** adapter danh mục thử nghiệm opt-in; chuẩn hóa ID/sàn/loại/trạng thái; phân trang có giới hạn; giữ provenance. DNSE website là ứng viên mới có metadata trạng thái rõ hơn file CafeF, nhưng cần xác minh độ phủ và chính sách trước khi bật mặc định.
2. **Snapshot theo nhu cầu:** chỉ các mã của màn hình/watchlist đang cần; dùng chung cache và ngân sách. Giữ các API `/api/market/...` hiện có, không phá contract để đổi nguồn.
3. **History riêng:** tải khoảng ban đầu, tải thêm khi kéo về quá khứ; không tải lại toàn bộ lịch sử mỗi lần cập nhật giá.
4. **Stream manager nếu có quyền:** một kết nối được dùng chung, subscribe/unsubscribe theo bộ đếm sử dụng, reconnect có backoff, phát hiện khoảng trống và backfill. Browser nhận qua gateway của app theo quyền; không chuyển khóa provider ra client.
5. **Render tách network:** gom biến động giá theo nhịp UI, cập nhật dòng/series bị thay đổi; chỉ biểu đồ kỹ thuật mới tải các công cụ và dữ liệu sâu.
6. **Cơ bản/tin tức tách nhịp:** P/E/P/B, tài chính và sự kiện có asOf/cadence riêng; không fetch lại chúng cùng mỗi tick giá.
7. **Giao dịch thật là ranh giới riêng:** auth, OTP, lệnh, vị thế, audit và đối soát server; không biến danh mục nhập local thành tài khoản giao dịch được xác thực.

**Khoảng cách hiện tại:** SÓNG đã có lớp provider/server và endpoint history/valuation riêng, nhưng search vẫn catalog tĩnh, VN dùng REST chart thử nghiệm và poll 20 giây, cache in-process. Chưa có gateway stream được cấp quyền, catalog toàn thị trường động hoặc backend giao dịch thật. Đợt khảo sát này không thay đổi runtime.

## Tài liệu và bằng chứng

- [Bản đồ API máy đọc cho agents](../../agents/research/reference-websites-api-map.json): chỉ danh mục nghiên cứu, không import vào runtime.
- [Hướng triển khai dành cho agents](../../agents/architecture/REFERENCE_DATA_FLOW.md): các bước và tiêu chí kiểm chứng.
- [Cadence/quota và lần đo trong phiên](VN_SYMBOLS_AND_UPDATE_CADENCE.md).
- Proof local ignored: `artifacts/local/reference-websites-2026-11-27.json`, gồm URL, hash file, vị trí marker và kết quả HTTP. Các bundle nguyên bản chỉ đọc trong thư mục tạm, không đưa vào source app hoặc phân phối lại.

`static-client` không phải phép đo network, `HTTP200` không phải giấy phép API, và nhãn streaming trong code không phải kết quả đo độ trễ.
