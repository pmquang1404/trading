# Đề xuất web app theo dõi đầu tư và phân tích thị trường

> Cập nhật triển khai v0.2: ứng dụng đã chuyển sang Next.js tại apps/web, có API Binance công khai và chart dữ liệu thật. VN chưa có feed không cần khóa được xác minh; danh mục bắt đầu trống và do người dùng nhập. Xem [hướng dẫn hiện tại](../development/GETTING_STARTED.md) và [nguồn dữ liệu](../data/SOURCES.md). Các phần bên dưới là kế hoạch sản phẩm, không phải tuyên bố mọi tính năng đã hoàn thành.


Ngày tham khảo: **22/11/2026**. Trạng thái: tài liệu định hướng sản phẩm và kỹ thuật, chưa triển khai ứng dụng. Đã cập nhật theo website tham khảo và định hướng trải nghiệm cá nhân/tổ chức trước khi thương mại hóa.

## 1. Phương án đề xuất

Xây một web app để theo dõi danh mục, xem chart TradingView, phân tích giá và khối lượng, đồng thời đánh giá xu hướng theo từng khung thời gian.

**Stack đề xuất:** Next.js + TypeScript cho giao diện; Python + FastAPI cho API, dữ liệu và phân tích; PostgreSQL cho danh mục và lịch sử; TradingView Widget cho chart nhúng; Lightweight Charts cho chart dùng dữ liệu và tín hiệu của ứng dụng.

**Định hướng đã thống nhất:** ưu tiên nguồn dữ liệu miễn phí; làm sản phẩm cho cá nhân và nhóm trong tổ chức trải nghiệm trước; chỉ mở rộng thương mại sau khi kiểm chứng được tính hữu ích, chất lượng dữ liệu và chi phí vận hành.

**Thị trường tạm ưu tiên:** chứng khoán Việt Nam, dựa trên website tham khảo người dùng cung cấp. Đây là giả định làm việc, chưa phải yêu cầu đã xác nhận riêng về thị trường. Crypto và cổ phiếu Mỹ giữ trong danh sách mở rộng, không dùng việc có feed miễn phí để thay đổi trọng tâm sản phẩm.

**Hướng đi với dữ liệu miễn phí:** bắt đầu bằng danh mục, chart và phân tích khung ngày; chỉ bật dữ liệu trong phiên/realtime khi nguồn đã được kiểm chứng. Chọn tập mã nhỏ theo danh mục và watchlist của nhóm thử nghiệm. Nguồn miễn phí đáp ứng được phần nào thì triển khai phần đó; khi thiếu dữ liệu, dùng EOD/trễ có nhãn hoặc cho nhập file hợp lệ. Chưa đưa nguồn trả phí vào điều kiện bắt buộc của MVP.

| Nhu cầu | Cách đáp ứng đề xuất |
| --- | --- |
| Nhúng chart TradingView | Advanced Chart Widget tại trang chi tiết tài sản |
| Giá danh mục cập nhật trực tiếp | API/WebSocket riêng, phù hợp từng thị trường |
| Hiển thị giao dịch và dự đoán trên chart | Lightweight Charts với dữ liệu của ứng dụng |
| Dự đoán xu hướng | Ban đầu dùng quy tắc kỹ thuật; mô hình học máy sau khi có dữ liệu kiểm định |
| Phân tích khối lượng | Volume, giá trị giao dịch, RVOL, OBV, VWAP; nâng cấp order book sau |
| Quản lý danh mục đang có | Nhập số dư ban đầu, ghi giao dịch, nhập CSV, tính vốn và lãi/lỗ |
| Cá nhân và tổ chức trải nghiệm | Danh mục riêng, workspace tổ chức, phân quyền và phản hồi trong đợt pilot |
| Mở rộng thương mại sau | Đo sử dụng/quota trước; bổ sung quyền dữ liệu, gói dịch vụ và hạ tầng theo nhu cầu |

### Giả định để lập kế hoạch

- Tạm lấy chứng khoán Việt Nam làm thị trường chính; bảng dữ liệu quốc tế là tài liệu đối chiếu cho mở rộng.
- Bản đầu phục vụ cá nhân, sau đó mở pilot có lời mời cho nhóm trong tổ chức trước khi thương mại hóa. Theo dõi vị thế mua tài sản cơ sở; chưa xử lý margin, bán khống hoặc phái sinh.
- Danh mục được nhập thủ công hoặc từ CSV. Kết nối tài khoản chứng khoán/sàn là giai đoạn sau.
- “Định giá khối lượng” được hiểu theo hai nhu cầu: **phân tích khối lượng giao dịch** và **ước tính giá trị vị thế theo giá thị trường**. Nếu muốn định giá doanh nghiệp bằng P/E, P/B hoặc DCF, đó là một module riêng, cần dữ liệu cơ bản.
- “Real time” là khả năng cập nhật theo feed được cấp; giao diện phải nêu nguồn và thời điểm, thay vì mặc định mọi giá đều tức thời.

### 1.1. Website tham khảo và bộ nền giao diện

