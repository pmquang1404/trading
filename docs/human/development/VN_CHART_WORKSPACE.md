# Biểu đồ Việt Nam: sử dụng và tùy chỉnh

Bản local ngày 24/11/2026 dùng KLineChart Pro 0.1.1 + KLineChart 9.8.12 cho SSI, VCI, FPT và VNINDEX. Nguồn nến vẫn là DNSE chart thử nghiệm, không phải dữ liệu TradingView hoặc Polygon. Không có dữ liệu mock.

## Luồng thao tác

1. Chọn mã ở cột trái; trên điện thoại bấm **Danh sách mã**. Bấm sao để thêm vào watchlist đang chọn.
2. Xem giá nguồn mới nhất trên đầu trang. Trong chart, **1 ngày** vẫn tải toàn bộ lịch sử nguồn nhưng mặc định hiển thị **1 năm**. Chọn 3 tháng/5 năm/Toàn bộ hoặc kéo/phóng to khi cần. **1 phút** có 300 nến đóng gần đây; không đổi khung nến1ngày thành nến1năm.
3. Bấm **Chỉ báo** trên thanh chart để chọn và cấu hình chỉ báo. Bấm **Giao diện** để đổi kiểu nến, lưới, trục tuyến tính/phần trăm/log và nhãn giá.
4. Bật **Công cụ vẽ** khi cần đường xu hướng, kênh giá, Fibonacci, hình học, mẫu sóng hoặc hút điểm. Bộ công cụ Pro có thao tác chỉnh/kéo/khóa/ẩn/xóa nét vẽ. Nét vẽ và thiết lập lưu trong trình duyệt, riêng mã/khung.
5. **Mức giá** cho phép thêm tối đa 8 đường chốt lời, dừng lỗ hoặc theo dõi mỗi mã; giá cổ phiếu nhập bằng VND đầy đủ. Giá vốn lấy từ vị thế cùng mã/tiền trong Danh mục cá nhân, có thể ẩn/hiện trong hộp này.
6. **Xuất** tải PNG hoặc CSV nến OHLCV; **Toàn màn hình** dành thêm chỗ cho chart. Nút dấu hỏi mở hướng dẫn ngay trong giao diện.

Bên dưới chart có hai mục mở theo nhu cầu: **Góc nhìn kỹ thuật** và **Vị thế của tôi**. Thông tin tích hợp và nhật ký kiểm tra giá nằm tại **Hướng dẫn & tài liệu → Giới thiệu hệ thống, nguồn dữ liệu và trạng thái kết nối**.

## Công cụ hiện có

- Chỉ báo core: MA/EMA/SMA, Bollinger, BBI, SAR, MACD, RSI, KDJ, CCI, DMI, BIAS, BRAR, CR, PSY, DMA, TRIX, OBV, VR, Williams %R, Momentum, EMV, ROC, PVT, AO và volume. Tên/khả năng phụ thuộc phiên bản đã khóa; thao tác qua picker thực trong chart.
- Vẽ đường ngang/dọc/xu hướng/tia/đoạn, kênh giá/song song, mũi tên; các dạng Fibonacci; hộp Gann, hình chữ nhật/tròn/tam giác/bình hành; ABCD/XABCD và các dạng sóng.
- Đổi tham số chỉ báo, loại nến/OHLC/vùng giá, ẩn/hiện lưới và nhãn, đổi thang giá. Lưu cấu hình và bản vẽ local; storage cũ lỗi không bị tự ghi đè.
- Screener Việt Nam dùng điểm kỹ thuật/RVOL ngày đóng của SSI/VCI/FPT. VNINDEX không có RVOL/score khi ngữ nghĩa volume chưa được xác minh. Các chỉ báo hiện trong chart dùng thuật toán core; score của app giữ công thức riêng.

## Giới hạn cần hiểu khi test

Giá nguồn mới nhất có thể là close của nến phút chưa đóng, nên khác nến đóng cuối trên chart. Polling không đảm bảo tick realtime và không tự đổi nhãn thành LIVE. Nến lỗi lịch sử được loại có thông báo trong bảng nến. Chưa xác minh lịch sử adjusted/unadjusted.

Daily tải toàn bộ lịch sử khả dụng, nhưng core giới hạn tối thiểu 1 pixel/nến. Khi dữ liệu dài hơn chiều rộng, nút Toàn bộ thu nhỏ tới giới hạn; kéo sang trái để xem phần cũ hơn. Không tự cắt dữ liệu hoặc gộp nến để giả vờ vừa màn hình.

Các mức chốt lời/dừng lỗ chỉ là ghi chú; không đặt lệnh, không có thông báo khi đóng ứng dụng. Không có Pine Script, đặt lệnh, seasonality hoặc backtest tự động. Khung khác 1 phút/1 ngày chưa mở vì chưa có adapter phù hợp phiên giao dịch.

Tùy chỉnh/drawings của renderer Lightweight cũ được giữ nguyên trong key cũ, chưa chuyển tự động sang Pro. Không lưu giá vốn lên DNSE hoặc dịch vụ save/load công khai. Dùng bản local không đồng nghĩa có quyền phân phối dữ liệu DNSE cho tổ chức/thương mại.

## Hướng dẫn developer

- Engine/limits/periods: config/chart-engine.ts; theme/height: config/theme/tokens.json; breakpoints: config/responsive.json.
- Chạy npm run dev/build sẽ tạo bundle JS/CSS/HTML trong apps/web/public/chart-engine từ source apps/web/src/chart-engine. Khi đang giữ dev server cũ, chạy npm run chart:build sau khi đổi source engine.
- Bundle có giấy phép đi kèm, không gọi CDN/Polygon. iframe cùng origin là renderer nội bộ, khác widget TradingView bên ngoài; hủy iframe giải phóng realm/timer/listener của Pro.
- Human research: [chọn mẫu chart](CHART_TEMPLATE_RESEARCH.md). Kiến trúc cho agents nằm riêng trong docs/agents/architecture/CHART_DATA_INTEGRATION.md.


## Các mã Việt Nam đã nối và cách chọn biểu đồ

Hiện có VNINDEX, SSI, VCI, FPT, HPG, MWG, VCB, PVS, VNM, ACV trong catalog. Các mã này đều mở biểu đồ Phân tích nội bộ, mặc định1năm; không còn chuyển sang widget TradingView khi chọn một mã Việt Nam. Trước đây6mã cuối còn thiếu mapping nên có thể gặp lỗi nhúng, nay đã bổ sung dữ liệu DNSE. Nếu một mã Việt Nam mới chưa có dữ liệu, ứng dụng báo chưa hỗ trợ thay vì tự chọn một biểu đồ khác. Chưa khẳng định đã phủ mọi mã/sàn Việt Nam.
