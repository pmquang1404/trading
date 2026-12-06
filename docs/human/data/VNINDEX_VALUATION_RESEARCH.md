# VNINDEX: định giá và lịch sử phiên

Kiểm tra ngày 24/11/2026. Mục tiêu: nguồn miễn phí trước, không đưa số ví dụ hoặc bài báo thành định giá hiện tại.

## Kết quả

| Dữ liệu | Kết quả hiện tại |
| --- | --- |
| 10 phiên ngày đã đóng, OHLC và khối lượng | Lấy được từ DNSE chart đang tích hợp, không cần tài khoản mới |
| P/E, P/B VNINDEX không đăng nhập | Đã tích hợp CafeF thử nghiệm opt-in cho VNINDEX; không cần key trong lần kiểm chứng, không realtime |
| VNDIRECT MCP | Có dịch vụ chính thức miễn phí, cần tài khoản VNDIRECT hợp lệ và OAuth |
| Vnstock Analytics | Có valuation PE/PB theo chỉ số, tài liệu hiện yêu cầu entitlement Bronze trở lên |

## Nguồn và thử nghiệm

1. **DNSE chart**: `/chart-api/v2/ohlcs/index` và `/stock` hiện chỉ dùng OHLCV theo contract đã xác minh. Không có dữ liệu lợi nhuận/giá trị sổ sách để tự suy P/E hay P/B. Giá cổ phiếu chuẩn hóa sang VND; index giữ điểm. Đây là nguồn thử nghiệm, chưa có cam kết độ trễ/quota/quyền thương mại.
2. **VNDIRECT**: [hướng dẫn MCP chính thức](https://www.vndirect.com.vn/kien-thuc-co-ban/ket-noi-tro-ly-ai-voi-du-lieu-thi-truong-vndirect-mcp/) công bố dịch vụ miễn phí, đọc dữ liệu qua OAuth và tài khoản hợp lệ. Có `get_latest_ratios`/`get_ratios` cho cổ phiếu/ngành/chỉ số/thị trường; cần xem schema và đối chiếu P/E/P/B sau khi được cấp quyền. GET không đăng nhập tới `https://mcp.vndirect.com.vn/mcp` trả401. Một request nghiên cứu tới `https://api-finfo.vndirect.com.vn/v4/ratios/latest?q=code:VNINDEX` trả403; đây không phải endpoint được xác nhận hỗ trợ cho app này. Không retry bằng cookie, Origin giả hoặc token lấy từ website.
3. **Vnstock**: [Analytics valuation](https://www.vnstocks.com/docs/vnstock/dinh-gia-analytics) có PE/PB lịch sử theo phiên và entitlement requirement. Không cài gói/call route trả phí hoặc đi vòng kiểm tra quyền để lấy số.
4. **Simplize**: request công khai không đăng nhập tới `https://simplize.vn/chi-so/vnindex` trả403 từ môi trường kiểm tra. Chưa xác minh endpoint định giá không key; không lấy nội dung trang hoặc số trên ảnh làm feed runtime.

403 chỉ chứng minh request thử chưa truy cập được, không khẳng định chắc chắn nguyên nhân là yêu cầu tài khoản. 401 MCP phù hợp luồng OAuth được VNDIRECT công bố. Không có thao tác đăng nhập/tạo tài khoản/đăng ký gói trong task này.

## Phần đã đưa vào app

- Cân lại ECG header: nằm trong khoảng trống flex thực giữa breadcrumb và tìm kiếm; không dùng offset phần trăm khiến sóng đè lên nút, giảm height/glow và giữ tỷ lệ hình. Mobile ẩn khi không đủ chỗ; reduced-motion giữ sóng tĩnh.
- Bảng cuối trang Thị trường thay danh sách mã trùng bằng 10 phiên đóng gần nhất của mã đang chọn, ngày mới nhất trước, gồm mở/cao/thấp/đóng, %so với phiên trước và khối lượng.
- Bảng lấy phiên nguồn thực, không tự chèn ngày nghỉ. Khối lượng VNINDEX ghi “nguồn”, chưa khẳng định bằng cổ phiếu hoặc một phạm vi khớp lệnh cụ thể. OHLC lỗi nguồn bị bỏ qua có thông báo.
- P/E/P/B/vốn hóa VNINDEX lấy qua CafeF thử nghiệm opt-in; không có timestamp giả, giá trị0 hoặc dữ liệu mẫu. Chọn mã khác thì bảng phiên đi theo mã đó.

## Hướng tích hợp tiếp theo

Bổ sung sau yêu cầu kiểm tra CafeF: [CAFEF_VALUATION_RESEARCH](CAFEF_VALUATION_RESEARCH.md) ghi endpoint HTTP200/Success, PE/PB và chuỗi PE2510mốc thực đã đọc. Không cần key trong lần kiểm tra nhưng chưa có hợp đồngAPI hoặc xác minh timestamp của từng hệ số; chưa chuyển thành nguồn mặc định.

Ưu tiên kết nối nguồn chính thức miễn phí có tài khoản/quyền phù hợp. Credential chỉ server, không đưa vào NEXT_PUBLIC hoặc gửi chat. Sau khi truy cập được, chuẩn hóa riêng PE trailing/forward, PB, ngày quan sát, đơn vị “lần”, phương pháp tổng hợp chỉ số, freshness và quyền hiển thị. Không lấy trung bình P/E các mã để gọi là P/E VNINDEX, không đổi P/E thành mục tiêu điểm số khi thiếu giả định và dữ liệu.

Hệ số định giá là dữ liệu tổng hợp; không đồng nghĩa dự báo tăng/giảm hoặc giá trị hợp lý chắc chắn.
