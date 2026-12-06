# Bàn giao nhóm Việt Nam và lịch sử ngày

23/11/2026. Người dùng xác nhận bản VN-Index trước chạy được, yêu cầu nhóm SSI/VCI/FPT/VNINDEX, chart từ quá khứ đến hiện tại và tài liệu endpoint/framework/cách dùng.

## Thay đổi

- Cột trái nhóm Việt Nam theo đúng4 mã; market table scope4 mã, metadata cũ giữ để không làm hỏng storage. Thêm VCI. Default API1D, full source history, presets1N/5N/all;1m recent vẫn có.
- Mapping DNSE index/stock và hệ số1000VND/1POINT ở config. Cache theo mã/khung, quote lỗi một mã giữ stale có hạn hoặc thiếu, không che các mã khỏe. Không sửa danh mục người dùng.
- Daily query from0, không cap300. Nến OHLC invalid được loại và disclosure omittedBars/omittedDates; không dựng dữ liệu. Array/timestamp structural invalid vẫn fail, minute strict.
- Generic MarketFeedMonitor theo mã, nhật ký riêng. Lịch sử chưa xác minh adjusted/unadjusted, firstAvailable không là listingDate.
- Human docs: docs/human/data/DNSE_TRADINGVIEW_GUIDE.md. Agent architecture: docs/agents/architecture/CHART_DATA_INTEGRATION.md, config/architecture.json và contract docs cập nhật. Root AGENTS đã chỉ nguồn chuẩn.

## Bằng chứng

- PASS check, typecheck,27 tests offline; production build.
- PASS verify:vn + Next API cổng3000: SSI3663 nến từ20/03/2012; VCI2341 từ07/07/2017; FPT3663 từ20/03/2012; VNINDEX6341 từ28/07/2000. Nến ngày cuối23/11/2026 khi kiểm tra. Nguồn bỏ1/2/1/29 nến OHLC sai có metadata.
- Query SSI/FPT trước20/03/2012 trả mảng rỗng. Không hứa lịch sử trước phạm vi này.
- Quote thực chuẩn hóa: SSI19750VND, VCI18800VND, FPT46850VND, VNINDEX1697.14POINT tại thời điểm kiểm tra; không coi là giá hiện tại sau đó. HTTP provider statusok, source timestamps giữ nguyên.
- Proof ignored ở artifacts/local/dnse-full/proof.json và vn-market-integration-proof.json. Fixture đầy đủ SSI/VNINDEX và trích đoạn VCI/FPT chỉ ở tests.
- Server3000 là tiến trình có sẵn của người dùng, không dừng. Không đăng ký tài khoản, cấp key hay deploy.

Browser QA ghi bổ sung sau khi quan sát nếu CUA được phép hoạt động ở lượt này.
