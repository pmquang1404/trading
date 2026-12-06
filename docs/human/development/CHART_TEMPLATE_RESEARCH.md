# Mẫu chart có sẵn để nối DNSE

Kiểm tra ngày 24/11/2026. Bản cập nhật tiếp theo đã tích hợp KLineChart Pro cho SSI/VCI/FPT/VNINDEX; xem [hướng dẫn sử dụng](VN_CHART_WORKSPACE.md). Lightweight Charts tiếp tục dùng cho các chart API khác. Phần dưới ghi căn cứ chọn engine và các giới hạn khi mở rộng.

## Kết luận

**KLineChart Pro là ứng viên phù hợp để thử trước cho giai đoạn cá nhân miễn phí.** Đây là lớp giao diện dựng sẵn trên KLineChart, có toolbar chọn mã/khung thời gian, công cụ vẽ và hộp chọn/cấu hình chỉ báo. Cho phép thay nguồn dữ liệu qua custom Datafeed. Tên “Pro” không đồng nghĩa bắt buộc mua gói: mã nguồn công bố giấy phép Apache-2.0.

- [Trang giới thiệu](https://pro.klinecharts.com/en-US/introduction.html).
- [Demo do dự án liên kết](https://preview.klinecharts.com/): dữ liệu/demo của họ không phải DNSE, không dùng để chứng minh feed VN hoạt động.
- [Mã nguồn và giấy phép](https://github.com/klinecharts/pro).
- [Mẫu gắn nguồn dữ liệu riêng](https://pro.klinecharts.com/en-US/data-access.html).

Đây là giao diện cùng kiểu thao tác chart tài chính, không phải bản TradingView hoặc cam kết giống hoàn toàn ảnh tham khảo.

## So sánh các lựa chọn

| Lựa chọn | Ráp DNSE riêng | Giao diện/công cụ có sẵn | Phù hợp hiện tại |
| --- | --- | --- | --- |
| TradingView Advanced Chart widget đang nhúng | Không | Giao diện TradingView, dùng feed của TradingView | Giữ cho những mã xem được bằng widget |
| TradingView Advanced Charts library | Có, qua Datafeed API/UDF | Bộ phân tích của TradingView | Có điều kiện cấp quyền; chưa phù hợp dự án cá nhân/test |
| KLineChart Pro | Có, custom Datafeed | Toolbar, drawings, indicators, setting dialogs | Ưu tiên thử nghiệm có kiểm soát |
| Lightweight Charts đang dùng | Có, đã nối | Công cụ/toolbar do dự án xây thêm | Bản đang hoạt động và có tùy chỉnh giá vốn |

TradingView phân biệt rõ [widget với library và điều kiện cấp quyền](https://www.tradingview.com/free-charting-libraries/): hiện không cung cấp Advanced Charts/Trading Platform cho personal, hobby, study hoặc testing. Không lấy bundle từ website khác để nhúng.

## Phần giống ảnh và phần cần bổ sung

| Thành phần | Khả năng của mẫu Pro / việc của dự án |
| --- | --- |
| Nến, volume, chọn khung | Có nền tảng và UI; chỉ mở khung mà DNSE adapter thực hỗ trợ |
| Thanh công cụ vẽ trái | Có, gồm đường, hình, Fibonacci và các mẫu mở rộng trong source |
| Chọn/cấu hình chỉ báo | Có; kiểm tra tên và cách tính theo đúng phiên bản core |
| Theme tối và màu nến | Có API theme/styles, nối với token dự án |
| Ngôn ngữ và múi giờ | Có API; cần bổ sung bản dịch Việt, đặt Asia/Ho_Chi_Minh |
| Watchlist SSI/VCI/FPT/VNINDEX bên trái | Tái sử dụng watchlist của app; chọn mã gọi setSymbol |
| Bảng giá, độ mới dữ liệu bên phải | Dùng quote/source metadata của app; không có sẵn toàn bộ panel giống ảnh |
| Giá vốn / chốt lời / dừng lỗ | Core có overlays, nhưng API công khai Pro hiện không expose chart instance/createOverlay; cần mở rộng wrapper hoặc fork nhỏ |
| Seasonality như ảnh | Chưa xác minh có sẵn; cần dữ liệu, cách tính và panel riêng |
| Bộ lọc nhiều cổ phiếu | Tiếp tục dùng screener của app; khác với chỉ báo trong chart |
| Pine Script / toàn bộ hệ sinh thái TradingView | Không coi là tính năng tương thích của KLineChart Pro |

Các khả năng UI được đối chiếu với [API Pro](https://pro.klinecharts.com/en-US/api.html) và [source widgets](https://github.com/klinecharts/pro/tree/main/src/widget). Chưa kiểm thử giao diện Pro trực tiếp trên desktop/mobile trong dự án.

## Cách nối với hệ thống đang có

```text
KLineChart Pro
  → Custom Datafeed của app
  → /api/market/candles + snapshot của app
  → Next.js provider/cache/validation
  → DNSE chart endpoint
```

Không dùng DefaultDatafeed: mẫu mặc định gọi Polygon và cần API key của nguồn đó. Custom Datafeed thay phần này bằng API nội bộ hiện có.

Daily vẫn lấy toàn bộ lịch sử DNSE khả dụng; chart cần tải theo vùng thời gian để cuộn về quá khứ. API phút hiện chỉ trả tối đa 300 nến gần đây, cần mở rộng backfill trước khi hứa tải lịch sử phút dài. Hiện chỉ hỗ trợ 1 phút/1 ngày; không bật hàng loạt khung 5m/1H/W nếu chưa có adapter hoặc quy tắc tổng hợp đúng phiên.

Ráp thư viện chart không làm nguồn DNSE thành tick realtime. Feed hiện là polling nến, có metadata độ mới riêng; giữ nhãn DELAYED và timestamp nguồn cho tới khi có bằng chứng khác. Quyền sử dụng thư viện Apache-2.0 tách biệt với quyền dữ liệu DNSE khi mở tổ chức/thương mại.

## Phạm vi thử nghiệm được đề xuất

1. Tạo renderer Pro thử nghiệm riêng cho bốn mã Việt Nam, giữ renderer hiện tại để đối chiếu.
2. Dùng nguồn thật qua cùng provider; kiểm tra giá VND/POINT, số nến và mốc lịch sử giữa hai renderer.
3. Hoàn thiện lifecycle Next.js, đường giá vốn local, theme và responsive trước khi thay mặc định.

Chi tiết cho agents nằm riêng tại [khuôn tích hợp Pro–DNSE](../../agents/templates/klinechart-pro-dnse.md).
