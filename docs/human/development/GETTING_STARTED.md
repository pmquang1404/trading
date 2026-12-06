# Bắt đầu với SÓNG

Tài liệu đầy đủ đã được tách theo vai trò để dễ đọc và cập nhật:

| Bạn là ai? | Bắt đầu ở đâu? |
| --- | --- |
| Người lần đầu nhận source/cài Node/Git | [Cài đặt từ Git từng bước](INSTALL_FROM_GIT.md) |
| Người muốn dùng app, không sửa code | [Manual sử dụng](../usage/USER_MANUAL.md) |
| Developer/vận hành nhận bàn giao | [Phát triển và triển khai](DEVELOPER_OPERATIONS.md) |

## Tóm tắt local

Chạy ở gốc repository, Node đáp ứng engines >=20.9.0 và dùng LTS còn hỗ trợ:

```sh
npm ci
```

Tạo `apps/web/.env.local` từ `.env.example` nếu chưa có; không ghi đè env cũ. Bật `DNSE_EXPERIMENTAL_ENABLED=true` để thử10 mã Việt Nam, `CAFEF_EXPERIMENTAL_ENABLED=true` để thử định giá VNINDEX. Dầu không bắt buộc key vì có nguồn XLS EIA chính thức.

```sh
npm run dev
```

Mở `http://127.0.0.1:3000/market`. Danh mục/watchlist ban đầu trống, lưu local theo origin. Không cần database cho bản cá nhân hiện tại.

## Các trang chính

- `/market`: tổng quan, mặc định1 năm, danh sách và tóm tắt phiên.
- `/charts`: chọn nhóm Việt Nam/Mỹ/Forex/Coin/Hàng hóa/Yêu thích; chart VN dùng API nội bộ.
- `/portfolios/personal`: số dư đầu kỳ, tiền mặt và giá vốn VND/USDT.
- `/watchlists/personal`: tạo/đổi nhóm, sắp thứ tự, mở chart.
- `/screener`: lọc trên đúng universe đang có dữ liệu.
- `/docs`: guide người dùng/dev/agents và kiểm tra kết nối.
- `/settings`: dữ liệu cá nhân và lối vào tài liệu.
- `/workspace`: giới thiệu khả năng tổ chức chưa triển khai.
- `/dev/ui`: thư viện UI chỉ development.

Các lệnh kiểm tra/build/start, cách khắc phục lỗi, cổng khác và triển khai production nằm trong guide đầy đủ; không coi các trang mô tả capability là backend đã hoạt động.
