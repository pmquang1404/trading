# Review v0.2 — kết quả kiểm chứng

Phạm vi: Next runtime, ranh giới config/docs/skills, public provider, chart, filter và danh mục local. Chưa nghiệm thu tổ chức, streaming tick hoặc thương mại.

## Finding đã xử lý

| Mức | Finding có bằng chứng | Thay đổi |
| --- | --- | --- |
| Major | Retry-After tính từ đầu request và response đồng thời có thể rút ngắn ban | http.ts tính từ lúc nhận, giữ cooldown dài nhất; test clock/fetch đồng thời |
| Major | Client giữ giá/signals vô hạn khi mất kết nối | snapshot-freshness.ts xóa analytics, hết hạn giá từ receivedAt; test stale → unavailable |
| Major | Chuyển query từ widget crypto sang mã VN vẫn giữ tab bị disable | ChartScreen derives effectiveView theo capability; browser BTC widget → FPT đã kiểm tra |
| Major | Response cache cập nhật context trước consumer hydrate, metric server0/0/client6/6 | Suspense bao provider và consumer; tải lại mobile/desktop không còn lỗi này |
| Minor | autoSize cùng explicit resize tạo warning | Chỉ dùng autoSize của thư viện; console sau reload không còn warning resize |
| Minor | smooth-scroll toàn trang tạo warning đổi route | Bỏ smooth-scroll; không cần cuộn mượt trong workspace |
| Minor | Tên field/reason chứa chu kỳ cố định dù chỉnh config | Signal dùng trường generic và periods; reason/warm-up theo config |

## Gate

PASS: check cấu trúc/liên kết/schema/token, typecheck, 11 unit test, build, 4 skill validators, gọi Binance thật, API route production, browser các luồng trong [handoff](NEXT_API_HANDOFF.md).

HTTP smoke ban đầu kỳ vọng ID động không tồn tại luôn trả404 đã không đạt. Đối chiếu docs Next phiên bản cài cho thấy response streaming có thể giữ200. Đã sửa tiêu chí kiểm tra thành not-found UI + robots noindex; cả portfolio/watchlist ID lạ đạt. API invalid instrument/interval vẫn trả400.

Giới hạn: chưa chạy audit accessibility đầy đủ, toàn bộ browser, kiểm thử tải hay kiểm thử phân quyền backend. Cảnh báo do extension sửa body đã được ghi riêng trong handoff; không che hydration toàn cục. Không kết luận sẵn sàng production thương mại từ các gate local này.
