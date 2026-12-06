# Market overview v0.10

## Mục tiêu

Thị trường phục vụ chọn mã/đọc giá/lịch sử dài hạn, chart kỹ thuật phục vụ phân tích sâu. Tất cả quick cards/list rows/symbol links trên trang tổng quan đi /market?market=&symbol=, giữ định danh tiền/sàn. Chỉ CTA Phân tích kỹ thuật hoặc icon có nhãn tương ứng đi /charts. Query hợp lệ ưu tiên hơn default VNINDEX/stocks-vn.

## Bố cục

- Heading + cập nhật giá, ba category market, tối đa6 quick cards (mã cùng thị trường ưu tiên).
- Preview: ticker/tên/sao, giá/đơn vị/thay đổi đúng kỳ, freshness/time, một CTA phân tích; area chart ngày chỉ xem và range3m/1y/5y/all. Mọi nhóm tại /market mặc định1y365ngày. Min/max/%/first/last/count theo đúng khoảng; vẫn tải đầy đủ history, không cắt nguồn. Nguồn mặc định tổng quan ở config/market-overview.ts.initialRange; không thay mặc định chart workspace.
- Aside: tab cùng thị trường/yêu thích; WatchlistPicker chỉ khi chọn favorites; row ticker/tên/giá/thay đổi/sao; link quản lý.
- Table cuối trang:10phiên đã đóng của mã đang xem (thay bảng danh sách mã trùng), gồm ngày/OHLC/%so với phiên trước/khối lượng, ngày mới trước. Link chọn mã vẫn ở quickcards/aside. Chỉ số dùng nhãn khối lượng tổng hợp, không CP khi chưa xác minh; không mở rộng thành bảng RVOL/score/provider-endpoint/kiến trúc.
- Source failure: nhãn thiếu/cũ và lỗi ngắn gọn; không số0/bản mẫu. Gold/Dow không có APIhistory thì dùng SymbolOverview đơn giản có nhãn tham chiếu và link mởtab; Dow US30CFD không là Dowcash.

Không metrics API kết nối, monitor log, holdings, overlay/drawing prefs hoặc architecture notes trong market. Snapshot có thể tải chậm hơn history; chọn current từ metadata, không phụ thuộc quotes có giá.

VNINDEX có thẻ định giá PE/PB/vốn hóa, nút cập nhật, nhãn có thể trễ và lần tải gần nhất. Nguồn CafeF thử nghiệm/caveat timestamp chỉ ở /docs#valuation, không có nhãn nhà cung cấp trên market. Loading/disabled/unavailable/null hiển thị dấu thiếu và giải thích; stale có nhãn bản đã lưu, hết hạn6giờ xóa metric. Không gắn LIVE hoặc dùng receivedAt làm ngày chốt. Không lấy số mẫu báo cáo hoặc viết API giả trả tỉ lệ cố định. Nguồn cần OAuth/entitlement được ghi tại human research, chưa tạo account/login trong task. HeaderPulse nằm trong flex gap thật giữa left/right, preserve SVG aspect ratio, maxwidth/height token; không đặt offset% đè vùng search. Mobile ẩn pulse khi không đủ chỗ.

## Responsive và bàn phím

Height market-chart-height/mobile từ tokens; source CSS dùng media alias. Desktop4thẻ tham chiếu + danh sách trái/chi tiết phải; tablet4thẻ + bộ đổi mã thu gọn/chi tiết1cột; mobile thẻ2x2 không cuộn ngang + bộ đổi mã thu gọn trước chart. Table cuộn ngang trong region, toàn trang không overflow. Nav links/pressed tabs, search label, star accessible names và disabled khi storage chưa sẵn sàng. Chart role img + tóm tắt số tương đương; không bật scroll/zoom traps ở overview.

## Dữ liệu và nghiệm thu

