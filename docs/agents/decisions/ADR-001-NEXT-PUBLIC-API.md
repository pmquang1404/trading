# ADR-001 — Next.js và API công khai

Ngày 22/11/2026. Trạng thái: áp dụng.

Bổ sung bởi [ADR-002](ADR-002-VN-CATALOG-TRADING.md) đối với nguồn VN website thử nghiệm đã tích hợp. Các câu về VN unavailable bên dưới giữ bối cảnh ngày22/11, không phải trạng thái hiện tại; xem [CURRENT_STATE](../CURRENT_STATE.md).

## Bối cảnh

Người dùng yêu cầu tách human/agent docs, hướng dẫn custom, cấu hình kiến trúc rõ file, Next.js và API thay mock. Người dùng chưa có SSI/DNSE key, ưu tiên public miễn phí.

## Quyết định

- App Router + TypeScript ở `apps/web`, page mỏng ghép feature; giữ theme đã duyệt.
- Next API routes làm BFF; provider/HTTP/cache/service riêng. Component không gọi upstream.
- Binance market-data-only đã gọi thật. VN riêng với UNAVAILABLE; không dùng endpoint nội bộ chưa được hỗ trợ hoặc đổi mã VN sang crypto.
- Không import fixture/archive vào runtime. Test có response thu thật và dữ liệu ca biên riêng.
- Danh mục local do người dùng nhập; chưa có backend/auth/nhóm. FastAPI/PostgreSQL là hướng tiếp theo khi cần ledger/analytics bền vững.
- Config tập trung; human/agent docs có root và mục lục riêng.

## Hệ quả

Có dữ liệu thật để kiểm chứng UX/API; giá VN vẫn chờ nguồn phù hợp. Polling/cache theo process không là hạ tầng stream đa instance. Provider VN mới cần kiểm chứng đơn vị/corporate actions/quota/quyền. Tổ chức cần auth/ownership server trước khi mở; localStorage không đáp ứng. Thay ranh giới/provider tiếp theo cần ADR và test liên quan.
