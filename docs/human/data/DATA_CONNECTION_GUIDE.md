# Kết nối dữ liệu sâu hơn: tài khoản, API key và OAuth

Cập nhật24/11/2026, đối chiếu tài liệu chính thức. Hướng dẫn cho người dùng/developer; danh mục endpoint và quy tắc agents nằm riêng tại [DATA_SOURCES](../../agents/architecture/DATA_SOURCES.md).

## 1. Có bắt buộc mở tài khoản chứng khoán không?

**Không phải mọi nguồn đều cần.** Dữ liệu giá/lịch sử VN hiện có trong app đang dùng DNSE chart thử nghiệm khôngkey; crypto public khôngkey; vàng hiện tại khôngkey. Tài khoản broker thường cần khi dùng API chính thức, stream hoặc dữ liệu tài khoản. EIA là tài khoản/khóa dữ liệu năng lượng, không phải tài khoản chứng khoán.

| Nhu cầu | Bạn cần chuẩn bị | Đã có trong app? |
| --- | --- | --- |
| ChartVN và10phiên OHLCV | Không thêm tài khoản với nguồn hiện tại | Có, phạm vi4mã |
| Marketdata chính thức/stream rộng hơn | Brokeraccount hoạt động + kích hoạtAPI + key/scope hoặc OAuth tùynguồn | Chưa |
| P/E/P/B/vốn hóa VNINDEX | CafeF website JSON thử nghiệm opt-in, không key trong lần kiểm chứng | Đã tích hợp local; thời điểm chốt hệ số chưa rõ, không realtime |
| P/E/P/B cổ phiếu, EPS/BVPS/ROE/báo cáo tài chính | Nhàcungcấp có fundamentals/valuation và quyền phù hợp | Chưa có adapter |
| Tra cứu marketdata bằng AI qua VNDIRECT MCP | Tài khoảnVNDIRECT hợp lệ + AIclient hỗ trợ + OAuth | Chưa kết nối |
| Tự đồng bộ số dư/vị thế/lịch sử mua bán của bạn | Brokeraccount, quyền accountdata và backend riêng có auth | Chưa; hiệnholdingslocal |

Key chứng khoán không tự mở mọi loại dữ liệu. Có giá/bảngkhớp không đồng nghĩa có báo cáo tài chính hoặc P/E toàn VNINDEX. Trước khi mở thêm tài khoản chỉ để lấy định giá, hỏi nhàcungcấp rõ có những trường nào và lấy qua API hay chỉ thấy trên website.

## 2. Nên đi theo hướng nào?

- Nếu cần giá/nến/10phiên và đang thử cá nhân: tiếp tục nguồn hiện có, chưa cần tạo nhiều tài khoản.
- Nếu muốn feed chính thức và dữ liệu sâu cho web: chọn **một** broker DNSE hoặc SSI để tích hợp marketdata trước. Đây là lựa chọn kiến trúc, không phải đề nghị giao dịch/nạp tiền.
- Nếu mục tiêu chính là P/E/P/B: ưu tiên xác minh quyền fundamentals/indexvaluation; VNDIRECT MCP phù hợp hướng tra cứu cá nhân bằng AI. Không mặc định MCP được phép hoặc có sẵn cách nhúng vào backend Next.js của app riêng.

## 3. DNSE LightSpeed/OpenAPI: lấy key theo từng bước

