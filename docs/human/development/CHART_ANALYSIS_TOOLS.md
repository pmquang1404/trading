# Công cụ chart Việt Nam và lựa chọn TradingView

Cập nhật24/11/2026. Mở chart SSI, VCI, FPT hoặc VN-Index, chọn **Dữ liệu API**. Nguồn vẫn là DNSE thử nghiệm; công cụ mới chạy trên chart ứng dụng bằng Lightweight Charts.

## Dùng ngay trên chart

- **Con trỏ**: kéo/thu phóng, rê chuột xem OHLC và volume nến đang quan sát.
- **Đường ngang**: chọn công cụ rồi bấm mức giá trên chart; cũng có form nhập giá để dùng bằng bàn phím. Dùng đơn vị VND với cổ phiếu, điểm với VNINDEX.
- **Đường xu hướng**: bấm hai điểm thuộc hai nến khác nhau.
- **Fibonacci**: bấm hai mức giá. Mức0 nằm ở giá điểm thứ hai, mức1 ở điểm đầu; các mức hồi quy chiếu ngang toàn chart, chưa kéo sửa neo như Advanced Charts.
- **Đo biến động**: chọn hai điểm để xem chênh lệch giá,%,số nến thực (không đếm ngày nghỉ thành nến). Kết quả đo không phải lợi nhuận tài khoản.
- Escape hủy thao tác đang chọn. **Xóa nét cuối** bỏ một bản vẽ, **Khôi phục nét** phục hồi lần xóa gần nhất trong phiên.
- **Tùy chỉnh chart**: Volume, EMA20/EMA50, Bollinger20 với2 độ lệch chuẩn, RSI14 ở pane riêng, lưới và giá vốn. Các chỉ báo dùng khung nến đang xem; cần đủ warm-up mới có điểm.
- Chọn nến/đường giá, thang thường/logarit/%,toàn màn hình hoặc tải ảnh PNG của canvas. Ảnh có thể chứa các đường cá nhân đang bật, chỉ tải khi bạn bấm nút; không upload.
- Lịch sử ngày vẫn có1N/5N/toàn bộ; khung1 phút giữ cửa sổ gần đây như trước.

Bản vẽ lưu trên thiết bị theo mã và khung; không đồng bộ tài khoản. Mỗi chart tối đa40 nét, toàn bộ tối đa200. Bản lưu hỏng không bị ghi đè. Trend có neo ngoài lịch sử đang tải được giữ trong danh sách nhưng không vẽ để tránh kéo miền thời gian sang dữ liệu không có. Tùy chỉnh cũ được bổ sung mặc định mới khi đọc, không làm mất EMA/giá vốn đã chọn.

## Bộ lọc Việt Nam

Bấm **Bộ lọc Việt Nam** trên chart hoặc mở `/screener?market=stocks-vn`.

- Có preset **Điểm kỹ thuật từ65**, **RVOL ngày từ1,2**, kiểm tra dữ liệu, và trường điểm/RVOL tối thiểu có thể kết hợp AND.
- SSI/VCI/FPT có rule score/RVOL tính từ nến ngày đóng, analysisAsOf riêng. Score dùng EMA,RSI và volume theo quy tắc cấu hình; không là xác suất.
- VN-Index chưa dùng volume chỉ số để tính score/RVOL. Trường thiếu không qua bộ lọc số; không đổi thành0.
- Đây là universe4 mã cấu hình, không là bộ lọc toàn thị trường. Lịch sử nguồn chưa xác minh điều chỉnh quyền và có disclosure các nến lỗi bị loại.

## Có mẫu TradingView đầy đủ không?

**Có:** [ví dụ Next.js chính thức](https://github.com/tradingview/charting-library-examples/tree/master/nextjs) và [Datafeed API](https://www.tradingview.com/charting-library-docs/latest/connecting_data/Datafeed-API/) cho phép Advanced Charts nhận dữ liệu của ứng dụng.

TradingView hiện [không cấp Advanced Charts cho dự án cá nhân/hobby/test](https://www.tradingview.com/free-charting-libraries/); thư viện dành cho công ty/dự án công khai đủ điều kiện. Mẫu Next.js không kèm quyền sử dụng bundle thư viện. Lightweight Charts phù hợp giai đoạn cá nhân hiện tại và cho phép tự xây công cụ, nhưng không tự có đầy đủ toolbox/indicator/Pine Script của TradingView.

Widget nhúng miễn phí dùng feed TradingView riêng và không nhận feed DNSE. Tích hợp hiện tại không inject bản vẽ/giá vốn vào iframe; giữ attribution và không scrape dữ liệu.

## Chỗ custom cho dev

- config/chart-tools.ts: tool labels/limits, Bollinger/RSI,Fibonacci, scale modes.
- config/chart.ts + domain/chart-preferences.ts: defaults và schema preferences tương thích bản cũ.
- domain/chart-tools.ts: validation drawings, phép đo và chỉ báo.
- ChartDrawingTools + useChartDrawings: thao tác vẽ và local storage.
- config/screener.ts + screener-presets.json: preset theo thị trường; market-service tính score ngày đóng.
- [Kiến trúc DNSE/TradingView](../../agents/architecture/CHART_DATA_INTEGRATION.md); khuôn Advanced Charts riêng trong docs/agents/templates/advanced-charts-datafeed.md.
