# DATA-02 — ứng viên nguồn VNINDEX sau nghiên cứu

Trạng thái23/11/2026: **nghiên cứu hoàn tất, chưa tích hợp runtime**. Người dùng yêu cầu tìm hiểu nguồn miễn phí; không tự mở tài khoản/key hay thay adapter mặc định.

## Kết quả cần giữ

- Bằng chứng kỹ thuật: DNSE chart không key trả200, VNINDEX21 nến1D và90 bản ghi phút lịch sử; SSI21 nến1D. Proof local ignored: artifacts/local/vnindex-research-proof.json. Xem báo cáo người đọc tại docs/human/data/VNINDEX_FREE_API_RESEARCH.md.
- SSI/DNSE OpenAPI chính thức vẫn401 khi không key. Không đồng nhất endpoint chart nội bộ/công khai truy cập được với API có hợp đồng hỗ trợ.
- Giữ runtime VN quote null ở task nghiên cứu này. Chưa sửa config/instruments.ts, market-service hoặc chart capability.

## Phạm vi nếu được giao triển khai tiếp

Skill: trading-data; thêm trading-ui/trading-portfolio khi chạm consumer/định giá. Đọc DATA_CONTRACTS, schema và báo cáo nghiên cứu.

Ownership dự kiến: config/market-data.ts, config/features.ts, config/instruments.ts, lib/server/providers/dnse-chart.ts (mới), lib/server/market-service.ts, candles route, domain normalization và tests. Sửa shared contracts/schema/consumer đồng bộ nếu cần. Không thay token/shell/watchlist storage.

- Adapter thử nghiệm opt-in, mặc định tắt theo quy tắc nguồn chưa công bố hợp đồng; có kill switch. Phương án chính thức là SSI chỉ đọc khi có key/quyền phù hợp. Chưa tự gán quyền tổ chức.
- Mapping đầy đủ HOSE:VNINDEX -> index/VNINDEX/POINT; SSI -> stock/SSI và đơn vị giá phải kiểm tra. Không dùng resolution Binance trực tiếp.
- Dữ liệu phút lấy lịch sử, không là stream đã đo. Bắt đầu daily closed/EOD; phải kiểm chứng trong phiên trước nhãn realtime.
- Daily t=09:00 VN là bar start; xử lý closeTime theo phiên/lịch giao dịch thay vìUTC24h. Quote asOf không là receivedAt hoặc timestamp bắt đầu bar.
- nextTime có trong payload; xác minh paging, limit, khoảng nghỉ và duplicate. Chưa đo quota hay độ phủ lịch sử xa.
- Candle.quoteVolume hiện bắt buộc string nhưng nguồn không cung cấp turnover. Không tạo trường bằng close×volume; quyết định contract nullable và cập nhật producer/consumer/test nếu cần. Các cột index volume cần xác minh ý nghĩa/đơn vị, không gán là volume của một cổ phiếu.
- Server fetch/cache/coalesce/backoff, không scrape iframe, không gọi upstream từ UI, không mock fallback. API app không dùng làm đầu vào widget TradingView bị giới hạn HOSE.

## Acceptance khi tích hợp

| Scenario | Kết quả |
| --- | --- |
| Adapter chưa bật | Không tự gọi endpoint, runtime giữ trạng thái thiếu thật |
| Bật local research | Chart API VNINDEX hiển thị nến thật, nguồn/đơn vị/nhãn đóng phiên đúng |
| Bar đang chạy | Không đi vào score/EMA ngày đóng |
| 429/timeout | Backoff, giữ stale có hạn hoặc unavailable; không giá0/fixture |
| SSI unit chưa xác nhận | Chưa dùng để NAV/cost overlay |
| Không có quote realtime | Không đặt LIVE chỉ vì polling hoặc có nến phút lịch sử |
| Đổi provider | Thay mapping/config rõ ràng, không trộn feed của nến và danh mục âm thầm |

Gate triển khai: check/typecheck, meaningful normalization/fixture tests, verify mạng scope nhỏ, build và browser chart API. Không áp dụng build/UI tests cho lượt chỉ nghiên cứu này.

## Tiếp nối đã được người dùng yêu cầu

Sau nghiên cứu, người dùng yêu cầu tích hợp và mở rộng SSI/VCI/FPT/VNINDEX. Trạng thái runtime hiện tại xem docs/agents/architecture/CHART_DATA_INTEGRATION.md; các giới hạn phạm vi chưa tích hợp ở phần đầu là lịch sử task nghiên cứu.
