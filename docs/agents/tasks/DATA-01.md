# DATA-01 — Dữ liệu công khai không cần khóa

Trạng thái: public crypto đã triển khai và gọi thật; VN chưa có nguồn hợp lệ không cần khóa được xác minh. Người dùng xác nhận chưa có SSI/DNSE credentials.

Đã có Binance market-data-only ticker/time/klines, normalize Zod, cache/coalescing, cooldown Retry-After, nến đóng và score/RVOL. API route của Next trả contract chung. Xem [nguồn đã khảo sát](../../human/data/SOURCES.md).

Không triển khai mặc định các endpoint DNSE cũ chỉ xuất hiện trong code bên thứ ba. Khi có nguồn VN phù hợp, giao adapter task riêng theo template, xác minh quyền/đơn vị/corporate actions/quota và gọi thực tế trước khi mở feed.
