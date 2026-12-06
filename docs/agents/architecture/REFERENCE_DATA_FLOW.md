# Ranh giới dataflow từ khảo sát website tham khảo

**Cập nhật triển khai sau khảo sát:** catalog/search và snapshotstock đã nối ở config/vietnam-data.ts, `/api/instruments` và `/api/market/trading`. Xem [runtime hiện tại](../../human/data/VN_DATA_RUNTIME.md). Các phần A/B dưới đây giữ tiêu chí tham khảo; streamgateway, dynamicchart và brokerbackend vẫn chưa triển khai.

Ngày 27/11/2026. **Đề xuất để triển khai sau, chưa phải ADR chấp thuận thay provider hoặc contract runtime.**

Nguồn đọc cho con người: [phân tích website](../../human/data/REFERENCE_WEBSITE_DATA_ARCHITECTURE.md). Registry nghiên cứu: [API map](../research/reference-websites-api-map.json). Bất biến runtime giữ theo [DATA_CONTRACTS](DATA_CONTRACTS.md), [DATA_SOURCES](DATA_SOURCES.md) và AGENTS.md.

## Bằng chứng và giới hạn

- FireAnt: code SignalR/MessagePack, SubscribeQuotes/GetBars, batch callback33ms, subscribe100ms và unsubscribe grace5s; chưa kết nối hub.
- Simplize: code WS STOCK_RETIME_LIST, refcount theo ticker, sub/unsub/queue/ping/reconnect; chưa xác minh event hoặc quota.
- CafeF: HTML khởi tạo SignalRDirect, JoinChannel, snapshot reconcile30s và render rAF; GraphQL subscription tìm thấy ở một đoạn cũ đang comment, không gắn nhãn active từ thư viện tải vào.
- DNSE: service bases tách market/price/chart/chart-storage; chart getBars và subscribeBars riêng, socket manager có worker/topic pool. Public website sockets khác hợp đồng OpenAPI chính thức.
- DNSE catalog `/market-api/tickers` hai trang nhỏ và symbolFPT cùng suggestPOST trả200 không key; total2142 gồm nhiều loại. Chưa xác minh toàn bộ danh mục. SH403, không có endpoint mới đã xác minh.
- Không infer backend database/microservice deployment/SLA/entitlement từ bundle hoặc comment. Không dùng token nhúng, tài khoản người khác hoặc proxy để vượt401/403.

## Hình dạng hệ thống đề xuất

```mermaid
flowchart TD
  UI[Screen / Watchlist / Chart] --> Q[Query layer và subscription manager]
  Q --> API[API nội bộ của SÓNG]
  API --> CAT[Catalog service]
  API --> HIST[History service]
  API --> SNAP[Quote snapshot service]
  API --> FUND[Fundamentals service]
  API --> GATE[Stream gateway theo quyền]
  GATE --> COL[Collector và backfill]
  SNAP --> CACHE[Shared cache / quota coordinator]
  COL --> CACHE
  CAT --> AD[Provider adapters]
  HIST --> AD
  FUND --> AD
  CACHE --> AD
  PRIVATE[Account / orders / audit] --> BROKER[Broker adapter có xác thực riêng]
```

Không tự tạo mọi service thành tiến trình riêng. Cá nhân có thể giữ module trong cùng app; khi scale mới tách worker/cache/gateway theo nhu cầu vận hành và quyền nguồn.

## Thay đổi nhỏ có thể giao độc lập

### A. Catalog và search

Phạm vi dự kiến: config nguồn catalog, contract riêng, server adapter/route mới, search consumers, docs. Không sửa toàn bộ quote/NAV cùng task.

