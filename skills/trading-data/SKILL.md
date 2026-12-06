---
name: trading-data
description: "Tích hợp, chuẩn hóa và kiểm tra feed thị trường hoặc bộ lọc cổ phiếu cho SÓNG. Dùng khi thay nguồn, mapping mã, chất lượng giá, chỉ báo hoặc ngữ nghĩa filter; không dùng cho ghi sổ danh mục."
---

# Trading Data

Đường dẫn tính từ gốc repository. Đọc `docs/agents/architecture/DATA_CONTRACTS.md`, `contracts/market-data.schema.json` và các kiểu liên quan trong `contracts/domain.ts`; các file này là điểm phối hợp với giao diện.

## Chọn nguồn và chuẩn hóa

- Ưu tiên nguồn miễn phí đáp ứng đúng chức năng và phạm vi cá nhân/pilot tổ chức. Ghi endpoint chính thức, quyền truy cập, quyền hiển thị/lưu/chia sẻ, quota và ngày kiểm chứng trong `docs/agents/templates/data-adapter.md`.
- Nếu quyền hoặc khả năng realtime chưa xác minh, ghi chưa xác minh và để tính năng tương ứng chưa khả dụng. Không suy từ truy cập công khai, gói cá nhân hoặc đợt thử miễn phí sang quyền phân phối cho tổ chức/thương mại.
- Không lấy feed từ iframe TradingView hay endpoint không được nguồn hỗ trợ làm mặc định vận hành. Không lấy dữ liệu từ website tham khảo để giả làm feed đã tích hợp.
- Mã tài sản phải có sàn/thị trường và cặp tiền khi áp dụng. Ticker đơn lẻ không đủ; mapping sang TradingView và sang provider là hai mapping riêng.
- Giá và số lượng dùng decimal string hoặc `null` theo contract; giữ currency, đơn vị volume, nguồn và timestamp. Không mặc định USDT=USD hoặc volume IEX là toàn thị trường Mỹ.
- `asOf` là thời gian sự kiện từ nguồn; `receivedAt` là thời gian hệ thống nhận. Lưu ISO UTC. Không đổi `asOf` thành thời điểm polling để làm giá trông mới hơn.
- Tách `mode` demo/live, freshness LIVE/DELAYED/EOD/STALE/UNAVAILABLE và session OPEN/CLOSED/UNKNOWN. Thiếu giá không đồng nghĩa bằng 0; đóng cửa không tự động là lỗi feed.
- Với chỉ báo, dùng nến đã đóng và đủ warm-up; trả trạng thái thiếu khi chưa đủ mẫu. Phân biệt dữ liệu provisional nếu đặc tả cho hiển thị nến chưa đóng.
- Quote turnover từ nguồn ưu tiên hơn `close × volume`; nếu chỉ có xấp xỉ, ghi rõ. Điểm quy tắc kỹ thuật không phải xác suất dự báo.

## Bộ lọc thị trường

Định nghĩa từng trường với đơn vị, toán tử, khoảng hợp lệ và quy tắc `null`. Không đưa bản ghi thiếu dữ liệu vào kết quả của điều kiện số bằng cách coi là 0. Nêu rõ universe và thời điểm dữ liệu của kết quả; danh sách demo không phải sàng lọc toàn thị trường.

Filter hiển thị và filter lưu trong URL/preset phải có cùng nghĩa. Điều kiện khoảng có hai đầu phải thỏa min ≤ max; kết hợp AND/OR theo contract, không tự đổi. RVOL trong phiên phải so cùng thời điểm, không so volume nửa phiên với trung bình cả ngày.

## Bằng chứng hoàn thành

Theo `docs/agents/QUALITY_GATES.md`, kiểm tra tối thiểu các tình huống bị tác động: mapping trùng ticker, giá thiếu, event đến trễ/trùng, 429, mất kết nối và khôi phục nến; hoặc biên filter, `null`, reset và preset đối với screener. Dùng fixture có nguồn gốc demo rõ ràng cho kiểm tra local.

Khi thay schema, cập nhật kiểu và consumer trong phạm vi task hoặc bàn giao thay đổi tương thích cho chủ sở hữu; không tuyên bố tích hợp hoạt động khi mới viết adapter chưa gọi thử. Báo quota/độ mới đã đo và phần chỉ là thiết kế. Không đưa API key vào code, fixture, log hay báo cáo.
