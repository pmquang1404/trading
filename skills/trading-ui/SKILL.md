---
name: trading-ui
description: "Xây hoặc sửa màn hình, component và tương tác của web app SÓNG theo design system dự án. Dùng cho công việc giao diện, không thay thế quy tắc sổ giao dịch hay adapter dữ liệu."
---

# Trading UI

Các đường dẫn dưới đây tính từ thư mục gốc dự án. Đây là skill lưu cùng repository; đọc theo chỉ dẫn trong `AGENTS.md`, không giả định đã được cài vào môi trường agent.

## Ngữ cảnh cần đọc

- Đọc `docs/agents/design/DESIGN_SYSTEM.md` và `docs/agents/architecture/UI_ARCHITECTURE.md` trước khi tạo màn hình/component mới.
- Khi hiển thị giá, danh mục hoặc filter, đọc `docs/agents/architecture/DATA_CONTRACTS.md` và các kiểu liên quan trong `contracts/domain.ts`.
- Dùng `docs/agents/templates/screen-spec.md` khi thêm một màn hình hoặc thay đổi luồng đáng kể. Sửa nhỏ trong component có thể ghi tiêu chí trực tiếp trong task.

## Quyết định khi triển khai

- SÓNG là tên tạm của dự án. Giao diện dùng nền tối, chart làm trọng tâm và accent amber. Dùng semantic token từ `config/theme/tokens.json`; không tự rải mã màu trong component/CSS ngoài đầu ra token được sinh.
- Tái sử dụng app shell, component dữ liệu và trạng thái theo kiến trúc; một màn hình không tạo bản sao navigation, formatter tiền hoặc badge nguồn.
- App hiện tại là Next.js/TypeScript ở `apps/web/`. `archive/` chỉ là lịch sử, không import vào app. Mẫu component ở `/dev/ui` chỉ trong development; không dùng mẫu để lấp dữ liệu thị trường.
- Chart TradingView nhúng và chart phân tích tự cấp dữ liệu có luồng riêng. Giữ attribution và không đọc iframe để lấy giá, volume hoặc tín hiệu cho ứng dụng.
- Runtime không có mock fallback. Hiển thị độ mới của feed, source/asOf và phiên OPEN/CLOSED/UNKNOWN; nếu có fixture trong test/lab phải ghi rõ phạm vi mẫu. Không gắn LIVE vì đồng hồ hoặc animation đang chạy.
- Giá, số lượng hay volume không có dữ liệu hiển thị dấu thiếu và giải thích; không thay `null` bằng 0. Điểm kỹ thuật không được đặt nhãn xác suất.
- Chuỗi tiền/số lượng dùng formatter chung tại ranh giới hiển thị. Giữ nguyên giá trị decimal trong hợp đồng; không tự tính lại sổ giao dịch bằng JavaScript Number trong component.
- Biểu đạt tăng/giảm bằng dấu và chữ hoặc biểu tượng có tên; màu không phải tín hiệu duy nhất. Body tối thiểu 16px, nhãn công việc tối thiểu 14px theo design system.
- Hành vi chọn mã đồng bộ watchlist, header và chart. Giữ filter và mã trên route/query khi đặc tả yêu cầu; không reset ngầm khi chuyển panel.

## Cách hoàn thành công việc

Chốt màn hình/component và file được phép sửa từ task. Dùng `config/navigation.ts`, `config/app.ts`, `config/market-data.ts` và `config/theme/tokens.json` thay vì duplicate constants. Đọc hướng dẫn custom tại `docs/human/development/CUSTOMIZATION.md` khi cần mẫu dev. Nếu thay đổi contract hoặc token dùng chung, phối hợp với chủ sở hữu thay vì ghi đè công việc đang diễn ra. Đọc gates phù hợp tại `docs/agents/QUALITY_GATES.md`.

Với thay đổi hiển thị đáng kể, kiểm tra desktop, tablet, mobile; bàn phím/focus; loading, empty, lỗi, thiếu giá và dữ liệu cũ theo phạm vi màn hình. Dùng browser QA khi môi trường có công cụ; nếu không, báo rõ phần chưa quan sát, không mô tả ảnh chụp hoặc kết quả chưa có.

Bàn giao danh sách file, hành vi đã thay đổi, bằng chứng kiểm tra và giới hạn còn lại theo `docs/agents/templates/handoff.md`. Việc hoàn thành giao diện local không bao gồm quyền triển khai website hoặc nối dữ liệu trả phí.
