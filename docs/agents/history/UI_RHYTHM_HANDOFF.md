# Bàn giao khoảng cách và thứ bậc UI — 05/12/2026

## Kết quả công việc

- Task: [UI-RHYTHM](../tasks/UI-RHYTHM.md), chế độ cá nhân/local.
- Rà soát Market, Charts, Portfolio, Watchlists, Screener, Settings, Workspace và Docs. Tiêu đề trang, khối và mã có cấp chữ riêng; tên tài sản không nối sát ticker; nhãn/giá trị/nút có khoảng đệm. Đoạn giải thích16px cả mobile.
- `config/theme/tokens.json` giữ nhóm `rhythm` và font workspace/mobile; `InstrumentHeading` dùng chung Market/Chart/Portfolio, `PageHeading` có vùng copy riêng. CSS nguồn foundation/application tạo nhịp đọc, không sửa CSS sinh.
- Market tab mobile có nhãn ngắn, Portfolio nút Thêm gọn với aria-label đầy đủ. Chart giữ flex theo chiều cao còn lại; không đổi mặc định1năm hay giới hạn lịch sử.
- Watchlist quản lý tạo/đổi tên/xóa trong native details mặc định đóng; picker và xem mã vẫn trực tiếp. Settings cân cột, Docs phân tầng card, Workspace mô tả tính năng chưa mở rõ hơn. Không giả lập cộng tác/quyền.
- Pro source `frame.ts`/`locale.ts` thêm margin từ token và dấu phân cách OHLC; build asset bằng script, giữ attribution.

## Hợp đồng và phối hợp

Không đổi upstream/APIshape, đơn vị/timestamp/freshness, tính tiền/NAV, env, storageversion hoặc preferences schema. Không thêm mock/runtime fixture, migration, broker hay backend tổ chức. Vốn vẫn local, không thêm request chứa dữ liệu danh mục.

Điểm custom: `config/theme/tokens.json`, `config/market-overview.ts`, `config/architecture.json.uiRhythm`, `components/ui/InstrumentHeading.tsx` và source CSS. Agent tiếp theo dùng primitive/token thay vì đặt cỡ chữ và khoảng cách riêng từng màn hình; đo lại viewport sau khi tăng nội dung header.

## Ghi nhận hệ thống

- [CHANGELOG](../CHANGELOG.md): mục05/12 “Khoảng cách và thứ bậc giao diện”. [CURRENT_STATE](../CURRENT_STATE.md) có trạng thái/kiểm chứng mới.
- [Design system](../design/DESIGN_SYSTEM.md), [UI architecture](../architecture/UI_ARCHITECTURE.md), [human customization](../../human/development/CUSTOMIZATION.md), module map và AGENTS đã đồng bộ.
- ADR mới: không áp dụng, không thay provider hoặc ranh giới. Không commit/push/deploy trong đợt này.

## Kiểm chứng thực tế

| Kiểm tra ngày05/12 | Kết quả |
| --- | --- |
| `npm run check` | PASS, cấu trúc/link/config/import boundaries |
| `npm run typecheck` | PASS |
| `npm test` | PASS,76test hiện có; không viết test sao chép CSS |
| `npm run build` | PASS, gồm tokens và chart asset |
| Browser8trang | Desktop1366×768 và mobile390×844: không tràn ngang, heading nhìn được; đoạn giải thích16px |
| Bàn phím/form | Escape đóng form, focus về nút sửa; Enter mở/đóng quản lý watchlist |

Đo3trang chính sau khi UI ổn định, scrollTop ban đầu0. Dưới đây là chiều cao và tọa độ đáy canvas/iframe, đơn vị CSSpx; không phải riêng diện tích nến vì còn trục/toolbar/attribution.

| Viewport | Market cao / đáy | Portfolio cao / đáy | Pro iframe cao / đáy |
| --- | --- | --- | --- |
| 360×800 | 121,5 /717,5 | 103,6 /714 | 399,9 /664,5 |
| 390×844 | 165,5 /761,5 | 171,1 /758 | 443,9 /708,5 |
| 768×1024 | 330,1 /937,5 | 268,6 /934 | 595,9 /876,5 |
| 1366×768 | 186,6 /681,5 | 160,8 /678 | 390,9 /620,5 |
| 844×390 | 102,5 /317 | 95,2 /333 | 136,5 /291 |

Tất cả không page overflow ngang, chart đáy trong viewport; technical main clientHeight=scrollHeight. Màn hình ngang thấp còn ít diện tích chi tiết, không coi là tương đương desktop rộng.

Browser dùng production origin3143 riêng so với người dùng3000. Đã nhập một số dư giả định bằng UI chỉ để kiểm tra form/đường vốn, rồi xóa và reload xác nhận danh mục rỗng; không seed vào app. Có quan sát loading/empty/missing/dữ liệu thật và nhãn trạng thái, nhưng không audit nguồn/latency/quota. Bằng chứng đo local `artifacts/local/ui-rhythm-2026-12-05.json` ignored, có thể không có sau clone; kết quả trước05/12 giữ ngày riêng.

## Giới hạn và tiếp nhận

Chưa QA thiết bị vật lý, bàn phím ảo, zoom200%, toàn bộ drawings/indicators/exports hoặc thao tác thoát fullscreen. Chưa có kiểm chứng realtime/quota mới. Không có lỗi chặn trong phạm vi layout đã đo; không suy kết luận này thành nghiệm thu mọi tính năng app. Dịch vụ thử3143 được dừng sau smoke; không dừng devserver3000 của người dùng.
