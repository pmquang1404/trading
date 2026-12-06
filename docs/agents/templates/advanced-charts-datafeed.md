# Khuôn tích hợp Advanced Charts với DNSE — sau khi có quyền thư viện

Kiểm tra24/11/2026. Đây là khuôn nối dữ liệu, chưa là engine chart đang bật. Không tải/bundle thư viện độc quyền hoặc tự đăng ký tài khoản trong task này.

Nguồn chính thức:

- [Mẫu Next.js từ TradingView](https://github.com/tradingview/charting-library-examples/tree/master/nextjs).
- [Datafeed API](https://www.tradingview.com/charting-library-docs/latest/connecting_data/Datafeed-API/).
- [UDF HTTP adapter](https://www.tradingview.com/charting-library-docs/latest/connecting_data/UDF/).
- [Điều kiện cung cấp thư viện](https://www.tradingview.com/free-charting-libraries/): hiện không cung cấp Advanced Charts cho cá nhân/hobby/test; cần công ty/dự án công khai được cấp quyền. Quyền nguồn DNSE là vấn đề riêng.

## Những phương thức cần triển khai

| Callback Advanced Charts | Mapping dự án |
| --- | --- |
| onReady | supported_resolutions chỉ1 và1D; khai HOSE/type, tắt tính năng chưa có backend |
| searchSymbols | Whitelist4 mã từ config/markets.ts, không gọi endpoint URL tùy ý |
| resolveSymbol | ticker instrumentId đầy đủ, timezone Asia/Ho_Chi_Minh, currency VND hoặc POINT; pricescale theo precision đã chuẩn hóa |
| getBars | API /api/market/candles; đổi1->1m,1D->1d; dùng advancedChartHistory để chuyển thời gian và countBack |
| subscribeBars | Một poller mỗi subscription, cập nhật nến đóng mới từ app API; không gọi đây là tick streaming; không dùng giá phút quote để sửa OHLC ngày đóng |
| unsubscribeBars | Hủy timer/request đúng UID, tránh callback muộn sau đổi mã/khung |

Helper **đã có và có test**: apps/web/src/lib/domain/tradingview-datafeed.ts. Daily bars chuyển nhãn ngày UTC00:00 theo hợp đồng Advanced Charts; minute dùng milliseconds; từ nguồn DNSE đã scaleVND và loại nến lỗi ở server. Helper không có code library/credential và chưa được gắn vào widget hiện tại.

Khuôn getBars khi được cấp quyền (cần import kiểu từ bundle library hợp lệ của dự án):

```ts
async function getBars(symbolInfo, resolution, periodParams, onHistory, onError) {
  try {
    const interval = resolution === '1D' ? '1d' : resolution === '1' ? '1m' : null;
    if (!interval) throw new Error('Unsupported resolution');
    const params = new URLSearchParams({ instrumentId: symbolInfo.ticker, interval });
    const response = await fetch(`/api/market/candles?${params}`, { cache: 'no-store' });
    if (!response.ok) throw new Error('History request failed');
    const result = advancedChartHistory(await response.json(), periodParams);
    setTimeout(() => onHistory(result.bars, result.meta), 0);
  } catch (error) {
    setTimeout(() => onError(String(error)), 0);
  }
}
```

Đây là snippet thiết kế cho getBars, không đủ để bật toàn bộ chart. Thư viện cần callbacks còn lại và Widget Constructor sau khi có quyền truy cập. Tất cả callback chạy bất đồng bộ; truyền bản sao bars, không mutate cache chung. countBack ưu tiên số nến trước to, to exclusive; chỉ báo không tự tạo bar rỗng cho ngày nghỉ. Minute API hiện chỉ300 nến gần đây, nên phải bổ sung pagination/lookback đúng nhu cầu trước khi dùng để kéo lịch sử xa trong Advanced Charts.

UDF là phương án khác: triển khai /config,/search,/symbols,/history dưới namespace riêng, đúng response-as-table và quy tắc countback. DNSE chart-api không tự trở thành UDF server chỉ vì có mảng OHLCV. Không nối UDF vào widget miễn phí rồi tuyên bố widget nhận DNSE.

## Giới hạn cần giải quyết trước khi bật

- Quyền sử dụng thư viện, quyền hiển thị dữ liệu và phạm vi triển khai phù hợp.
- Lịch phiên/nghỉ lễ HOSE, ngày daily UTC00:00, minmov/pricescale, trạng thái data_status đúng quyền nguồn.
- Backfill/countBack vượt300 minute bars, subscriber isolation và reset-cache khi giá lịch sử bị điều chỉnh.
- Local save/load drawings, chart layouts và template indicators. Không dùng demo save/load endpoint công khai của ví dụ để lưu dữ liệu cá nhân.
- Chỉ dùng dữ liệu thật, không đổi sang demo-feed-data để làm chart trông hoạt động.
