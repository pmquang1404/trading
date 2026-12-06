# Quality gates cho agents

| Thay đổi | Gate cần có | Bằng chứng |
| --- | --- | --- |
| Docs/skill/config | `npm run check`, skill validator khi sửa skill | Link/file tồn tại, nguồn chuẩn rõ |
| UI/component | check + typecheck + browser viewport và keyboard liên quan | Desktop/mobile, lỗi/empty/missing |
| Adapter/contract | test + check + typecheck; verify:api khi thay provider | Payload thật, mapping/null/timestamp/quota |
| Domain danh mục | Test độc lập Decimal/currency/missing/stale | Ví dụ đối chiếu tiền, không test lại cùng công thức |
| Build/runtime | `npm run build`, HTTP smoke routes bị tác động | Không cần feed thật lúc build |
| Backend tổ chức tương lai | Test API/stream quyền và thu hồi | Không nghiệm thu từ ẩn nút hoặc localStorage |

Check tự động: cấu trúc docs human/agent, links, token khớp, palette contrast, syntax/config, route map, skill frontmatter, không import archive/fixture trong app, không đặt provider URL vào UI. Schema runtime được đối chiếu AJV ở test. Check không chứng minh audit WCAG hoặc bảo mật production.

Chặn khi: mock thành giá thật; null thành0; mất đơn vị/timestamp; score thành xác suất; âm thầm dùng dữ liệu cá nhân ở nhóm; dùng nguồn chưa xác minh như feed được hỗ trợ; báo test/API đạt khi chưa chạy.

Báo PASS/FAIL/NOT RUN/NOT APPLICABLE có bằng chứng. Chọn gate theo tác động, không chạy lại toàn bộ network test cho sửa chữ không ảnh hưởng logic.

Với thay đổi hệ thống, kiểm thêm CURRENT_STATE/CHANGELOG và ADR liên quan đã đồng bộ; entry có ngày và không nhận kết quả lịch sử là gate mới. Riêng module catalog/snapshot VN chạy thêm `npm run test:vn-data` cho opt-in/coalescing/pagination/retention. Docs-only không yêu cầu test/build/network nếu không có thay đổi tương ứng.