Tham khảo [Biểu đồ SH](https://bieudo.shchungkhoan.com/) và [Simplize](https://simplize.vn/). Đã quan sát trực tiếp hai trang qua Chrome trong phiên khảo sát giao diện tiếp theo: SH có nền tối, accent vàng, danh sách tài sản bên trái và chart TradingView nhúng lớn; Simplize có điều hướng sản phẩm, tìm kiếm, chart tổng quan và các bảng dữ liệu thị trường.

Lần khảo sát ban đầu không tải được SH bằng công cụ đọc web; giới hạn đó đã được giải quyết bằng trình duyệt. Chưa xác minh chức năng sau đăng nhập, quyền dữ liệu hoặc thuật toán của các website tham khảo. Quan sát giao diện không chứng minh được độ chính xác/độ mới của dữ liệu.

Bộ nền **SÓNG** hiện có prototype local, design tokens, bản đồ 7 màn hình, hợp đồng dữ liệu và skill/khuôn mẫu cho agents. Xem [README](../../../README.md), [khảo sát thiết kế](../design/REFERENCE_REVIEW.md), [kiến trúc giao diện](../../agents/architecture/UI_ARCHITECTURE.md) và [quy ước agents](../../../AGENTS.md). Tên và palette SÓNG là lựa chọn riêng để duyệt thiết kế. Prototype chỉ dùng dữ liệu mẫu và chart SVG tự tạo; chưa tích hợp feed, TradingView hoặc backend production.

### 1.2. Ba bước phát triển sản phẩm

| Bước | Đối tượng | Kết quả cần đạt | Phạm vi đầu tư |
| --- | --- | --- | --- |
| Cá nhân | Người dùng đầu tiên với danh mục thực hoặc dữ liệu mẫu | Dùng được chart, danh mục, volume và tín hiệu hằng ngày | Dữ liệu miễn phí, chạy local hoặc môi trường thử nghiệm nhỏ |
| Pilot tổ chức | Nhóm nhỏ có lời mời, chưa thu phí | Làm việc chung có phân quyền; kiểm chứng cách ly dữ liệu và thu thập phản hồi | Workspace, thành viên, audit cơ bản, đo quota/độ ổn định |
| Thương mại | Mở rộng ra khách hàng bên ngoài | Sản phẩm ổn định, quyền dữ liệu phù hợp và chi phí có thể kiểm soát | Gói dịch vụ, billing, hỗ trợ và nâng hạ tầng/feed theo nhu cầu |

Pilot miễn phí cho tổ chức vẫn phải dùng nguồn được phép cho đúng phạm vi nội bộ/nhóm; không mặc định quyền dành cho cá nhân cũng áp dụng cho tổ chức. Nếu chưa có quyền dùng chung, tổ chức có thể trải nghiệm bằng dữ liệu mẫu hoặc file được phép sử dụng, với nhãn rõ ràng.

## 2. Tích hợp TradingView: chọn đúng loại sản phẩm

| Tiêu chí | TradingView Widget | Lightweight Charts | Advanced Charts Library |
| --- | --- | --- | --- |
| Vai trò | Nhúng chart được TradingView vận hành | Thư viện dựng chart từ dữ liệu của app | Bộ chart nâng cao tích hợp sâu |
| Dữ liệu đi kèm | Dữ liệu của TradingView, tùy mã và sàn | App tự cung cấp | App tự cung cấp |
| Tùy biến tín hiệu, giá vốn | Theo cấu hình widget công bố; không lấy làm nền tảng cho overlay riêng | Có thể lập trình đường giá, marker và lớp hiển thị riêng | Có khả năng tích hợp sâu theo API và giấy phép |
| Chỉ báo | Các tùy chọn widget hỗ trợ | Tự tính và tự dựng phần hiển thị | Bộ tính năng phân tích nâng cao |
| Điều kiện | Giữ branding và attribution theo điều kiện áp dụng | Apache 2.0 và attribution theo tài liệu | Giấy phép riêng, cần đủ điều kiện cấp quyền |
| Đề xuất | Dùng trong MVP | Bổ sung khi cần tín hiệu/giá vốn trên chart | Đánh giá khi phát triển sản phẩm công khai đủ điều kiện |

Widget không cho truyền datafeed riêng và không cung cấp API lấy giá/chỉ báo cho backend. Dữ liệu cổ phiếu trên widget có thể bị trễ; mua gói TradingView cá nhân không tự nâng cấp dữ liệu widget. Vì vậy, giá tính danh mục phải đi qua nhà cung cấp dữ liệu riêng. Nguồn: [TradingView — Data FAQ](https://www.tradingview.com/widget-docs/faq/data/).

Widget không hỗ trợ đưa Pine Script hoặc strategy tùy chỉnh trực tiếp vào chart. Lightweight Charts yêu cầu ứng dụng tự cấp dữ liệu và thực hiện attribution; Advanced Charts không được cấp cho dự án cá nhân/hobby theo thông tin công bố tại thời điểm khảo sát. Nguồn: [Widget General FAQ](https://www.tradingview.com/widget-docs/faq/general/), [Lightweight Charts — Getting started](https://tradingview.github.io/lightweight-charts/docs), [So sánh thư viện TradingView](https://www.tradingview.com/free-charting-libraries/).

**Trải nghiệm nên có:** bấm một dòng trong danh mục để đổi tài sản được chọn và mở chart tương ứng. Với widget, ứng dụng điều khiển lựa chọn mã từ bên ngoài theo cách tích hợp được tài liệu hỗ trợ; không phụ thuộc việc đọc thao tác bên trong iframe. Nếu cần đánh dấu điểm mua/bán hoặc đường dự báo, chuyển sang tab “Chart phân tích” dùng Lightweight Charts.

Chart widget và bảng danh mục có thể khác giá do nguồn, thời điểm hoặc loại feed. Giao diện đặt nhãn nguồn cho từng phần. Chỉ đồng nhất hoàn toàn chart phân tích và phép tính danh mục khi cả hai dùng cùng feed, mã và quy tắc giá.

## 3. Nguồn dữ liệu miễn phí và giới hạn thực tế

Các giới hạn dưới đây là thông tin khảo sát ngày 22/11/2026; cần kiểm tra lại trước khi tích hợp. **Có thể gọi API miễn phí không đồng nghĩa được phép phân phối dữ liệu cho người dùng khác.**

### 3.1. Bảng lựa chọn

| Nguồn | Thị trường | Khả năng miễn phí đã xác minh | Giới hạn ảnh hưởng sản phẩm | Vai trò đề xuất |
| --- | --- | --- | --- | --- |
| Binance public market data | Crypto trên Binance | REST và WebSocket market-data-only không cần API key | Giới hạn kết nối/request; chỉ phản ánh thị trường của sàn; phụ thuộc khả năng truy cập tại nơi triển khai | Giá trực tiếp, OHLCV, trades; order book khi mở rộng |
| CoinGecko Demo | Crypto tổng hợp | 10.000 call/tháng, 100 call/phút; độ mới từ 60 giây theo bảng gói hiện tại | Demo không có WebSocket trong bảng gói; attribution bắt buộc; không mặc định có quyền dùng thương mại | Metadata và dữ liệu tổng quan cập nhật thưa |
| Alpaca Basic | Cổ phiếu/ETF Mỹ | Giá trực tiếp IEX; 30 mã WebSocket; 200 historical API call/phút | IEX là một sàn, không phải toàn bộ thị trường Mỹ; lịch sử có hạn chế 15 phút gần nhất tùy quyền feed | Prototype cổ phiếu Mỹ có nhãn nguồn IEX |
| Alpha Vantage Free | Dữ liệu tài chính, tùy endpoint | Mức tiêu chuẩn 25 request/ngày | Dữ liệu cổ phiếu Mỹ realtime và trễ 15 phút thuộc premium; kiểm tra endpoint được cấp | Tác vụ ít mã, tần suất thấp; không làm feed realtime chính |
| Twelve Data Basic | Các tài sản được gói hỗ trợ | 8 API credit/phút, 800/ngày; WebSocket ghi là trial | Credit tính theo endpoint/mã; kiểm tra quyền hiển thị và license trước khi dùng | Thử nghiệm nguồn bổ sung, không coi trial là feed dài hạn |
| Vnstock | Lớp kết nối cho thị trường Việt Nam | Có lựa chọn phần mềm cho cá nhân theo điều kiện hiện hành | Là công cụ kết nối, không phải nhà cung cấp quyền dữ liệu; nguồn cần tài khoản/quyền riêng | Adapter Python nếu nguồn và quyền sử dụng phù hợp |
| SSI FastConnect Data | Chứng khoán Việt Nam | Tài liệu xác nhận dịch vụ API dữ liệu thị trường | Chưa xác nhận được mức phí/quota hiện tại trong khảo sát; cần đăng ký và xác minh quyền | Ứng viên feed chính thức khi ưu tiên Việt Nam |
| TradingView Widget | Các mã được phép nhúng | Có widget miễn phí với branding | Không phải API dữ liệu của ứng dụng; cần thử từng mã | Hiển thị chart nhúng |

Nguồn cho từng hàng: [Binance Market Data Only](https://github.com/binance/binance-spot-api-docs/blob/master/faqs/market_data_only.md), [CoinGecko Pricing](https://www.coingecko.com/en/api/pricing), [Alpaca Market Data API](https://docs.alpaca.markets/us/v1.1/docs/about-market-data-api), [Alpha Vantage Support](https://www.alphavantage.co/support/), [Twelve Data Pricing](https://twelvedata.com/pricing), [Vnstock README](https://github.com/thinh-vu/vnstock/blob/main/README.md), [SSI FCData — tài liệu kỹ thuật](https://ftp2.ssi.com.vn/Customers/GDDT/Document/SSI_FastConnectData_Specs.pdf), [TradingView Widgets](https://www.tradingview.com/widget/).

Về sử dụng Twelve Data trong ứng dụng công khai, tài liệu của nhà cung cấp phân biệt gói cá nhân với gói business và thỏa thuận phân phối lại: [Commercial and personal usage](https://support.twelvedata.com/en/articles/5332349-commercial-and-personal-usage). Với mọi nguồn khác cũng cần chốt riêng quyền hiển thị, lưu lịch sử và phục vụ bên thứ ba trước khi mở rộng sản phẩm.

### 3.2. Cách chọn theo thị trường

**Nếu ưu tiên crypto:** lấy giá và nến từ Binance public feed; dùng CoinGecko cho metadata khi cần. Khởi đầu với một nhóm nhỏ cặp spot như BTC/USDT, ETH/USDT. Nhãn giá phải ghi cặp giao dịch và sàn; USDT không được coi mặc định bằng USD.

**Nếu ưu tiên Việt Nam:** hoàn thiện danh mục, CSV, chart và phân tích khung ngày trước. Chỉ bật realtime cho các mã mà adapter đã kiểm chứng được feed và quyền sử dụng. Có thể bắt đầu với file dữ liệu cuối ngày người dùng được phép sử dụng; không cam kết realtime toàn bộ HOSE/HNX/UPCoM từ nguồn miễn phí chưa xác nhận.

**Nếu ưu tiên cổ phiếu Mỹ:** dùng Alpaca IEX cho thử nghiệm khi tài khoản đủ điều kiện. Volume IEX phải ghi rõ phạm vi; không trình bày như tổng volume toàn thị trường. Cần nguồn hợp nhất phù hợp nếu muốn phân tích volume đại diện cho toàn thị trường. Nguồn giải thích: [Alpaca — IEX và SIP](https://docs.alpaca.markets/us/docs/market-data-faq).

Không chọn scraping TradingView, Yahoo Finance hoặc endpoint website không có cam kết truy cập làm nền tảng vận hành. Nếu bổ sung nguồn nghiên cứu, cần ghi rõ tính ổn định và điều kiện của nguồn đó.

### 3.3. Phân biệt trạng thái dữ liệu trên giao diện

| Trạng thái | Ý nghĩa |
| --- | --- |
| `LIVE` | Feed được cấp dữ liệu trực tiếp; vẫn hiển thị timestamp và tuổi dữ liệu |
| `DELAYED` | Feed có độ trễ công bố; ghi cụ thể nếu biết |
| `EOD` | Giá cuối phiên của ngày giao dịch đã nêu |
| `STALE` | Dữ liệu đã quá ngưỡng độ mới của nguồn/phiên |
| `CLOSED` | Thị trường đang đóng cửa theo lịch giao dịch |
| `UNAVAILABLE` | Chưa có giá phù hợp; không thay bằng số 0 |

Chất lượng feed và trạng thái phiên là hai thông tin độc lập: thị trường đóng cửa không đồng nghĩa nguồn lỗi. Polling mỗi giây cũng không làm dữ liệu trễ trở thành realtime.

## 4. Các tính năng của bản MVP

P0 là phần cần có để cá nhân dùng được; P1 là phần bổ sung sau khi luồng dữ liệu và danh mục ổn định. Các tính năng bắt buộc riêng cho pilot tổ chức được nêu ở mục 4.2 và phải hoàn thành trước khi mời tổ chức dùng chung.

| Nhóm | Tính năng cụ thể | Ưu tiên | Điều kiện dữ liệu |
| --- | --- | --- | --- |
| Tài khoản | Đăng nhập, đăng xuất, phiên truy cập, cách ly dữ liệu người dùng | P0 khi triển khai online | Không cần dữ liệu thị trường |
| Dashboard | Tổng tài sản, tiền mặt, vốn vị thế, lãi/lỗ, tỷ trọng | P0 | Sổ giao dịch và giá hợp lệ |
| Danh mục đang có | Nhập mã, số lượng, giá vốn bình quân, ngày bắt đầu theo dõi, tiền mặt | P0 | Người dùng cung cấp |
| Giao dịch | Thêm/sửa giao dịch mua, bán, nạp/rút tiền, phí; có xác nhận khi xóa | P0 | Người dùng cung cấp |
| CSV | Nhập giao dịch/số dư, xem trước, báo lỗi từng dòng, chống nhập trùng; xuất dữ liệu | P0 | Mẫu CSV thống nhất |
| Giá danh mục | Cập nhật giá theo feed, P&L theo giá mới, nhãn nguồn và timestamp | P0 | Adapter dữ liệu |
| Watchlist | Tạo danh sách theo dõi; thêm/xóa và chọn mã mở chart | P0 | Danh mục mã chuẩn hóa |
| Chart TradingView | Chart tài sản được chọn; chọn khung thời gian và giao diện sáng/tối | P0 | Mã được widget hỗ trợ |
| Phân tích xu hướng | EMA, RSI, MACD, ATR và điểm xu hướng có giải thích | P0 | Đủ nến lịch sử |
| Phân tích volume | Volume, giá trị giao dịch, RVOL và nhận diện đột biến | P0 | Volume đúng đơn vị/phạm vi |
| Chất lượng dữ liệu | Phát hiện mất feed, giá cũ, thiếu nến; hiển thị lỗi có thể xử lý | P0 | Timestamp và trạng thái adapter |
| Nhiều danh mục | Tách danh mục dài hạn, ngắn hạn; tổng hợp toàn bộ | P1 | Sổ giao dịch |
| Chart phân tích riêng | Đường giá vốn, marker giao dịch, chỉ báo tự tính | P1 | Lightweight Charts + feed của app |
| Cảnh báo | Vượt giá, giảm dưới giá, RVOL cao, thay đổi xu hướng | P1 | Worker chạy khi người dùng đóng trang |
| Nhật ký đầu tư | Lý do giao dịch, ảnh, ghi chú và đánh giá sau giao dịch | P1 | Nội dung người dùng |
| Hiệu suất | Đường NAV, drawdown và lợi nhuận có điều chỉnh dòng tiền | P1 | Lịch sử danh mục đủ chính xác |

Nếu chỉ có số dư ban đầu, hiệu suất và lãi/lỗ đã chốt trước ngày bắt đầu là **chưa có dữ liệu**. Không suy diễn lịch sử từ số lượng và giá vốn hiện tại.

### 4.1. Quản lý vốn và lãi/lỗ

Chọn phương pháp giá vốn bình quân cho MVP và áp dụng nhất quán:

```text
Giá trị vị thế = Số lượng đang giữ × Giá thị trường
Lãi/lỗ chưa thực hiện = Giá trị vị thế − Giá vốn còn lại
Lãi/lỗ đã thực hiện = Tiền bán ròng sau phí − Giá vốn phân bổ cho lượng đã bán
NAV = Tiền mặt + Tổng giá trị các vị thế đã quy đổi cùng đồng tiền
Tỷ trọng vị thế = Giá trị vị thế / NAV
```

- Phí mua được cộng vào giá vốn; phí bán trừ vào tiền thu. Nếu phí trả bằng tài sản khác, ghi thêm bút toán tài sản/phí tương ứng.
- Nạp/rút tiền là dòng tiền bên ngoài; không tính là lãi/lỗ đầu tư.
- Lãi/lỗ trong ngày phải điều chỉnh giao dịch và dòng tiền; không lấy phần trăm thay đổi giá nhân số dư hiện tại khi trong ngày có mua/bán.
- Dùng số thập phân chính xác cho tiền và số lượng; không dùng số thực nhị phân làm sổ cái.
- Nếu thiếu giá hoặc tỷ giá của một vị thế, hiển thị NAV chưa đầy đủ cùng danh sách thiếu, không hiển thị tổng như thể đã đủ.
- Hiển thị VND/USD/USDT chỉ khi có đường quy đổi, nguồn và timestamp rõ ràng. Giá trị giao dịch quá khứ cần tỷ giá tại thời điểm giao dịch nếu tính P&L theo đồng tiền báo cáo.
- Với cổ phiếu cần xử lý tách/gộp, cổ tức, quyền mua khi bổ sung nguồn corporate actions; phân biệt giá điều chỉnh để phân tích với giá thực để định giá vị thế.

### 4.2. Pilot cho tổ chức trước khi thương mại hóa

Workspace là không gian làm việc của một nhóm/tổ chức. Cá nhân có vùng dữ liệu riêng; việc tham gia workspace không tự chia sẻ danh mục cá nhân với nhóm.

| Tính năng | Phạm vi thử nghiệm | Mức cần có |
| --- | --- | --- |
| Tạo workspace | Quản trị viên hệ thống tạo workspace và cấp quyền ban đầu cho đợt pilot | Trước khi mời tổ chức |
| Thành viên | Mời qua liên kết/token có hạn; tham gia, rời nhóm, thu hồi quyền | Trước khi mời tổ chức |
| Vai trò | Owner quản trị; Editor sửa dữ liệu dùng chung; Viewer chỉ xem | Trước khi mời tổ chức |
| Danh mục của nhóm | Danh mục thuộc workspace; xem/sửa theo vai trò; tách khỏi danh mục cá nhân | Trước khi mời tổ chức |
| Watchlist và ghi chú chung | Cùng theo dõi mã và thảo luận trên dữ liệu chung | Trong pilot |
| Nhật ký thay đổi | Ghi người sửa, thời điểm và thay đổi giao dịch/thành viên/quyền | Trước khi dùng dữ liệu thật của nhóm |
| Phản hồi sản phẩm | Gửi lỗi/ý kiến; quản trị viên tổng hợp theo tính năng | Từ đầu pilot |
| Quota nội bộ | Giới hạn số mã, lịch sử và job theo ngân sách; có chỉ báo khi gần hết quota | Từ đầu pilot |
| Xuất dữ liệu | Xuất danh mục, giao dịch; kiểm tra khôi phục trước khi kết thúc pilot | Trong pilot |

Các API và kênh WebSocket đều phải kiểm tra quyền workspace; không chỉ ẩn nút trên giao diện. Thu hồi thành viên phải chấm dứt quyền truy cập và subscription dữ liệu riêng của nhóm. Cache dữ liệu thị trường có thể dùng chung theo quyền nguồn, nhưng cache danh mục và kết quả riêng phải gắn đúng user/workspace.

Chưa cần billing, nhiều tầng gói dịch vụ hoặc cổng đăng ký công khai ở pilot. Lưu phản hồi và số liệu sử dụng tối thiểu để ra quyết định sản phẩm; không đưa số dư/giao dịch chi tiết vào log đo sử dụng.

## 5. Phân tích và “định giá khối lượng”

### 5.1. Những chỉ số nên có

| Chỉ số/tính năng | Trả lời câu hỏi gì? | Lưu ý triển khai |
| --- | --- | --- |
| Volume theo nến | Mức độ tham gia giao dịch tăng hay giảm? | Ghi rõ coin/cổ phiếu/hợp đồng và nguồn |
| Giá trị giao dịch | Khối lượng tương ứng bao nhiêu tiền? | Ưu tiên quote turnover từ nguồn; `close × volume` chỉ là xấp xỉ |
| RVOL | Volume hiện tại lớn hơn mức bình thường bao nhiêu lần? | So cùng khung và cùng mức hoàn thành phiên |
| OBV | Diễn biến volume đi kèm chiều đóng cửa ra sao? | Là chỉ số suy ra từ giá/volume, không phải số tiền thực vào/ra |
| VWAP | Giá trung bình có trọng số volume trong phiên ở đâu? | OHLCV chỉ cho xấp xỉ; giao dịch chi tiết cho tính sát hơn |
| Giá tăng + volume tăng | Biến động giá có đi kèm mức tham gia cao hơn? | Đưa ra quan sát, không kết luận chắc chắn về lực mua tương lai |
| Volume spike | Có nến/phiên bất thường so với nền gần đây? | Loại lỗi feed và hiệu ứng phiên trước khi phát cảnh báo |
| Volume Profile | Giao dịch tập trung ở vùng giá nào? | Giai đoạn sau; OHLCV thô chỉ đủ ước lượng, phải ghi nhãn |
| Order book và spread | Có thể mua/bán khối lượng dự kiến gần giá hiện tại không? | Giai đoạn sau; cần snapshot + cập nhật liên tục |

Định nghĩa RVOL cơ bản: `Volume nến đã đóng / Trung bình volume N nến đã đóng trước đó`. Có thể chọn N=20 làm cấu hình thử nghiệm. Với volume trong phiên cổ phiếu, cần so cùng thời điểm qua các phiên trước; không so nửa phiên với trung bình nguyên ngày.

### 5.2. Ước tính giá trị và thanh khoản cho vị thế

- Hiển thị giá trị đánh dấu theo last price hoặc giá tham chiếu được chọn, kèm loại giá.
- Khi có bid/ask và depth: mô phỏng giá bán trung bình bằng cách khớp lượng dự kiến qua các mức bid; hiển thị spread, phí và trượt giá ước tính.
- Khi chỉ có last price: ghi “giá trị theo giá gần nhất”; chưa thể kết luận bán toàn bộ vị thế sẽ thu được số tiền đó.
- Nếu order book không đủ độ sâu hoặc đã cũ, trả kết quả không đầy đủ thay vì ngoại suy mức giá.

Phần này giải quyết giá trị/thanh khoản vị thế. Module định giá doanh nghiệp có thể bổ sung ở giai đoạn mở rộng bằng báo cáo tài chính và giả định định giá riêng.

## 6. Dự đoán xu hướng: chia thành hai mức

### 6.1. Mức 1 — tín hiệu kỹ thuật có quy tắc

MVP dùng những quy tắc minh bạch, chẳng hạn vị trí giá so với EMA20/EMA50, độ dốc EMA, MACD, RSI và xác nhận volume. Mỗi tín hiệu có điều kiện, tham số và phiên bản.

Kết quả hiển thị:

- Trạng thái: tăng, giảm, đi ngang hoặc chưa đủ dữ liệu.
- Khung phân tích: ví dụ 1 giờ hoặc 1 ngày; khung mục tiêu được ghi riêng.
- Điểm kỹ thuật và các yếu tố đóng góp; ngưỡng do cấu hình thử nghiệm quyết định.
- Thời điểm nến cuối đã đóng; ghi riêng tín hiệu tạm tính trên nến đang chạy nếu có.
- Hỗ trợ/kháng cự ước tính và độ biến động tham khảo từ ATR.

**Điểm kỹ thuật 70/100 không có nghĩa xác suất tăng 70%.** Trước khi có mô hình được đánh giá và hiệu chỉnh, chỉ gọi đây là tín hiệu/đánh giá xu hướng.

### 6.2. Mức 2 — dự báo xác suất bằng học máy

Chỉ triển khai sau khi có dữ liệu lịch sử đủ dài và kiểm soát được chất lượng:

1. Định nghĩa mục tiêu rõ: ví dụ tăng/giảm/đi ngang sau 5 nến; ngưỡng lợi suất có thể gắn với biến động và chi phí giao dịch.
2. Tạo feature từ dữ liệu có sẵn tại thời điểm dự báo: lợi suất, volatility, chỉ báo và volume chuẩn hóa.
3. So sánh baseline đơn giản với Logistic Regression; chỉ thử mô hình cây/boosting khi có lợi ích đo được.
4. Chia train/validation/test theo thời gian; walk-forward, có khoảng cách phù hợp khi nhãn chồng lấn. Fit scaler và chọn feature chỉ trên train.
5. Đo precision/recall từng lớp, confusion matrix, Brier score hoặc log loss, độ hiệu chỉnh xác suất; không chỉ báo accuracy chung.
6. Nếu biến dự báo thành chiến lược, backtest phải tính phí, spread, trượt giá và điểm khớp có thể thực hiện sau thời điểm tín hiệu.
7. Lưu phiên bản dữ liệu, feature, mô hình và thời điểm dự báo để tái lập, theo dõi suy giảm hiệu quả.

Chia dữ liệu chuỗi thời gian giúp tránh huấn luyện từ tương lai để kiểm tra quá khứ; có thể sử dụng [scikit-learn TimeSeriesSplit](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.TimeSeriesSplit.html). Các bước kiểm định còn lại ở trên là yêu cầu thiết kế đề xuất cho sản phẩm.

Ví dụ định dạng kết quả khi **đã có mô hình đạt kiểm định**: “Khung 1D, mục tiêu 5 phiên, xác suất các lớp, dữ liệu đến thời điểm X, model phiên bản Y, chỉ số kiểm định ngoài mẫu”. Khi chưa đạt kiểm định thì giữ nhãn thử nghiệm hoặc chỉ hiển thị tín hiệu quy tắc.

LLM có thể được bổ sung để diễn giải kết quả có sẵn; không cần trong MVP. Số liệu phải lấy từ engine, kèm nguồn; mô hình ngôn ngữ không tự tạo giá hoặc xác suất dự báo.

## 7. Các màn hình chính

| Màn hình | Nội dung và thao tác |
| --- | --- |
| Tổng quan | NAV, lãi/lỗ, tiền mặt, tỷ trọng; cảnh báo vị thế chưa có giá |
| Danh mục | Bảng tài sản, số lượng, giá vốn, giá mới, nguồn, độ mới, P&L; chọn mã để mở chart |
| Chi tiết tài sản | Chart TradingView, thông tin giá, volume, tín hiệu; tab chart phân tích riêng ở P1 |
| Giao dịch | Lịch sử, bộ lọc, nhập số dư đầu kỳ, thêm giao dịch và nhập CSV có xem trước |
| Watchlist | Nhóm theo dõi, giá và tín hiệu; phân biệt trạng thái feed |
| Phân tích | Chi tiết xu hướng, volume và lý do của tín hiệu; kết quả kiểm định khi có |
| Cảnh báo | Điều kiện, trạng thái, lần kích hoạt và cơ chế chống gửi lặp |
| Cài đặt | Đồng tiền báo cáo, múi giờ, nguồn dữ liệu, xuất dữ liệu và quản lý tài khoản |
| Workspace tổ chức | Đổi không gian cá nhân/nhóm, thành viên, vai trò, danh mục và watchlist chung |
| Phản hồi pilot | Báo lỗi, đề xuất tính năng và theo dõi trạng thái xử lý |

Trên điện thoại ưu tiên danh mục và chart của một mã được chọn. Trên desktop có thể đặt danh mục cạnh chart; tải widget khi cần để tránh nhiều chart nặng cùng lúc.

### Bố cục đề xuất để tham khảo và kiểm chứng với người dùng

| Vùng giao diện | Nội dung đề xuất |
| --- | --- |
| Thanh trên | Tìm mã, khung thời gian, trạng thái dữ liệu, chọn workspace |
| Vùng chính | Chart lớn của tài sản được chọn; tab chart thị trường/chart phân tích |
| Cột bên | Watchlist hoặc danh mục rút gọn; bấm mã để đổi chart |
| Vùng dưới chart | Volume/RVOL và phần giải thích tín hiệu |
| Trang danh mục riêng | Số lượng, giá vốn, giá hiện tại, giá trị và P&L; thao tác giao dịch/CSV |

Đây là bố cục do dự án đề xuất, chưa phải bố cục đã xác nhận của trang SH. Ưu tiên một chart chính, chuyển mã nhanh và ít thao tác giữa xem biểu đồ với kiểm tra danh mục.

## 8. Công nghệ sử dụng

Đây là lựa chọn thiết kế đề xuất; chốt phiên bản ổn định, tương thích và license khi bắt đầu triển khai.

| Lớp | Công nghệ | Lý do chọn và phạm vi |
| --- | --- | --- |
| Frontend | Next.js + React + TypeScript | Giao diện theo trang, thành phần tái sử dụng; chart chạy phía trình duyệt |
| UI | Tailwind CSS + shadcn/ui | Dựng bảng, form, dialog, giao diện sáng/tối |
| Dữ liệu frontend | TanStack Query; state cục bộ hoặc Zustand khi cần | Quản lý fetch/cache và tài sản được chọn; tránh đưa mọi tick vào state toàn app |
| Chart nhúng | TradingView Advanced Chart Widget | Trang chart thị trường với dữ liệu được widget cấp |
| Chart tự quản | Lightweight Charts | Giá vốn, giao dịch, chỉ báo và dữ liệu cùng feed với app |
| Backend | Python + FastAPI | API danh mục, adapter feed, tính toán và WebSocket đến trình duyệt |
| ORM/migration | SQLAlchemy + Alembic | Lược đồ và migration có kiểm soát |
| Database | PostgreSQL | Sổ giao dịch, user, giá lịch sử và snapshot danh mục |
| Phân tích | pandas/NumPy; scikit-learn ở giai đoạn ML | Tính chỉ báo và đánh giá mô hình; công thức có thể kiểm tra |
| Job nền | Worker Python + scheduler; thêm hàng đợi bền vững khi có nhiều job | Thu thập nến, kiểm tra cảnh báo, snapshot; tránh chạy trùng scheduler |
| Cache/pub-sub | Bộ nhớ ở một instance; Valkey hoặc dịch vụ tương thích khi mở rộng | Cache giá dùng chung và phát sự kiện giữa các instance |
| Xác thực/phân quyền | Nhà cung cấp OIDC hoặc thư viện xác thực được duy trì; vai trò workspace trong backend | Kiểm tra token, quyền sở hữu cá nhân và quyền thành viên tổ chức ở mọi API |
| Đóng gói | Container OCI; Compose tương thích để chạy local | Tách web, API, worker và database; chọn runtime theo điều kiện sử dụng |
| Kiểm thử | pytest, Playwright; unit test frontend khi cần | Trọng tâm là sổ giao dịch, mapping mã, mất feed và luồng danh mục |
| Vận hành | Log có cấu trúc, metric, cảnh báo lỗi và backup | Theo dõi quota, tuổi dữ liệu, job trễ và thời gian phản hồi |

Tài liệu nền tảng đã tham khảo: [Next.js Docs](https://nextjs.org/docs), [FastAPI WebSockets](https://fastapi.tiangolo.com/advanced/websockets/), [Lightweight Charts](https://tradingview.github.io/lightweight-charts/docs).

MVP nên là một codebase có module rõ ràng và một database. API và worker có thể chạy thành hai process cùng codebase; chưa cần Kubernetes, Kafka hoặc nhiều microservice.

## 9. Kiến trúc và luồng realtime

```mermaid
flowchart LR
    P[API / WebSocket nhà cung cấp] --> A[Adapter và chuẩn hóa]
    A --> Q[Cache giá và phân phối sự kiện]
    A --> D[(PostgreSQL)]
    D --> W[Worker phân tích và snapshot]
    W --> D
    Q --> B[FastAPI REST / WebSocket]
    D --> B
    B --> F[Next.js: danh mục và chart phân tích]
    T[TradingView hosted data] --> V[TradingView Widget trong trình duyệt]
```

1. API lấy lịch sử nến ban đầu, ghi metadata nguồn và trả cho trang phân tích.
2. Worker duy trì kết nối đến feed, chuẩn hóa tick/nến và cập nhật cache giá mới nhất.
3. Server chỉ gửi những mã client đang theo dõi, gom cập nhật theo nhịp phù hợp, ví dụ 250–1.000 ms. Đây là mục tiêu trải nghiệm, không phải SLA của nguồn miễn phí.
4. Khi giá mới đến, app cập nhật giá trị danh mục; phân tích nến chạy chủ yếu lúc nến đóng để giảm chi phí và tín hiệu thay đổi liên tục.
5. Ghi nến và snapshot theo lịch. Chỉ lưu tick chi tiết khi tính năng cần và quyền dữ liệu cho phép.
6. Widget TradingView có luồng riêng; không dùng nó để cập nhật database hoặc P&L.

### Xử lý lỗi cần thiết

- Reconnect với backoff và jitter; heartbeat theo yêu cầu nhà cung cấp; tự đăng ký lại mã.
- Đối soát nến thiếu bằng REST sau khi mất kết nối; loại trùng, xử lý sự kiện đến muộn.
- Binance công bố kết nối stream có vòng đời 24 giờ, vì vậy cần chủ động xử lý nối lại. Nguồn: [Binance WebSocket Streams](https://github.com/binance/binance-spot-api-docs/blob/master/web-socket-streams.md).
- Giới hạn request dùng chung theo API key/IP theo quy tắc nguồn; có xử lý HTTP 429 và quota tháng.
- Không tự đổi sàn hoặc loại feed để lấp chỗ trống. Nếu có fallback, hiển thị nguồn mới và không trộn chuỗi giá/volume mà thiếu nhận diện.
- Worker cảnh báo chạy ở backend; đóng tab trình duyệt không làm dừng lịch theo dõi.
- Giao dịch được ghi nguyên tử và chống gửi trùng; thay đổi lịch sử phải tính lại vị thế/snapshot liên quan.

## 10. Mô hình dữ liệu dự kiến

| Nhóm bảng | Trường/chức năng quan trọng |
| --- | --- |
| `users`, `workspaces`, `workspace_members`, `workspace_invites` | User, tổ chức/nhóm, vai trò, lời mời có hạn và trạng thái thành viên |
| `portfolios` | Chủ sở hữu cá nhân hoặc workspace, tên danh mục, đồng tiền báo cáo; ràng buộc đúng một loại chủ sở hữu |
| `instruments`, `provider_symbols` | Asset class, sàn, base/quote, mã provider, mã TradingView, precision |
| `transactions`, `opening_balances` | Mua/bán, phí, nạp/rút, số dư đầu kỳ, thời điểm hiệu lực, khóa chống trùng |
| `positions` | Kết quả tính từ sổ giao dịch; có thể dựng lại, không là nguồn duy nhất |
| `quotes_latest`, `candles` | Nguồn/feed, event time, received time, OHLCV, đơn vị volume, nến đã đóng |
| `fx_rates` | Cặp tiền, nguồn, thời điểm và tỷ giá dùng để quy đổi |
| `portfolio_snapshots` | NAV, dòng tiền, thời điểm, độ đầy đủ của giá |
| `signals`, `model_runs` | Kết quả, khung dự báo, phiên bản quy tắc/model và dữ liệu đầu vào |
| `watchlists`, `alerts`, `alert_events` | Mã theo dõi, điều kiện, cooldown và lịch sử kích hoạt |
| `audit_events`, `feedback`, `usage_counters` | Thay đổi dữ liệu/quyền, phản hồi pilot và mức sử dụng quota; không log khóa truy cập |

Lưu thời gian chuẩn UTC, hiển thị theo múi giờ người dùng; mặc định Asia/Ho_Chi_Minh. Lịch phiên dựa theo sàn, có ngày nghỉ và daylight saving nếu thị trường áp dụng.

Khóa nến bao gồm ít nhất instrument, nguồn/feed, timeframe và thời điểm mở nến. Không dùng ticker đơn lẻ làm định danh duy nhất: cùng một tài sản có thể có nhiều cặp tiền và nhiều sàn.

Các tài nguyên dùng chung mang thông tin workspace; quyền truy cập được kiểm tra tập trung trong backend. Tạo cấu trúc chủ sở hữu từ đầu để thêm pilot tổ chức không phải đổi toàn bộ sổ giao dịch, nhưng chỉ bật chức năng chia sẻ sau khi kiểm tra cách ly dữ liệu.

## 11. Giữ chi phí thấp với quota miễn phí

- Mục tiêu ban đầu là chưa phát sinh phí dữ liệu định kỳ. Khi free tier không đủ, giảm tập mã, giảm nhịp hoặc dùng EOD trước; ghi nhận nhu cầu nâng cấp để quyết định ở giai đoạn sau.
- Một lượt thu thập giá phục vụ nhiều người dùng nếu điều kiện nguồn cho phép; không gọi upstream riêng cho từng người đang xem cùng mã.
- Ưu tiên WebSocket cho giá trực tiếp; REST để tải lịch sử và phục hồi khoảng trống.
- Metadata cache lâu hơn giá; dữ liệu EOD cập nhật sau phiên; chỉ báo tính khi có nến mới.
- Chỉ theo dõi nhóm mã cần thiết; đặt giới hạn watchlist, lịch sử và số chart theo năng lực thực tế.
- Budget quota gồm realtime, backfill, retry và dữ liệu bổ sung; dành phần dự phòng.

Ví dụ tính quota do kế hoạch tự ước tính, giả sử 30 ngày và mỗi lần chỉ cần một call batch:

```text
Một call mỗi phút suốt tháng = 60 × 24 × 30 = 43.200 call
Một call mỗi 5 phút suốt tháng = 12 × 24 × 30 = 8.640 call
```

Với mức 10.000 call/tháng nêu trong bảng CoinGecko ở mục 3, polling mỗi phút đã vượt hạn mức dù chưa chạm rate limit theo phút. Chu kỳ 5 phút chỉ khả thi cho một call mỗi chu kỳ và còn ít ngân sách cho tác vụ khác; nếu có phân trang hoặc nhiều endpoint phải tính lại. Vì vậy, dùng Demo cho tổng quan tần suất thấp thay vì làm feed giá từng giây.

### Chi phí nào có thể bằng 0?

| Hạng mục | Hướng dùng tiết kiệm | Khi nào phát sinh chi phí? |
| --- | --- | --- |
| Phần mềm | Ưu tiên thư viện có giấy phép phù hợp | Dịch vụ quản lý, hỗ trợ hoặc tính năng license riêng |
| Dữ liệu | API công khai/free tier trong đúng quyền được cấp | Hết quota, feed hợp nhất, lịch sử sâu hoặc quyền phân phối |
| Chạy thử | Chạy trên máy cá nhân và PostgreSQL local | Máy chủ luôn bật, điện/mạng, tên miền và backup ngoài máy |
| Hosting thử nghiệm | Có thể khảo sát free tier tại thời điểm triển khai | Giới hạn ngủ, RAM, egress hoặc không hỗ trợ kết nối dài |
| ML | Train mô hình nhỏ trên CPU local | Dữ liệu lớn, nhiều model hoặc train thường xuyên |
| Thông báo | Cảnh báo trong app | Kênh gửi và lưu lượng sử dụng dịch vụ ngoài |

Không cần mua GPU hoặc dùng API LLM để hoàn thành MVP. Nếu yêu cầu cảnh báo và stream hoạt động 24/7, cần một môi trường có process chạy liên tục; máy local chỉ hoạt động khi máy và ứng dụng còn bật.

Đợt pilot nên mở theo lời mời và giới hạn quy mô theo số liệu thực tế. Số lượng tài khoản không quyết định trực tiếp chi phí dữ liệu: số mã khác nhau, lịch sử backfill, nhịp cập nhật và quyền dùng chung feed mới là các yếu tố cần đo.

## 12. Các tính năng có thể mở rộng

| Tính năng | Lợi ích | Dữ liệu/hạ tầng bổ sung | Điểm quyết định triển khai |
| --- | --- | --- | --- |
| Nhiều thị trường | Một nơi theo dõi crypto và cổ phiếu | Adapter, lịch giao dịch, tiền tệ, quyền từng nguồn | Feed đầu tiên đã ổn định |
| Kết nối tài khoản chỉ đọc | Tự đồng bộ số dư và lịch sử | API sàn/broker, lưu khóa an toàn, đối soát | API hỗ trợ và người dùng kết nối rõ ràng |
| Screener | Lọc mã theo giá, volume và tín hiệu | Dữ liệu diện rộng, quota và worker batch | Quota đủ phủ tập mã |
| Cảnh báo đa kênh | Theo dõi khi không mở app | Worker bền vững, hàng đợi, retry, tích hợp kênh | Nhu cầu theo dõi liên tục |
| Volume Profile/order flow | Hiểu phân bố giao dịch theo giá | Trade-level/depth và lưu trữ lớn hơn | Dữ liệu đủ chi tiết và có quyền lưu |
| Định giá cổ phiếu | P/E, P/B, kịch bản DCF | Báo cáo tài chính, corporate actions, dữ liệu theo thời điểm | Nguồn cơ bản đáng tin cậy |
| Backtest và paper trading | Kiểm tra giả thuyết chiến lược | Dữ liệu lịch sử sạch, mô phỏng phí và khớp lệnh | Trước khi dùng dự báo cho quyết định giao dịch |
| ML nhiều khung thời gian | Dự báo có kiểm định theo từng mục tiêu | Pipeline feature/model, theo dõi drift | Có cải thiện ngoài mẫu so với baseline |
| Phân tích rủi ro | Tương quan, drawdown, tập trung tài sản | Lịch sử giá và NAV đồng bộ | Danh mục/lịch sử đủ dài |
| Tái cân bằng | Gợi ý lượng giao dịch theo tỷ trọng mục tiêu | Quy tắc, phí, lot size, giá thanh khoản | Sau khi sổ giao dịch và tiền mặt chính xác |
| AI giải thích | Tóm tắt số liệu theo câu hỏi | Kết quả engine có nguồn, kiểm soát truy cập | Người dùng cần diễn giải, có ngân sách riêng |
| PWA/mobile | Theo dõi thuận tiện trên điện thoại | UX mobile, cơ chế thông báo tương thích | Nhu cầu mobile đã được xác nhận |
| SaaS thương mại | Đóng gói dịch vụ cho khách hàng bên ngoài sau pilot cá nhân/tổ chức | Billing, hỗ trợ, quyền dữ liệu công khai; kế thừa workspace đã có | Pilot chứng minh nhu cầu, chốt chi phí và license trước khi bán |
| Giao dịch thật | Gửi lệnh từ ứng dụng | Module thực thi riêng, bảo mật, đối soát, kiểm soát rủi ro | Dự án riêng sau giai đoạn chỉ đọc; không thuộc MVP |

### Mở rộng kỹ thuật theo nhu cầu đo được

| Dấu hiệu | Hướng nâng cấp |
| --- | --- |
| Chạm rate limit hoặc quota | Gom request, cache, giảm nhịp, giới hạn tập mã; sau đó đánh giá gói dữ liệu |
| Nhiều client theo dõi cùng mã | Một collector dùng chung và fan-out theo subscription |
| Nhiều API instance | Cache/pub-sub dùng chung; phân phối WebSocket giữa các instance |
| Job phân tích làm chậm API | Tách worker, hàng đợi bền vững, khóa chống chạy trùng |
| Lịch sử nến tăng lớn | Index, phân vùng theo thời gian, retention; đánh giá kho time-series khi có số đo |
| Nhu cầu lưu tick/order book | Pipeline riêng, object storage phù hợp, quy tắc lưu giữ và quyền dữ liệu |
| Backtest/ML cần nhiều CPU | Worker compute riêng, giới hạn tài nguyên và lịch chạy |
| Nhiều người dùng/tổ chức | Giới hạn theo tài khoản, phân quyền theo tổ chức, audit và backup/restore |

Không đặt mốc “hỗ trợ X nghìn người dùng miễn phí” khi chưa có load test và ngân sách dữ liệu. Nút thắt có thể nằm ở quyền/quota upstream trước khi nằm ở web server.

## 13. Lộ trình triển khai và tiêu chí hoàn thành

### Giai đoạn 0 — kiểm chứng dữ liệu

- Tạm chọn chứng khoán Việt Nam và tập mã nhỏ theo danh mục/watchlist; kiểm tra lịch sử, realtime, đơn vị giá/volume và quyền sử dụng cho cá nhân lẫn pilot tổ chức.
- Đã có khảo sát giao diện SH/Simplize; đối chiếu theme và bản đồ màn hình trong bộ tài liệu thiết kế trước khi triển khai production.
- Thử nhúng TradingView với mã mục tiêu, bao gồm cách xử lý mã không hỗ trợ.
- Đo quota, độ trễ, khả năng nối lại và phạm vi lịch sử; ghi lại quyết định provider.
- Hoàn thành khi có ma trận: mã nào xem được chart, mã nào có API, độ mới và phạm vi dữ liệu thực tế.

### Giai đoạn 1 — cá nhân trải nghiệm danh mục và chart

- Danh mục, số dư đầu kỳ, sổ giao dịch, CSV, tiền mặt và P&L.
- Adapter giá, nhãn chất lượng, watchlist và chart TradingView.
- Chỉ báo xu hướng cơ bản, volume và RVOL từ dữ liệu tự thu thập.
- Dùng thực tế để ghi nhận luồng khó thao tác và lỗi dữ liệu; ưu tiên sửa trước khi thêm nhiều tính năng.
- Hoàn thành khi danh mục cập nhật được, đối chiếu đúng giao dịch mẫu và hiển thị rõ các vị thế thiếu giá.

### Giai đoạn 2 — tổ chức trải nghiệm theo lời mời

- Hoàn thành workspace, lời mời, vai trò, danh mục/watchlist chung và audit theo mục 4.2.
- Kiểm tra cách ly giữa các cá nhân và các tổ chức; thử thu hồi quyền khi người dùng đang mở ứng dụng.
- Thu thập phản hồi từ nhóm thử nghiệm, đo mức dùng quota, lỗi feed, thời gian xử lý và chi phí vận hành.
- Lightweight Charts với marker giao dịch/giá vốn, cảnh báo backend và snapshot NAV.
- Khôi phục kết nối, backfill nến, backup và quan sát vận hành.
- Hoàn thành khi nhóm phối hợp được trong workspace, dữ liệu riêng được bảo vệ, lỗi quan trọng đã xử lý và mức sử dụng nằm trong ngân sách. Nếu bật cảnh báo liên tục, đóng tab vẫn chạy cảnh báo; mất feed rồi kết nối lại không tạo nến/giao dịch trùng.

### Giai đoạn 3 — dự báo có kiểm định

- Pipeline feature, đánh giá walk-forward, backtest và báo cáo ngoài mẫu.
- Chỉ công bố xác suất khi có đánh giá calibration; lưu version và theo dõi drift.
- Hoàn thành khi báo cáo tái lập được và kết quả so sánh baseline đủ để quyết định giữ hoặc loại mô hình.

### Giai đoạn 4 — mở rộng thương mại sau pilot

- Chỉ chuyển bước khi có bằng chứng người dùng cá nhân/tổ chức sử dụng lặp lại và phản hồi đủ để xác định tính năng có giá trị.
- Đánh giá quyền phân phối dữ liệu; nâng quota/feed khi cần.
- Kiểm tra cách ly tài khoản, load test, phục hồi backup và chi phí trên người dùng.
- Đóng gói tính năng/gói dịch vụ và billing; bổ sung hỗ trợ, kênh cảnh báo hoặc kết nối broker theo nhu cầu thực tế.

ML ở giai đoạn 3 là hướng nâng chất lượng phân tích; không bắt buộc hoàn thành ML trước khi đánh giá thương mại nếu tính năng danh mục/chart đã chứng minh giá trị.

Không gắn thời hạn cố định ở bước tham khảo vì công sức phụ thuộc thị trường chính, chất lượng dữ liệu và phạm vi đồng bộ tài khoản. Có thể ước lượng sau khi hoàn thành giai đoạn 0.

### Các tình huống cần kiểm tra trước khi dùng

- Mua nhiều lần, bán một phần, phí, số dư đầu kỳ, nạp/rút và nhập CSV lặp.
- Cùng ticker nhưng khác sàn/cặp tiền; giá thiếu, tỷ giá thiếu và nến đang chạy.
- Mất WebSocket, upstream trả 429, dữ liệu đến trễ/trùng và thị trường đóng cửa.
- Giá trị danh mục đối chiếu với phép tính độc lập; API không truy cập được danh mục người khác.
- Không đọc/sửa được dữ liệu workspace khác; Viewer không sửa; thành viên bị thu hồi quyền không tiếp tục nhận dữ liệu riêng qua WebSocket.
- Tín hiệu chỉ sử dụng thông tin có sẵn tại thời điểm tính; backtest không đọc dữ liệu tương lai.
- Khôi phục từ backup thành công; thông báo không kích hoạt lặp vô hạn.

## 14. Quyết định hiện tại và những điểm còn cần kiểm chứng

### Đã thống nhất từ yêu cầu người dùng

- Lấy website SH làm tham khảo; chưa có yêu cầu sao chép nguyên giao diện.
- Ưu tiên dữ liệu miễn phí trước.
- Phát triển cho cá nhân và tổ chức trải nghiệm, sau đó mới mở rộng thương mại.
- Giữ các nhu cầu cốt lõi: chart, phân tích/dự đoán xu hướng, khối lượng, quản lý danh mục và cập nhật giá theo khả năng dữ liệu.

### Giả định triển khai và điểm cần kiểm chứng

1. **Thị trường:** tạm ưu tiên chứng khoán Việt Nam theo ngữ cảnh trang tham khảo.
2. **Nhập danh mục:** đề xuất số dư hiện tại + CSV trước; kết nối API chỉ đọc sau.
3. **Nguồn miễn phí:** kiểm chứng lịch sử/giá trong phiên và quyền dùng cho nhóm; chấp nhận EOD/trễ có nhãn khi realtime chưa khả thi.
4. **Giao diện tham khảo:** đã quan sát SH/Simplize; tiếp theo dùng prototype SÓNG để duyệt theme và thử luồng, giữ riêng các quan sát thực tế với đề xuất của dự án.
5. **Phân tích khối lượng:** MVP tập trung volume, RVOL và giá trị vị thế; định giá doanh nghiệp là module mở rộng.
6. **Chart:** thử widget trên tập mã Việt Nam mục tiêu; nếu không đáp ứng hoặc cần overlay riêng, dùng Lightweight Charts với nguồn dữ liệu phù hợp.
7. **Pilot tổ chức:** chọn nhóm được mời và tình huống cộng tác thực tế; đo mức sử dụng trước khi quyết định quota/gói thương mại.

Ưu tiên triển khai **danh mục chính xác + giá có nguồn + chart + tín hiệu kỹ thuật minh bạch**, rồi kiểm chứng trải nghiệm cá nhân và cộng tác trong tổ chức. Mở rộng thương mại dựa trên kết quả pilot, quyền dữ liệu và ngân sách vận hành.