History points đúng currency và ngày nguồn, không syntheticOHLC cho EIA; old-first/time ascending, không duplicate/partial giả complete. %range khác changePct24h và giữ null khi baseline≤0/mẫu<2. Chỉ tải mã hiện tại, cache/inflight/failurecooldown. Đổi market/symbol hủy clientrequest cũ; không hiển thị history mã trước.

Kiểm tra: domainpagination/repeatpage/failingpage/null/negativeoil/rangestats; typecheck/build/check; HTTP market/docs/history + document whitelist; browser desktop/tablet/mobile/keyboard nếu có CUA. Không suy HTTP200 hoặc CSS breakpoint thành browser QA.


## Bố cục đầu tư — cập nhật 24/11/2026

MarketScreen có4thẻ tham chiếu cố định (VNINDEX/BTC/XAUUSD/WTI), tab thị trường VN/Coin/Global, MarketInstrumentPicker trái và market-detail-column phải. Đơn vị/kỳ giá từng thẻ riêng; không đếm tăng/giảm hoặc volume toàn thị trường từ universe4mã. MarketInstrumentList có search, nhóm mã/Yêu thích, sao và nhãn thiếu/cũ; chartOnly favorite đi /charts, mã có giá đi /market. Không có sparklines giả.

Desktop picker sticky theo token topbar và giới hạn cao viewport; danh sách rows cuộn nội bộ. Tablet/mobile dùng native details đóng mặc định “Đang xem/Đổi mã”, chọn row đóng và trả focus summary. Phạm vi favorites/query riêng cho mỗi list UI, không thay storage/schema. Mobile quickcards2x2 thay cuộn ngang; viewport hẹp context1column/session2x2.

SessionOverview dưới chart có ngày phiên đóng + close/change-vs-previous, open, low/high, volume đúng đơn vị. Dùng useDailySessions một lần tại MarketScreen, cùng data/loading/error/refresh với RecentSessions, không fetch lại trong mỗi consumer. Skip nếu !apiHistory. ID thay hủy request, consumer lọc instrumentId, không hiện phiên mã trước. Phiên đóng không gọi hôm nay/realtime và không trộn với quote mới nhất; analytics cũ/thiếu không hiện trend như mới.

IndexValuation chuyển khỏi picker sang cạnh thẻ phiên, giữ P/E/P/B/cap/receipt và thiếu/cũ; không providerlabel. Session/high-low riêng với min/max chuỗi close trong range của chart. Ban đầu range1y cho stocks/crypto/global, đổi mã reset1y; All vẫn có data full.

Acceptance: kiểm tra default1y trên VN/coin/global, All vẫn dùng fullhistory, tìm/chọn/sao/watchlist/empty/missing, native details + focus trên viewport nhỏ; không nhìn thấy providerID/endpoint trên market. Browser unavailable phải ghi chưa quan sát layout/interaction thực; SSR/API không thay browser QA.

## Acceptance hiện tại — 05/12/2026

Thay các mô tả sticky/native details/quickcards2x2/height cố định cũ: stage tổng quan vừa content-box của main, danh sách trái cuộn riêng; dưới1200px native dialog có chọn thị trường. Mobile thẻ tham chiếu nằm một hàng cuộn ngang có đơn vị/độ mới, không làm tràn trang. Nội dung phụ10phiên và định giá ở phần riêng bên dưới. Thống kê khoảng giá mở disclosure overlay; khoảng1năm phải fit lại khi xoay/resize. Stock headline dùng trọn StockTradingResponse hoặc trọn Quote, không ghép trường khác bản tin. Loading/empty/missing/stale không làm mất vùng canvas hoặc dựng giá.

Đo DOM canvas và mép stage trên laptop1366×768, mobile390×844, tablet768×1024, ngang844×390; mép chart và nút thông tin không vượt viewport, không horizontal page overflow. Kiểm tra dialog Escape/focus return/chọn mã, range1y và các nút thông tin. Chi tiết kết quả và giới hạn nằm ở CURRENT_STATE/CHANGELOG; không dùng kích thước CSS làm bằng chứng browser.
