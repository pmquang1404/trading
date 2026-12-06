# Danh mục của tôi — 05/12/2026

## Mục tiêu và hợp đồng

Route `/portfolios/personal` là trang vào của `/`, navigation đặt danh mục trước Market/Charts. Cá nhân đọc tài sản, P&L chưa chốt, vốn, tiền mặt và chất lượng định giá; chọn vị thế xem lịch sử giá1năm + đường giá vốn hiện tại rồi mở workspace kỹ thuật. Số dư version2 lưu browser-local; không có ledger/backend/broker. Không tổng hợp VND/USDT hoặc dựng đường NAV quá khứ từ lượng đang giữ.

Ownership: feature portfolio; components/portfolio; domain/portfolio-overview và tests; config/portfolio/app/navigation/theme; AppShell viewport; tài liệu kiến trúc/human. Dùng Quote/PriceHistoryResponse và costBasisForInstrument, không đổi provider/API. API chỉ nhận ID, không nhận vốn/lượng cá nhân.

## Bố cục và tương tác

Stage vừa main content-box thực: heading/action, chọn nhóm tiền, metrics/coverage, danh sách trái + chart phải; phần phân bổ và chi tiết ở dưới. Tablet/mobile dùng picker dialog, chart nhận phần chiều cao còn lại. Dialog nhập/sửa số dư/tiền mặt và xác nhận bỏ số dư giữ chart nguyên không gian, native Escape/focus return. Chart chọn3m/1y/5y/all, toggle giá vốn, giữ attribution; mã chưa hỗ trợ có trạng thái rõ.

Thêm lượng vào mã có sẵn cộng vào vốn/lượng và ghi nhãn bổ sung; sửa số dư thay toàn bộ lượng/vốn của mã trong cùng đồng tiền, không ghi thành giao dịch mua/bán. Bỏ số dư có xác nhận và undo trong trang. Currency change đóng editor/clear search, không quy đổi. Query symbol ưu tiên chọn vị thế có sẵn; mã được hỗ trợ chưa có vị thế mở bước nhập.

## Tính toán và trạng thái

Decimal cho gộp số dư cùng ID/currency, giá vốn bình quân, tổng vốn, giá trị/P&L và phần trăm. NAV/P&L đầy đủ chỉ khi mọi vị thế có quote cùng currency dùng được. Phần đã định giá được ghi là một phần; tỷ trọng NAV chỉ khi complete và NAV>0, không dùng missing=0. Thiếu timestamp/freshness giữ rõ; UNAVAILABLE không dùng dù payload có giá. Giá cũ vẫn có nhãn.

Loading không chớp số0; storage lỗi không hiển thị NAV như danh mục trống và không ghi đè; empty hướng dẫn nhập/sao lưu; cash-only có tổng tiền thật. Unknown instrument thiếu capability không gọi history. Đường giá vốn là mức hiện tại, không là lịch sử vốn; chart là lịch sử giá tài sản, không phải hiệu suất danh mục. Có giải thích điều chỉnh lịch sử chưa xác minh.

## Acceptance

- Đối chiếu độc lập nhiều lot/currency, giá thiếu/stale/unavailable, cost0, tiền mặt và trọng số; không cộng khác tiền.
- Sửa/undo không nhân đôi số dư, bỏ chỉ đúng mã+currency; không thay storage schema.
- Desktop1366×768/tablet768×1024/mobile390×844/ngang844×390: chart và metrics chính trong stage; picker/form không đẩy canvas, bảng có scroll riêng.
- Bàn phím mở/đóng dialog, form validation, chọn mã/query/currency, empty/missing/error và chart cost line theo scope đã quan sát. Không chèn vị thế mẫu runtime hoặc nhập số dư vào danh mục người dùng để QA; UI có vị thế chỉ kiểm bằng môi trường thử nghiệm được cô lập/cho phép.
- Gates: test/check/typecheck/build/HTTP/browser; kết quả có ngày ở handoff/current state/changelog. Thiết bị thật/ledger/corporate actions/auth là giới hạn cần ghi rõ.

## Điều chỉnh nghiệm thu sau QA

Mobile chỉ hai thẻ NAV/P&L; tiền mặt ở context, vốn trong disclosure/bảng, dialog tổng quan giữ4metrics. Màn hình thấp có NAV/P&L trên nút picker, currency/tổng quan trong dialog. Query giữ symbol công khai khi chọn hoặc lưu mã mới; bỏ selected xóa query. Chỉ badge/typesstock mới dùng CP, không suy chỉ từVND. Kết quả đo và các giới hạn thật xem PORTFOLIO_HOME_HANDOFF.
