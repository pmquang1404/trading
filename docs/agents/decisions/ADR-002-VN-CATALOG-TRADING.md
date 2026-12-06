# ADR-002 — Catalog VN và bản tin stock độc lập

Implementation đã được người dùng yêu cầu và triển khai **27/11/2026**; quyết định được ghi lại **05/12/2026**. Trạng thái: áp dụng cho nguồn website thử nghiệm opt-in, chưa là xác nhận quyền/SLA production.

Bổ sung [ADR-001](ADR-001-NEXT-PUBLIC-API.md): giữ Next.js/BFF, không mock, quyền backend và config tập trung; thay thế giả định lịch sử “VN chỉ unavailable” đối với các capability thử nghiệm đã nối. Không thay giới hạn của broker API có xác thực.

## Bối cảnh

Người dùng ưu tiên nguồn miễn phí, muốn tìm nhiều mã và xem dữ liệu/volume. API instruments chính thức cần key, nhưng đọc client DNSE tìm thấy catalog website không key và GraphQL snapshot stock. CafeF đọc được snapshot nhưng có lúc503 và LastTradeDate không hợp lệ. Danh mục tra cứu rộng không đồng nghĩa mọi mã đã có chart/NAV.

## Quyết định đã áp dụng

- Catalog đi qua `/api/instruments`, server tải đủ trang rồi chuẩn hóa STOCK listed HOSE/HNX/UPCOM, giới hạn bytes/hàng/trang, từ chối thiếu trang hoặc ID stock trùng. Metadata và capability chart tách riêng.
- Bản tin qua `/api/market/trading`, contract StockTradingResponse tách Quote/Candle/valuation. Mã phải được xác nhận từ cấu hình hoặc catalog. GraphQL chỉ là query do server dựng, không nhận query/URL upstream tùy ý từ client.
- Nguồn snapshot chọn tường minh bằng VN_TRADING_SOURCE=dnse|cafef, mặc địnhdnse; lỗi không tự đổi nguồn. Flag thử nghiệm mặc địnhfalse trong envexample.
- Giá stock×1000VND. DNSE website GraphQL **board2** volume×10CP đã đối chiếu; CafeFVolumeCP giữ nguyên. Quy tắc này không áp cho chart`v`, stream hoặc officialAPI khác khi chưa xác minh.
- asOf giữ thời điểm nguồn, receivedAt là lúc nhận xong. Timestamp thiếu/năm0001/tương lai thànhnull. Không suy LIVE từ polling, animation hoặc thời gian nhận.
- Snapshot riêng có cache/coalescing/cooldown/retention, không tự ghép vào Quote.volume, RVOL, NAV. UI chỉ xem dữ liệu cùng bản tin; nguồn/API ở Docs.

## Hệ quả và giới hạn

Tra cứu và bản tin stock mở rộng dùng được ở giai đoạn cá nhân khi bật thử nghiệm. Catalog không tự nâng capability chart/watchlist/portfolio; sharedcache/gatewaystream/brokerbackend chưa có. Quota/quyền chia sẻ/SLA/corporateactions vẫn cần xác minh trước phạm vi sử dụng tương ứng.

Metadata và snapshot có thể lỗi độc lập với chart; thiếu dữ liệu phải giữnull hoặc bản cũ có nhãn trong giới hạn, không lấy fixture. Đổi provider hoặc mappingđơnvị sau này cần cập nhật contract/normalizer/tests/docs, ghi ADR tiếp theo nếu thay quyết định; không âm thầm sửa ghi nhận cũ.

## Bằng chứng và nguồn chuẩn

- [Module map](../../../config/architecture.json), [runtime guide](../../human/data/VN_DATA_RUNTIME.md), [data contracts](../architecture/DATA_CONTRACTS.md), [data sources](../architecture/DATA_SOURCES.md).
- Lần27/11: HTTPproduction local, catalog và snapshot3sàn;70domain+1servertest/typecheck/check/buildPASS. BrowserNOT RUN. Xem [changelog](../CHANGELOG.md) và proofignored `artifacts/local/vn-data-integration-2026-11-27.json` nếu có trong checkout.
- Việc ghi ADR ngày05/12 không phải lần gọi lại feed, kiểm chứng giấy phép hoặc triển khai dịch vụ mới.
