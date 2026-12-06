# Khảo sát giao diện tham khảo

Khảo sát ngày 22/11/2026 bằng Chrome. Nội dung dưới đây tách quan sát trực tiếp khỏi lựa chọn thiết kế của dự án. Không dùng số giá nhìn thấy trên website làm dữ liệu ứng dụng.

## SH: bố cục ưu tiên chart

Nguồn: [Biểu đồ Chứng Khoán SH](https://bieudo.shchungkhoan.com/).

- **Đã quan sát:** nền charcoal/navy, điểm nhấn vàng, thanh điều hướng đầu trang.
- **Đã quan sát:** sidebar chia nhóm tiền tệ, chỉ số, hàng hóa và crypto; đổi tài sản từ danh sách bên trái.
- **Đã quan sát:** chart TradingView nhúng chiếm phần lớn màn hình, có toolbar và khung thông tin bên phải; trang được xem hiển thị USD/VND cùng Bollinger Bands.
- **Đã quan sát:** nhãn LIVE của trang ngoài tồn tại đồng thời với trạng thái thị trường đóng cửa trong widget.
- **Chưa xác minh:** độ trễ dữ liệu, độ chính xác giá, quyền truy cập dữ liệu của SH, chức năng tài khoản và hành vi lưu cấu hình.

**Áp dụng đề xuất:** giữ chart rộng và chuyển mã nhanh. Ứng dụng của chúng ta phải tách chất lượng feed với trạng thái phiên; không dùng một chấm xanh để đại diện cho cả hai.

## Simplize: tổ chức nhiều tác vụ đầu tư

Nguồn: [Trang chủ Simplize](https://simplize.vn/).

- **Đã quan sát:** nền đen/charcoal, nút hành động xanh dương, đường và vùng chart chỉ số màu cam.
- **Đã quan sát:** rail biểu tượng bên trái, menu sản phẩm/tìm kiếm ở đầu, dải chỉ số thị trường.
- **Đã quan sát:** chart chỉ số có bộ chọn khoảng thời gian; bảng chỉ số ở cạnh phải; các khối bên dưới về tăng/giảm giá, khối ngoại và ngành.
- **Đã xác nhận liên kết:** [Chart](https://simplize.vn/chart?ticker=VNINDEX), [Bộ lọc](https://simplize.vn/screener), [Danh mục](https://simplize.vn/portfolio).
- **Chưa xác minh:** chức năng sau đăng nhập, thuật toán định giá/bộ lọc, mô hình phân quyền và chi tiết màn hình danh mục sau xác thực.

**Áp dụng đề xuất:** tách nhóm tác vụ thị trường, chart, danh mục, theo dõi và bộ lọc; dùng thẻ số liệu và bảng rõ thứ bậc. Chỉ thêm các khối dữ liệu khi có nguồn đáp ứng.

## Hướng thiết kế của SÓNG

| Quyết định của dự án | Lý do |
| --- | --- |
| Dark-first, charcoal và amber | Phù hợp tác vụ theo dõi chart; tạo một bộ màu riêng, không sao chép nhận diện |
| Sidebar có nhãn, có thể thu gọn | Người mới nhận biết chức năng tốt hơn rail chỉ có biểu tượng |
| Chart + bảng theo dõi cùng vùng làm việc | Chuyển từ nhìn tổng quan sang kiểm tra một mã ít thao tác |
| Danh mục là màn hình nghiệp vụ riêng | Nhập giao dịch và kiểm tra vốn cần không gian, trạng thái và quyền riêng |
| Workspace cá nhân/tổ chức ở app shell | Tránh người dùng nhầm đang xem hoặc sửa dữ liệu của ai |
| Prototype dùng fixture có nhãn DEMO | Xem và thử luồng giao diện trước khi chốt nguồn miễn phí |

Không tái sử dụng logo, nội dung độc quyền, mã nguồn hoặc datafeed của các website tham khảo. Token, cấu trúc component và nội dung mẫu của dự án được xây riêng. Nhận xét về giao diện không chứng minh công nghệ backend hay giấy phép dữ liệu của website.

## Cách agents sử dụng khảo sát

Khi triển khai màn hình, dẫn quyết định trong đặc tả và dùng [design system](../../agents/design/DESIGN_SYSTEM.md). Nếu cần thay bố cục, ghi lý do theo tác vụ người dùng. Chỉ bổ sung một quan sát vào tài liệu này khi có bằng chứng trực tiếp; ghi rõ phần suy luận hoặc đề xuất.
