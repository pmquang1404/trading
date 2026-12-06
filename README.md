# SÓNG — không gian đầu tư

Web app Next.js + TypeScript để theo dõi thị trường, phân tích biểu đồ và quản lý số dư đầu kỳ cá nhân. Danh mục/watchlist lưu trên trình duyệt; chưa có đăng nhập, broker sync hoặc đặt lệnh.

## Chọn tài liệu theo nhu cầu

| Bạn cần | Tài liệu |
| --- | --- |
| Đưa source lên Git, clone và cài trên máy mới | [Cài đặt từ Git — từng bước](docs/human/development/INSTALL_FROM_GIT.md) |
| Học sử dụng từ đầu, đọc số liệu, watchlist, chart và danh mục | [Manual sử dụng chi tiết](docs/human/usage/USER_MANUAL.md) |
| Sửa code, cấu hình, CI, hosting Node và vận hành | [Guide developer và vận hành](docs/human/development/DEVELOPER_OPERATIONS.md) |
| Đọc thêm hướng dẫn theo chức năng | [Mục lục người dùng/developer](docs/human/README.md) |
| Làm việc bằng agents | [AGENTS.md](AGENTS.md) và [mục lục agents](docs/agents/README.md) |

## Chạy nhanh sau khi clone

Yêu cầu Git, Node.js đáp ứng engines >=20.9.0 và npm. Dùng nhánh Node LTS còn hỗ trợ, kiểm tra theo guide cài đặt. Chạy từ thư mục gốc chứa package-lock.json:

```sh
npm ci
```

Tạo `apps/web/.env.local` từ [mẫu](apps/web/.env.example) nếu chưa có. Để thử dữ liệu Việt Nam và định giá VNINDEX, người chạy có thể bật:

```dotenv
DNSE_EXPERIMENTAL_ENABLED=true
CAFEF_EXPERIMENTAL_ENABLED=true
```

Mẫu repository để hai nguồn thử nghiệm ở false. Không chép đè env đang có hoặc commit secret.

```sh
npm run dev
```

Mở [Thị trường](http://127.0.0.1:3000/market). Script gốc tự sinh token và bundle chart; không cần commit bundle sinh hoặc cài database cho phiên bản cá nhân. Production local: `npm run build` rồi `npm start` khi cổng3000 rảnh. Hướng dẫn Windows, cổng khác, env, cập nhật và deploy có trong guide cài đặt/vận hành.

## Dữ liệu hiện có

- Việt Nam: VNINDEX, SSI, VCI, FPT, HPG, MWG, VCB, PVS, VNM, ACV qua DNSE thử nghiệm opt-in; dùng biểu đồ nội bộ, không tự chuyển widget. Không cam kết toàn thị trường/tick realtime.
- Crypto: BTC/ETH/SOL/BNB/XRP/ADA spot Binance, cặp USDT.
- Vàng: giá hiện tại và chart tham chiếu; API lịch sử có key chưa nối.
- Dầu WTI/Brent: giá/lịch sử EIA theo ngày. Không key thì dùng XLS công khai; key riêng là tùy chọn cho REST API.
- Dow: chưa có API giá chỉ số gốc; US30 CFD chỉ là chart tham chiếu có nhãn.
- Cổ phiếu Mỹ/Forex mới có chart mapping, chưa có quote API để định giá danh mục.
- P/E/P/B/vốn hóa VNINDEX: CafeF thử nghiệm opt-in, phương pháp/thời gian chốt hệ số còn chưa rõ.

Trang tổng quan mặc định **1 năm**, vẫn có Toàn bộ. Dữ liệu thiếu giữ trạng thái thiếu, không có mock fallback. Xem [catalog nguồn](docs/agents/architecture/DATA_SOURCES.md) và [giải thích dữ liệu](docs/human/data/GLOBAL_MARKET_DATA.md).

## Kiểm tra dự án

```sh
npm run check
npm run typecheck
npm test
npm run build
```

Kiểm mạng thật tách riêng: `npm run verify:api`, `npm run verify:vn`, `npm run verify:vnindex`. Lệnh VN cần env local/flag theo guide. Bằng chứng local không push Git. Test/build không chứng minh browser đã được kiểm tra.

Source chính ở `apps/web`, cấu hình ở `config`, contract ở `contracts`. Tài liệu người dùng và developer ở `docs/human`; kiến trúc/quy trình agents ở `docs/agents`, skills ở `skills`. `archive` không phải ứng dụng đang chạy.

**Đẩy code lên Git chưa làm app chạy online.** App cần Next server/API, không phù hợp chỉ upload HTML lên static hosting. Danh mục lưu theo browser origin; đổi domain/cổng hoặc thiết bị không tự đồng bộ dữ liệu.