- Không import registry nghiên cứu làm config runtime. Endpoint được bật phải có allowlist, flag thử nghiệm, timeout, giới hạn trang/hàng/bytes và handling429/401/403.
- API nội bộ catalog chưa tồn tại; đường dẫn có thể đề xuất `/api/instruments?query=...`, cần ghi contract khi thực sự triển khai.
- DNSE website GETtickers có `_start/_end`, `floor`, `symbol`, `include_delisted_stock`; suggestPOST body `{text}`. Chỉ tham số đã kiểm chứng được ghi là hoạt động; floor đã thấy trong code nhưng chưa thử HTTP riêng.
- Normalize `floor+symbol`; kiểm tra `type`, `isListed`, alias/underlying. `groupType=STOCK` không loại được chứng quyền. Chưa có listing/session status đầy đủ không giả là tradable.
- Catalog capability khác quote/history capability. Không cho chart/watchlist/storage nhận ID động rồi gọi provider bất kỳ qua URL người dùng.
- Trả kết quả có phạm vi rõ, paging và trạng thái thiếu nguồn. Search exact ticker trước, tên không dấu sau; debounce250–300ms là UX đề xuất.
- Cache/persistence chỉ khi nguồn cho phép; CafeF company.json gửi no-store trong lần đo. Không suy website200 thành quyền lưu/chia sẻ.
- Acceptance: pagination không lặp/bỏ sót, giới hạn tổng, chuyển trang lỗi, wrongtype/delisted/null, VNINDEXkhácstock, alias phái sinh, query unicode và mã chưa có quote. Test không gọi mạng mặc định; verify opt-in có proof riêng.

### B. Snapshot và history theo nhu cầu

- Giữ `/api/market` và `/api/market/history|candles|sessions|valuation` cùng contract hiện tại; không gọi upstream trực tiếp từ UI.
- Snapshot chỉ mã đang cần; coalesce và quota theo key/endpoint/replica. Tải history theo instrument/interval/range, không refetch fullhistory ở nhịp quote.
- App hiện quote/minutecache15s, clientpoll20s và dailycache5phút. Khoảng poll khác trong khảo sát là đề xuất, không tự đổi config.
- Acceptance: giữ Decimal/currency/null, cache time và asOf gốc; không nhầm receivedAt/requestedAt; không dùng lastminuteopen làm lasttrade latency.

### C. Stream manager và chart adapter

Chỉ triển khai khi xác minh quyền nguồn. Không nhảy từ URLsocket public trong bundle sang mặc định production.

- Dùng reference count theo `(provider, venue, symbol, board, channel, resolution)` phù hợp loại feed; UI nhiều nơi dùng một mã không nhân socket.
- Subscribe ngay khi cần, hủy khi không còn consumer; grace period có config và kiểm tra không giữ stream vô hạn.
- Initial snapshot + stream có race: dùng sequence/eventtime nếu có, buffer khi snapshot đang tải, loại trùng/out-of-order; reconnect cần backfill. Chưa có sequence không tuyên bố exactly-once hoặc không mất tick.
- History cho chart có getBars riêng, realtime cập nhật formingbar đúng bucket; chỉ báo/score hiện tại vẫn dùng nến đã đóng. Thay contract closed/provisional phải cập nhật đủ producer/consumer/test.
- Gom render khác nhịp network; không gọi API33ms chỉ vì FireAnt batchUI33ms. Worker chỉ thêm khi profiling chứng minh cần.
- Visibility/session/calendar là policy cấu hình. Không sao chép hành vi tabẩn của CafeF như yêu cầu bắt buộc.
- Gateway phải authorize subscription và thu hồi quyền; request nguồn/keys giữ server. Account/order stream cách ly market stream, không chia dữ liệu cá nhân giữa workspace.
- Acceptance: thiếu quyền, quota, heartbeat, reconnect/backfill, duplicate/outoforder, đổi mã/interval, lastconsumerunmount, gap/resync, snapshot cũ hơn stream, cleanup timer và memory.

### D. Cơ bản và quyền tài khoản

- Fundamentals/news/valuation không gộp vào chu kỳ quote. Mỗi field có nguồn/asOf/đơn vị và null; không lấy peerP/E làm P/E của selectedsymbol.
- Danh mục local là userinput, không brokerholdings. Account/order/investor APIs ngoài phạm vi feed đọc thị trường và cần task riêng.

## Bàn giao

Trước khi sửa dùng task-brief/fileownership của dự án; khi đổi contract updateconsumer và gate adapter. Không cần xin phép chỉ để làm task reversible đã được người dùng giao, nhưng không coi tài liệu đề xuất này là lệnh tự triển khai toàn bộ roadmap.

Đợt hiện tại chỉ docs/research: gate `npm run check`; browserQA/streamlatency/runtimeintegration chưa thực hiện. Proofignored `artifacts/local/reference-websites-2026-11-27.json`. Không đưa raw bundle, token hoặc sessioncookie vào báo cáo/repo.
