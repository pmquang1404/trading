# Chart analysis tools v0.8

24/11/2026. User yêu cầu chart VN giống TradingView hoặc khuôn nhúng có tools/filter. Quyền thư viện proprietary chưa có; không đăng ký account/thay scope/đưa demo feed vào app.

## Triển khai

- Lightweight Charts hiện có thêm công cụ horizontal/trend/Fibonacci và đo2 điểm; toolbar, nhập horizontal bằng form, remove-last/undo, log/percent scale, fullscreen, PNG local, crosshair OHLC.
- Bản vẽ Zod/localStorage version1, per instrument+frame,200 tổng/40 mỗi context. Corrupt không overwrite, lỗi ghi giữ nguyên bản lưu; có limits và restore. Trend chỉ vẽ khi2neo còn trong history, không kéo timescale sang vùng thiếu. Fibonacci là mức chiếu ngang, không là full native toolbox/drag editing của Advanced Charts.
- Bollinger SMA20/population sigma2, RSI14 Wilder ở pane riêng, EMA20/50 và cost overlay giữ lại. Preferences version1 đọc được bản cũ nhờ defaults bổ sung; không migrate mất cấu hình.
- Daily technicalSignal/RVOL cho SSI/VCI/FPT qua history cacheDNSE; index không tính từ aggregate volume. Screener query marketstocks-vn, minscore/RVOL AND, preset riêng, null không qua số. Các lỗi kết nối vẫn xóa analytics theo contract.
- Khuôn Advanced Charts chính thức được khảo sát: Next.js example, DatafeedAPI/UDF. Đã viết docs/agents/templates/advanced-charts-datafeed.md và helper đơn vị thời gian/countBack không bundle code thư viện. Advanced Charts chưa được nhúng runtime.

## Kiểm tra

- PASS check/typecheck/build và34 tests. Test mới dùng mẫu tính Bollinger/RSI biết trước, storage invalid/migration, phép đo qua gap, UTCdaily/countBack và VNfilter null.
- Actual localhost API200: SSI score20/RVOL~0,781; VCI score0/RVOL~0,572; FPT score15/RVOL~1,524; index score/RVOL null, analysisAsOf cổ phiếu23/11/2026 08:00Z. Đây là mẫu đã quan sát lúc kiểm tra, không là báo giá hiện tại hoặc xác minh realtime.
- Route chartSSI và screenermarketVN trả200. HTTP smoke không là browser QA hoặc kiểm tra tương tác canvas.
- Browser QA chưa quan sát trong lượt này; cập nhật khi CUA hoạt động. Server3000 là tiến trình người dùng có sẵn, không dừng.

## Nguồn chuẩn

config/chart-tools.ts, config/chart.ts, config/screener.ts, screener-presets.json; domain/chart-tools.ts + tradingview-datafeed.ts; ChartDrawingTools + useChartDrawings; MarketChart và market-service. Human guide docs/human/development/CHART_ANALYSIS_TOOLS.md; architecture docs/agents/architecture/CHART_DATA_INTEGRATION.md.

TradingView công bố Advanced Charts hiện dành cho công ty/dự án công khai được cấp quyền, không cấp cá nhân/hobby/test; xem https://www.tradingview.com/free-charting-libraries/ . Không suy GitHub examples thành quyền library. Chưa hỗ trợ Pine Script, kéo sửa neo, thư viện indicators đầy đủ, tổ chức sync hoặc đặt lệnh.
