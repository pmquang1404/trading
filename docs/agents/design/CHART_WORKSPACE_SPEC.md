# Chart workspace — UI-05

## Mục tiêu và hợp đồng

- Route `/charts?symbol=...&list=...`: chọn mã/watchlist bên trái và mở TradingView ngay; không cần API quote/history của ứng dụng.
- Cá nhân/pilot local, không auth hoặc đồng bộ đa thiết bị. Giữ schema/storage watchlist và danh mục hiện có.
- File chính: features/charts/ChartScreen, components/market/ChartExplorer, InstrumentChart, TradingViewEmbed, shell/AppShell. Config: chart.ts, instruments.ts, theme/tokens.json, responsive.json.

## Bố cục và tương tác

| Vùng | Hành vi | Responsive |
| --- | --- | --- |
| AppShell | Tái sử dụng navigation/search; thu menu thành rail trên route chart | Mobile dùng menu app có sẵn |
| ChartExplorer | Watchlist, dropdown nhóm, sao, tìm mã, nhóm tài sản từ config | Cột trái sticky desktop/tablet, native modal mobile |
| Chart stage | Mặc định TradingView, tab API khi có history; giữ symbol/list trên URL | Min-width0, chiều cao từ token; widget details chỉ desktop, toolbar dọc từ tablet |
| Details | Giá vốn local, nguồn API, rule score | Collapsed mặc định, một cột trên tablet/mobile |

- Chọn mã khác reset về TradingView. Không gắn API thiếu thành lỗi xem chart.
- Query list áp khi thay query, không ép dropdown về giá trị URL cũ. Dữ liệu vốn không vào URL/widget.
- Mobile: Escape/nút đóng đóng dialog, trả focus nút mở. Các hàng link và nút sao riêng, dùng Tab/Enter, aria-current/pressed.
- Đổi breakpoint remount widget theo config responsive. Giữ attribution, không đọc iframe qua code runtime.

## Trạng thái và mapping

- Symbol không có metadata: StatePanel và tìm mã từ shell.
- Watchlist trống/lỗi: giải thích, không ghi đè local lỗi; star mutation qua context chung.
- Không có quote API: vẫn mở widget; giá API không có vẫn null trong details và NAV.
- Script network lỗi: thông báo và link mở TradingView.
- `widget=false`: đã quan sát bị giới hạn nhúng, hiện nút mở trực tiếp và nút thử nhúng lại. Undefined: có thể thử widget, không tuyên bố đã xác minh.
- DJ:DJI bị hạn chế; chart dùng FX:US30 nguồn FXCM có nhãn CFD, không đổi identity/quote danh mục. VNINDEX/SSI thử thực tế bị hạn chế ngày22/11/2026.
- Giá vốn chỉ trên API chart hiện hỗ trợ, thẻ local trong details; không gửi upstream.

## Acceptance

- Desktop/tablet nhìn cột tài sản trái, click đổi header/symbol/widget; mobile chọn mã từ modal rồi tự đóng.
- Dow hiển thị nến FX:US30 và nhãn CFD; VN-Index mở trực tiếp được bằng link, có thử nhúng.
- Crypto mặc định widget, chuyển API vẫn có controls và giá vốn local; chọn mã mới trở lại widget.
- Các nguồn/API provider không thay đổi. Không runtime mock.
- Gates: check, typecheck, domain tests, build, HTTP route smoke; browser desktop/tablet/mobile và keyboard liên quan.

## Mở rộng Việt Nam v0.7

SSI/VCI/FPT/VNINDEX là nhóm trái cấu hình chung ở vietnamInstrumentIds; mặc định API1D toàn lịch sử nguồn thay vì widget. MarketFeedMonitor theo mã, log reset khi đổi mã. Khung1m giữ dữ liệu gần đây; có1N/5N/all view trên daily. Architecture mới: docs/agents/architecture/CHART_DATA_INTEGRATION.md.

## Công cụ phân tích v0.8

Toolbar draw/measure, nhập đường ngang bằng form, scale mode, fullscreen và PNG local. RSI pane riêng; BB/EMA/grid/preferences, crosshair OHLC. Bản vẽ per-symbol/frame persist; không thay vị thế/tự đặt lệnh. Chuyển screener Việt Nam bằng query market, preset kỹ thuật ngày đóng có min score/RVOL AND. Mẫu Advanced Charts không là runtime engine.

## Workspace v0.9 — Pro Việt Nam

SSI/VCI/FPT/VNINDEX dùng KLineChart Pro, thay renderer Lightweight riêng cho nhóm này. Watchlist trái ưu tiên ticker, tên công ty ở dòng phụ. Header hiện ticker/giá/đơn vị/thời gian nguồn; tab Phân tích mặc định cho VN. Toolbar chỉ còn vẽ/mức giá/hướng dẫn/fullscreen/xuất, toolbar chỉ báo/giao diện nằm trong Pro. Drawing bar đóng mặc định. Không có monitor lớn trước chart.

