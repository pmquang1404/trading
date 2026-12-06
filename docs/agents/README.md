# Mục lục dành cho agents

Đọc [AGENTS.md](../../AGENTS.md), rồi chọn theo module. Người đọc/dev xem [docs/human](../human/README.md).

Agent mới tiếp quản đọc [CURRENT_STATE](CURRENT_STATE.md) và mục mới nhất của [CHANGELOG](CHANGELOG.md) trước. Không cần có toàn bộ lịch sử chat để xác định implementation, quyết định và phần chưa kiểm chứng.

| Phạm vi | Tài liệu |
| --- | --- |
| Tiếp quản và thay đổi hệ thống | [Trạng thái hiện tại](CURRENT_STATE.md), [nhật ký thay đổi](CHANGELOG.md) |
| Code/route/config | [UI architecture](architecture/UI_ARCHITECTURE.md), [module map](../../config/architecture.json) |
| Quote/nến/tín hiệu/danh mục | [Data contracts](architecture/DATA_CONTRACTS.md), [contracts](../../contracts/) |
| Toàn bộ nguồn/API/auth/cache đang dùng | [Data source catalog](architecture/DATA_SOURCES.md) |
| Theme/screen acceptance | [Design system](design/DESIGN_SYSTEM.md), [Screen specs](design/SCREEN_SPECS.md) |
| Giao việc | [Workflow](WORKFLOW.md), [quality gates](QUALITY_GATES.md) |
| Task | [UI-02](tasks/UI-02.md), [DATA-01](tasks/DATA-01.md), [WATCHLIST-CHART](tasks/WATCHLIST-CHART.md) |
| Quyết định kiến trúc | [ADR-001: nền tảng](decisions/ADR-001-NEXT-PUBLIC-API.md), [ADR-002: catalog/snapshot VN](decisions/ADR-002-VN-CATALOG-TRADING.md) |
| Khuôn mẫu | [Task](templates/task-brief.md), [screen](templates/screen-spec.md), [adapter](templates/data-adapter.md), [review](templates/review-report.md), [handoff](templates/handoff.md) |
| Lịch sử | [Watchlist/chart](history/WATCHLIST_CHART_HANDOFF.md), [Global/responsive](history/GLOBAL_RESPONSIVE_HANDOFF.md), [Next/API v0.2](history/NEXT_API_HANDOFF.md), [review v0.2](history/NEXT_API_REVIEW.md), [Foundation v0.1](history/FOUNDATION_HANDOFF.md) |

Skills ở `skills/trading-{ui,data,portfolio,review}/SKILL.md`. Đọc theo bảng trong AGENTS.md, chưa cài toàn cục.

- [Kiến trúc DNSE/TradingView](architecture/CHART_DATA_INTEGRATION.md): endpoint, renderer, full history, units và cảnh báo chất lượng.

- [Khuôn Advanced Charts Datafeed](templates/advanced-charts-datafeed.md): chỉ dùng sau khi có quyền library; helper chuyển nến đã có test.

- [Khuôn KLineChart Pro–DNSE](templates/klinechart-pro-dnse.md): ứng viên UI miễn phí; mapping Datafeed, lifecycle, giá vốn và gate trước khi triển khai.

- [Bàn giao chart Pro & UX](history/VN_CHART_PRO_HANDOFF.md): runtime đã tích hợp, kiểm chứng và giới hạn browser QA.

- [Bàn giao Market overview](history/MARKET_OVERVIEW_HANDOFF.md), [spec tổng quan](design/MARKET_OVERVIEW_SPEC.md): history dài/read-only, quicklists và tài liệu tách khỏi luồng xem giá.

- [Spec Danh mục của tôi](design/PORTFOLIO_HOME_SPEC.md): trang vào, định giá đầy đủ/một phần, chart giá vốn và editor số dư.
