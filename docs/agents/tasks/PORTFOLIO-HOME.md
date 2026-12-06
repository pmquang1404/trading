# Task PORTFOLIO-HOME

Agent tích hợp chính; cá nhân trải nghiệm. Người dùng chấp nhận hướng danh mục là trung tâm và yêu cầu chart vừa viewport.

Ownership: feature/component portfolio, shared daily renderer, domainmoney/projection, root/AppShell/nav/config/token và docs liên quan. Không giao song song. Phụ thuộc MarketProvider/usePriceHistory, Holdingversion2/Quote/CostBasis và viewport shell đã có. Không đổi nguồn/API/storage hoặc auth.

Đọc skills trading-ui/portfolio/data/review, PLAN mục4.1, UI_ARCHITECTURE/DATA_CONTRACTS. Acceptance và trạng thái ở [screen spec](../design/PORTFOLIO_HOME_SPEC.md); không seedruntime, chỉ số dư nhập test trên origin cô lập và dọn sau khi thử. Kiểm full/partialNAV, currency, exactcost, form/undo, keyboard và5viewport. Gates/checkpoints thực ở [handoff](../history/PORTFOLIO_HOME_HANDOFF.md); CURRENT_STATE/CHANGELOG đã nối. Ledger/broker/performancehistory là phạm vi tương lai, không nghiệm thu từ local balances.