Nguồn: [đăng ký chính thức](https://developers.dnse.com.vn/docs/guide/intro/register_guide/) và [FAQ](https://developers.dnse.com.vn/docs/guide/faq/).

1. Vào [trang giao dịch DNSE chính thức](https://entradex.dnse.com.vn/). Nếu chưa có, làm quy trình mở tài khoản/xác minh của DNSE, đợi trạng thái hoạt động.
2. Đăng nhập; mở thông tin tài khoản, vào **LightSpeed API** và đăng ký.
3. Chọn phương thức xác thực được cung cấp, hoàn tất xác nhận OTP trên nền tảng DNSE.
4. Lưu APIKey/APISecret an toàn ngay khi được cấp; Secret chỉ hiển thị lúc đăng ký. Nếu cần cấp lại, bộkey cũ có thể bị vô hiệu.
5. Kiểm tra phạm vi dữ liệu, môi trường, giới hạn và phí áp dụng trực tiếp với DNSE. Hướng dẫn này chưa xác nhận phí/quota của gói được cấp riêng cho bạn.

Trong app, adapter hiện chỉ dùng chartpublic. Adapter OpenAPI chính thức cần viết thêm: request được ký ở server theo [xác thực DNSE](https://developers.dnse.com.vn/docs/guide/intro/authentication/). Tài liệu nêu headers X-Api-Key/X-Signature/Date, signature từ APISecret và thông tin request/nonce; không đơn thuần thêm key vào URL.

OHLC chính thức có [GET /price/ohlc](https://developers.dnse.com.vn/docs/dnse/get-ohlc-history/), khác `/chart-api/v2/ohlcs/...` hiện tại. Cần xem quyền và schema feed được cấp, không mặc định key sẽ có P/E/P/B. Phần web của mình chỉ triển khai đọc dữ liệu khi được kết nối, không cần thêm chức năng đặt lệnh.

## 4. SSI FastConnect: đăng ký và lấy credentials

Nguồn: [tổng quan V3](https://developers.ssi.com.vn/docs/faq/service-overview), [đăng ký](https://developers.ssi.com.vn/docs/getting-started/registration), [lấy key](https://developers.ssi.com.vn/docs/getting-started/api-keys).

1. Có tài khoản chứng khoánSSI và quyền dùng FastConnect.
2. Vào [Developer Portal](https://developers.ssi.com.vn/) bằng tài khoản phù hợp, kiểm tra trạng thái kích hoạt dịch vụ.
3. Trong quản lýAPIKey, tạo key cho ứng dụng; chọn môi trường/scope **Market Data/read-only** nếu được cấp tùy chọn.
4. Lưu key/secret ở nơi quản lý bí mật, ghi tên môi trường và phạm vi quyền; tránh lẫn keytest với production.

**Tài liệuSSI đang có điểm chưa thống nhất:** FAQV3 mô tả đăng kýonline, còn trang registration trên cùngportal vẫn hướng dẫn đăng ký qua chi nhánh/hỗ trợ. Nếu chưa có nút hoặc tài khoản chưa đủ quyền, làm theo hỗ trợSSI xác nhận cho tài khoản của bạn. Không khẳng định chắc chắn mọi người tạo key ngay hoàn toànonline.

V3 mô tả đổi key/secret lấy access token tại `/api/v3/auth/token` và gọi MarketData với Bearertoken. Các bài cũ V2 dùng ConsumerID/ConsumerSecret/PrivateKey khác luồng; không trộn credentials/SDK giữa phiên bản. SSI FAQ hiện công bố chưa thu phí FastConnect, nhưng vẫn cần xác minh quyền/gói được cấp và phạm vi dữ liệu cụ thể.

Key chưa đủ để kết luận có P/E VNINDEX: hỏi rõ endpointfundamentals/indexvaluation, ngàyquan sát, phương phápTTM/forward và quyền hiển thị vào web.

## 5. VNDIRECT MCP: OAuth, không dán API key

Theo [hướng dẫn chính thức](https://www.vndirect.com.vn/kien-thuc-co-ban/ket-noi-tro-ly-ai-voi-du-lieu-thi-truong-vndirect-mcp/), cần tài khoảnVNDIRECT hợp lệ, dịch vụMCP miễn phí và AIclient hỗ trợ kết nối.

1. Trong AIclient được hỗ trợ, thêm remoteMCP `https://mcp.vndirect.com.vn/mcp`.
2. Chọn kết nối, đăng nhập trực tiếp ở trang VNDIRECT.
3. Xem phạm vi được yêu cầu và cấp quyền; thử tra cứu chỉ số tài chính.

Không lấy OAuth token từ trình duyệt để dán vào code. Công cụ ratios có dữ liệu chỉ số, nhưng cần kiểm tra schema/quyền thực sau login. [Điều khoảnMCP](https://www.vndirect.com.vn/dieu-khoan-va-dieu-kien-su-dung-vndirect-mcp/) giới hạn phạm vi và ứng dụng được hỗ trợ; MCP không cấp danh mục/số dư/lịch sử giao dịch tài khoản. Tích hợp webapp riêng cần xác nhận cách đăng ký OAuthclient và quyền dùng dữ liệu, chưa có adapter như vậy trong app này.

## 6. Có nguồn fundamentals khác không?

[Vnstock Analytics](https://www.vnstocks.com/docs/vnstock/dinh-gia-analytics) công bố PE/PB lịch sử chỉ số, hiện yêu cầu entitlement Bronze trở lên. Tài khoản/quyền thư viện khác tài khoản chứng khoán. Phí và quyền của gói cần xem trực tiếp; không coi bài hướng dẫn cũ ghi miễn phí là cam kết hiện hành.

Với nhàcungcấp chuyên dữ liệu, có thể dùng tài khoản/gói dữ liệu riêng thay brokeraccount. Cần chọn theo coverage thực, không theo tênAPIKey. P/E stock và P/Eindex, P/Etrailing và forward phải tách đúng loại.

## 7. Cấu hình khóa trong dự án

**Hiện chỉ EIA_API_KEY được adapter đọc; DNSEpublic không dùng key.** File local là `apps/web/.env.local`, đã được gitignore. Không gửi key/secret/token/OTP cho chat, không đặt vào NEXT_PUBLIC hoặc localStorage.

Ví dụ dành cho adapter tương lai, **các tên DNSE/SSI bên dưới chưa được code sử dụng**, không phải chỉ thêm biến là kết nối được:

```dotenv
# Dự kiến sau khi triển khai adapter và đối chiếu phiên bản API:
DNSE_API_KEY=
DNSE_API_SECRET=
SSI_API_KEY=
SSI_API_SECRET=
```

Bạn tự nhập credentials trên máy hoặc secretstore của hosting. Khi adapter được bổ sung, server đọc biến môi trường, ký request/đổi token, chuẩn hóa dữ liệu và chỉ trả dữ liệu cần thiết cho UI. OTP dùng tại bước xác thực đúng nguồn, không lưu cố định vào fileenv. Khi đổi môi trường/key, restart server để nhận cấu hình mới.

## 8. Cần hỏi nhà cung cấp gì trước khi lấy key?

Bạn có thể gửi yêu cầu sau qua kênh hỗ trợ chính thức:

> Tôi đang xây dashboard cá nhân, chỉ đọc dữ liệu. Xin xác nhận gói API nào cấp OHLCV, giao dịch khớp, bảng bid/ask, khối ngoại, báo cáo tài chính, P/E/P/B cổ phiếu và VNINDEX. Cho biết độ sâu lịch sử, realtime hay delayed, phương pháp định giá, quota/phí, yêu cầuIP, và quyền hiển thị/lưu dữ liệu cho cá nhân. Sau này mở pilot tổ chức hoặc thương mại cần gói/quyền gì khác?

Các câu này giúp tránh tạo tài khoản xong mới biết chỉ được marketdata, hoặc chỉ được xem ratios trên website nhưng không xuất qua API. Mở tài khoản không tự chứng minh quyền phân phối feed cho người khác.

## 9. Có quyền rồi, cần làm gì để kết nối vào app?

1. Bạn cung cấp **tên nguồn, phiên bảnAPI, gói/scope, endpoint/docs và môi trường**; không đưa secret vào chat.
2. Bổ sung server adapter cho đúng auth, cache/token renewal và whitelist; giữ những nguồn đang hoạt động.
3. Gọi thử vài mã VNINDEX/SSI/VCI/FPT; đối chiếu giá, đơn vị, timestamp, OHLCV và ratio với cùng nguồn/ngày.
4. Realtime cần kiểm tra stream trong phiên, reconnect và eventtime, không gắn LIVE chỉ vì đổi RESTpoll nhanh hơn.
5. Fundamentals cập nhật theo kỳ công bố; ghi asOf riêng, không coi refreshmàn hình là báo cáo mới. P/E/P/B thiếu vẫn null.
6. Chỉ sau khi request thật và các gate đạt mới đổi trạng thái provider trong app. Credentials có sẵn không đồng nghĩa đã tích hợp hoặc đủ quyền mọi trường.

Phạm vi hiện tại vẫn là dữ liệu/thử nghiệm cá nhân. Hướng dẫn này không mở tài khoản, nạp tiền, đăng ký gói hoặc gửi lệnh thay bạn.


## CafeF cho VNINDEX không cần key trong lần kiểm tra

Phần P/E/P/B/vốn hóa VNINDEX đã tích hợp riêng và bật local theo yêu cầu. Không cần mở tài khoản chứng khoán để thử nguồn này. Xem [cách bật và kiểm tra](CAFEF_VALUATION_RESEARCH.md#bật-và-thử-trên-dự-án). Chỉ có nguồn website JSON thử nghiệm; thời gian chốt hệ số/quota/quyền thương mại chưa được xác minh. Điều này không thay thế các bước xin quyền broker khi cần dữ liệu tài khoản hoặc feed chính thức sâu hơn.


## Vàng, dầu và Dow Jones: dữ liệu nào cần key?

- Dầu EIA: app hiện dùng file lịch sử công khai không key nếu bạn chưa cấu hình EIA_API_KEY; đã thay phần DEMO_KEY bị giới hạn. Không cần tạo tài khoản để xem các quan sát giá ngày này. Key EIA miễn phí là tùy chọn khi cần dùng REST API riêng.
- Vàng: /price hiện tại không cần key. Theo [FAQ Gold API](https://gold-api.com/faqs), tài khoản miễn phí có /history và /ohlc chung quota10yêu cầu/giờ, cần x-api-key. Tạo tài khoản tại trang chính thức → dashboard → API Keys. Chưa có adapter đọc key vàng trong app; thêm biến môi trường bất kỳ chưa tự mở lịch sử. Hiện chart vàng tổng quan dùng biểu đồ tham chiếu, không phải APIhistory đã kết nối. Không gửi khóa trong chat; khi nối adapter phải chỉ giữ key trên server và cache theo quota.
- Dow Jones: key chứng khoán Việt Nam không tự cấp quyền dữ liệu chỉ số Mỹ. App chưa có báo giá Dowcash; biểu đồ US30 CFD chỉ tham chiếu và có nhãn riêng. Không dùng giá CFD thay NAV hoặc quote chỉ số gốc.

Chi tiết nguồn và cách kiểm tra nằm tại [hướng dẫn vàng/dầu/Dow](GLOBAL_MARKET_DATA.md).
