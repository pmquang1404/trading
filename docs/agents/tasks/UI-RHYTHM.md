# Task UI-RHYTHM — 05/12/2026

Người dùng cần tiêu đề/thông tin có khoảng cách và thứ bậc rõ trên các trang, ưu tiên UX. Agent tích hợp chính; không chạy song song.

Ownership: theme/rhythm tokens, CSS nguồn foundation/application, shared heading, Market/Chart/Portfolio identity markup, Watchlist management disclosure, Settings/Workspace/Docs presentation, chart-engine tooltip spacing/locale. Không sửa provider, phép tính tiền, contracts hoặc localStorage. Phụ thuộc viewport-shell thực; giữ chart trong màn hình, metadata thiếu/cũ/đơn vị/thời điểm và attribution.

Đọc trading-ui/review, CURRENT_STATE/CHANGELOG, DESIGN_SYSTEM/UI_ARCHITECTURE. Acceptance: page/panel/instrument headings phân cấp, label/value không dính, action tách khỏi title, tên dài wrap/truncate có tên đầy đủ; management ít dùng mở khi cần. Desktop/tablet/mobile/short core canvas>0 và bottom trong viewport; nonchart page không overflow ngang. Dialog keyboard, loading/empty/lỗi được giữ. Native Pro tooltip có khoảng label/value, build từ source.

Gates: tokens/chart:build/check/typecheck/build + browser trên các route. Không tạo unit test sao chép CSS, không gọi audit upstream toàn bộ cho UI. Bàn giao theo template, cập nhật design/architecture/current/changelog/human guide; không suy screenshot thành thiết bị thật/audit mọi tool.
