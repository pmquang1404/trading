# Tài liệu cho người đọc và developer

Nhóm này giải thích sản phẩm, cách chạy và cách chỉnh giao diện. Chỉ dẫn cho agents có mục lục riêng tại [docs/agents](../agents/README.md).

## Lộ trình theo người đọc

1. **Người mới cài app:** đọc [Cài đặt từ Git](development/INSTALL_FROM_GIT.md), làm đến phần kiểm tra kết quả.
2. **Người mới sử dụng:** đọc [Manual sử dụng](usage/USER_MANUAL.md), bắt đầu bài thực hành15 phút rồi đọc sâu từng chức năng.
3. **Người dùng có kinh nghiệm:** manual có workflow, ngữ nghĩa dữ liệu, sao lưu local, bộ lọc và giới hạn định giá.
4. **Developer/vận hành:** đọc [Developer & Operations](development/DEVELOPER_OPERATIONS.md), sau đó guide custom và catalog nguồn.
5. **Agents:** dùng [mục lục riêng](../agents/README.md), không thay manual bằng checklist điều phối.

## Tài liệu theo chủ đề

| Bạn muốn làm gì? | Đọc ở đâu? |
| --- | --- |
| Theo dõi tài sản, lãi/lỗ, phân bổ và chart giá vốn | [Danh mục của tôi](usage/PORTFOLIO_HOME.md) |
| Đưa source lên Git, clone/cài trên macOS/Windows/Linux, env và cập nhật | [Cài đặt từ Git](development/INSTALL_FROM_GIT.md) |
| Dùng app từ đầu đến nâng cao, giá/vốn/watchlist/chart/filter/sao lưu | [Manual đầy đủ](usage/USER_MANUAL.md) |
| Sửa code, build/CI, self-host, artifact, quan sát lỗi, rollback và scale | [Developer & Operations](development/DEVELOPER_OPERATIONS.md) |
| Chạy nhanh và danh sách trang | [Getting started](development/GETTING_STARTED.md) |
| Quan sát giá/lịch sử1 năm, chọn mã | [Thị trường](development/MARKET_OVERVIEW.md) |
| Chọn Việt Nam/Mỹ/Forex/Coin/Hàng hóa/Yêu thích | [Phân nhóm chart](development/CHART_NAVIGATION.md) |
| Chỉ báo, vẽ, mức giá và chart Việt Nam | [Workspace VN](development/VN_CHART_WORKSPACE.md) |
| Phân tích RSI/Bollinger/bộ lọc | [Công cụ phân tích](development/CHART_ANALYSIS_TOOLS.md) |
| Tạo watchlist và hiện giá vốn | [Watchlist & chart](development/WATCHLISTS_CHARTS.md) |
| Custom màu/height/spacing/constants | [Customization](development/CUSTOMIZATION.md) |
| Breakpoint/mẫu thiết bị | [Responsive](development/RESPONSIVE.md) |
| Vì sao vàng/dầu/Dow thiếu dữ liệu | [Dữ liệu toàn cầu](data/GLOBAL_MARKET_DATA.md) |
| Nguồn dữ liệu đã gọi | [Nguồn](data/SOURCES.md) |
| Key, OAuth và dữ liệu sâu hơn | [Hướng dẫn kết nối](data/DATA_CONNECTION_GUIDE.md) |
| Get-all mã, CafeF/FireAnt/Simplize/DNSE, polling và quota | [Danh mục mã và cập nhật](data/VN_SYMBOLS_AND_UPDATE_CADENCE.md) |
| Search danh mục rộng và xem volume/bản tin cổ phiếu đã tích hợp | [Dữ liệu Việt Nam hiện tại](data/VN_DATA_RUNTIME.md) |
| Cách các website tham khảo tổ chức API, snapshot, stream và chart | [Phân tích dataflow website](data/REFERENCE_WEBSITE_DATA_ARCHITECTURE.md) |
| DNSE và TradingView | [Tích hợp dữ liệu/chart](data/DNSE_TRADINGVIEW_GUIDE.md) |
| P/E/P/B/vốn hóa VNINDEX | [CafeF](data/CAFEF_VALUATION_RESEARCH.md) |
| Tính năng và lộ trình | [Kế hoạch sản phẩm](product/PLAN.md) |
| Thiết kế tham khảo | [Khảo sát SH/Simplize](design/REFERENCE_REVIEW.md) |

Tài liệu cài đặt/triển khai là hướng dẫn, không phải xác nhận repository đã được push hoặc app đã deploy. Đối chiếu capability/runtime trong code và các kiểm tra bàn giao trước khi mở rộng. Bản hiện tại có10 ID Việt Nam thử nghiệm opt-in; danh mục vẫn local, Dow cash và APIhistory vàng còn giới hạn riêng.