Ba disclosure phía dưới là kỹ thuật/vị thế/nguồn, chỉ mở một mục mỗi lần. Nút sao và link xem chart tách nhau. Mobile dùng native asset dialog và level dialog, trả focus về nút mở; không tràn ngang trang. Frame có height token và resize khi khung cha đổi. Chế độ fullscreen có lối thoát Escape của trình duyệt.

Mức giá tối đa8, nhập VND đầy đủ/POINT; chỉ ghi chú, không đặt lệnh. Giá vốn local và quote được chuyển qua postMessage origin+source kiểm tra, không URL/upstream. Chart source lỗi hiện thông báo/thử lại, không thay bằng fixture. Source/quality/history ở disclosure rõ ràng. Tất cả công cụ của phiên bản Pro được mở theo khả năng dữ liệu; không hiện period chưa có feed.

## Viewport và header pulse

AppShell topbar có HeaderPulse SVG decorative, không tăng height. Chart stage đã chuyển sang height còn lại của100dvh, summary compact/canvasflex/insightsrow. Pro iframe và hosted widget không còn ép minimum480–560px trong workspace; standalone API chart vẫn có vùng cuộn riêng cho bộ controls cũ. Summary gom identity/quote, desktop cùng dòng và mobile gọn hai hàng. Help/source/insight mở overlay có max-height/scroll; insight đóng bằng Escape hoặc nút X trả focus về toggle. Các nhãn đơn vị/freshness và các controls chính không bị bỏ để vừa màn hình.

Header pulse tĩnh khi reduced-motion; không dùng như đèn realtime. Motion duration/height trong theme tokens. Source CSS tại application.css, output layout.css sinh tự động. Kiểm chứng lượt này: build/check/typecheck PASS, HTTP200 market/charts có pulse SVG và compact header. Browser host unavailable; chưa đo bounds thực, không khẳng định viewport đã được nghiệm thu trực quan.


## Điều chỉnh theo nhóm và ẩn thông tin tích hợp — quy ước hiện tại

- Input /charts?symbol&list&group; config/chart-groups.ts giữ nhóm/defaults/mapping routes. Nhóm Việt Nam, Mỹ, Forex, Coin, Hàng hóa và phạm vi Yêu thích hiển thị ở đầu cột trái. Chỉ một danh sách được render; không ghép mọi thị trường theo chiều dọc.
- Controls/search giữ chỗ phía trên, rows cuộn trong chiều cao còn lại; viewport quá thấp cho phép vùng controls cuộn độc lập. Mobile modal có height theo100dvh, đóng/Escape trả focus, click nhóm vẫn mở modal, click mã thì đóng. Các nhóm là navlinks aria-current; Yêu thích có aria-pressed, sao cạnh mỗi row vẫn áp watchlist đang chọn.
- Search lọc riêng nhóm đang xem, không kết quả có text/clear; WatchlistPicker chỉ ở Yêu thích. Route khác hoặc back/forward khôi phục nhóm từ symbol/group; không đưa tên nhóm hoặc vị thế vào URL.
- Main chỉ hiện freshness/time/units và trạng thái thiếu/cũ; không có nguồn/API/monitor hoặc giải thích cache. Tài liệu ở /docs#system-data; chart mode là Phân tích/Biểu đồ. Giữ attribution cần thiết và nhãn US30/dầu CFD so với cash/spot.
- Thêm chartOnly US stocks3 và FX3, không giả API đã kết nối; header hướng người dùng xem giá trong chart, không lấy giá iframe để làm NAV.
- Acceptance: mỗi nhóm có default hợp lệ, ID không trùng giữa nhóm, chọn nhóm không thấy rows nhóm khác, favorite đa thị trường giữ listID; kiểm tra keyboard/desktop/mobile nếu browser khả dụng. Schema/navigation tests và HTTP/SSR không thay kiểm chứng tương tác/browser.

## Acceptance hiện tại — 05/12/2026

Shell flex theo header thực; chart main không page-scroll. Dưới1200px hoặc viewport cao≤600px, explorer thành dialog để dành chiều rộng cho chart. VN không render thanh một chế độ duy nhất. Canvas nhận phần còn lại; thông tin phụ overlay và giá vốn local có tóm tắt ở nút Vị thế. Trong màn hình thấp, lịch sử nến dùng lối mở gọn ở hàng phạm vi, metadata chi tiết vẫn trong bảng. Kiểm tra vùng iframe không bị đẩy xuống ngoài màn hình trên laptop/tablet/mobile/ngang; phần giá/đơn vị/thời điểm và lối chọn mã còn truy cập được. Browser gate có ngày ở CHANGELOG; chưa coi đó là nghiệm thu toàn bộ chỉ báo/vẽ/exports hoặc mọi thiết bị thật.
