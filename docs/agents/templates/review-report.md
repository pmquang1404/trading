# Review report

## Phạm vi

- Task / patch / file đã đọc: (định danh và đường dẫn).
- Hành vi cần nghiệm thu: (acceptance liên quan).
- Skill/gates áp dụng: (UI/data/ledger/quyền; ghi lý do nếu bỏ một gate liên quan).
- Môi trường và dữ liệu: (prototype demo hoặc backend thực, fixture/provider).

## Kết quả

Kết luận: (đạt trong phạm vi kiểm tra / cần sửa / chưa đủ bằng chứng). Không dùng kết luận này để suy ra đã sẵn sàng production nếu chưa đánh giá production.

| Mức | File/vị trí | Cách tái hiện | Mong đợi / thực tế | Tác động và hướng sửa |
| --- | --- | --- | --- | --- |
| (blocker/major/minor) | (đường dẫn:dòng) | (Dữ liệu + thao tác) | (Hai kết quả cụ thể) | (Ảnh hưởng người dùng) |

Nếu không có finding, bỏ dòng mẫu và ghi “Không phát hiện lỗi trong phạm vi đã kiểm tra”, kèm giới hạn bên dưới. Đề xuất theo sở thích trình bày tách khỏi lỗi ảnh hưởng acceptance.

## Bằng chứng đã có

| Kiểm tra | Lệnh hoặc thao tác thực sự đã chạy | Kết quả | Artifact nếu có |
| --- | --- | --- | --- |
| (Tên kiểm tra) | (Không ghi lệnh dự kiến thành đã chạy) | (Pass/fail và quan sát) | (Đường dẫn) |

## Chưa kiểm tra / giả định

- (Ví dụ: chưa có backend nên chưa xác minh phân quyền; đổi workspace demo không phải bằng chứng bảo mật).
- (Ví dụ: chưa truy cập được provider; chỉ kiểm tra fixture).
- (Ví dụ: chưa có browser QA; không xác nhận layout bằng kiểm tra tĩnh).

## Bàn giao

- File đã sửa trong quá trình review, nếu được giao sửa: (đường dẫn).
- Điểm cần agent chủ sở hữu xử lý: (finding ID và module).
- Kiểm tra cần chạy lại sau sửa: (chỉ những kiểm tra bị tác động).
