# CafeF: khả năng lấy P/E, P/B

Kiểm tra trực tiếp24/11/2026, không đăng nhập/cookie/token. **Đã tích hợp thử nghiệm cho VNINDEX và bật trên máy local theo yêu cầu người dùng**. Đây là nguồn website JSON, chưa có cam kết API/quyền thương mại.

## Có dữ liệu phù hợp không?

Có. Trang [Toàn cảnh thị trường](https://cafef.vn/du-lieu.chn) có mục Định giá VN-Index. Đoạn JavaScript công khai của chính trang gọi:

```text
GET https://cafef.vn/du-lieu/Ajax/PageNew/FinanceData/GetDataChartPE.ashx
```

Lần gọi trực tiếp trả HTTP200 và Success=true, không cần APIkey trong lần thử. Data có:

| Nhánh | Nội dung quan sát |
| --- | --- |
| NowDataFinance | PE, PB, ROA, ROE, MaketCap (tên trường nguồn viết như vậy) |
| PastDataFinance | Các trường so sánh kỳ trước |
| DataChart | 2510 mốc gồm Pe, Index, LNST, Time, TimeStamp |

Mẫu nhỏ **chỉ ghi nhận lúc nghiên cứu**, không dùng làm số cố định hoặc fallback trên app: NowDataFinance.PE=13.63, PB=1.85; index tại đầu chuỗi=1697.14. ROA/ROE trả0 nhưng chưa xác minh ý nghĩa nên không coi là hệ số tài chính thật cần hiển thị. Bằng chứng local: artifacts/local/cafef-valuation-research.json (ignored, không import runtime).

## Timestamp cần thận trọng

NowDataFinance không có timestamp riêng cho từng hệ số. Record đầu DataChart có Time=/Date(1795400103589)/ và TimeStamp=1795425303. Nếu coi cả hai là UnixUTC, chúng lệch khoảng7giờ; đều nằm ngày23/11/2026. Chưa kết luận trường nào là chuẩn UTC/local hoặc thời điểm chốt dữ liệu định giá. Không lấy ngày heading của trang (24/11) làm asOf của PE/PB, không gán thời điểm fetch thành thời gian quan sát. Chưa biết PE là trailing/forward, PB cập nhật theo kỳ nào hoặc lịch sử PB có được cấp ở route khác.

DataChart cung cấp **lịch sử PE**, không thấy PB theo từngmốc trong mẫu. Không suy thành có PB lịch sử chỉ vì NowDataFinance có PB.

## Cổ phiếu SSI, VCI, FPT

Các trang [FPT](https://cafef.vn/du-lieu/fpt/thong-tin-chung.chn), [SSI](https://cafef.vn/du-lieu/ssi/thong-tin-chung.chn), [VCI](https://cafef.vn/du-lieu/vci/thong-tin-chung.chn) trả HTTP200 và có phần EPS/P/E/BVPS/P/B. Trong rawHTML đọc trực tiếp, ltrPE/ltrpb đang rỗng; script tính sau khi có báo giá, từ EPS/vốn chủ/cổ phiếu lưu hành được trang gắn vào.

Vì vậy “có P/E/P/B trên web” không đồng nghĩa có API JSON hợp lệ cho mọi cổ phiếu. Không parse nhầm ratio của bảng công ty cùng ngành, không ghép EPS cũ của CafeF với giá DNSE rồi gắn nhãn hệ số CafeF. Cần kiểm tra từng field/đơn vị/kỳ báo cáo/corporate action khi xây adapter.

## Cách dùng phần đã tích hợp

- Đã xây adapter server **thử nghiệm opt-in** cho VNINDEX từ endpoint JSON này, dùng cache dài và parser/schemafailclosed. Không biến endpoint nội bộ website thành nguồn production mặc định khi chưa có tài liệu hỗ trợ/quyền dùng dữ liệu.
- Xác minh schema/code của index, date/timezone, PE basis và ngày/kỳ của PB; đặt source/freshness/asOf/receivedAt riêng. Đổi schema hoặc nguồn lỗi phải trả unavailable, không trả lại snapshot nghiên cứu như live.
- Chưa tìm được hợp đồng API công khai/quota/SLA/quyền tái phân phối; việc HTTP200 không tự xác nhận các quyền đó. Trang có mục Liên hệ dữ liệu để xác nhận khi triển khai tổ chức/thương mại.
- Giữ adapter riêng với DNSE OHLCV, không sửa đơn vị hoặc thay quote từnguồnkhác. App hiển thị P/E, P/B và vốn hóa thực khi API thành công; thiếu/lỗi thì có trạng thái rõ, không dùng mẫu nghiên cứu.


## Bật và thử trên dự án

1. Máy local đã bật. Mở `/market?market=stocks-vn&symbol=HOSE%3AVNINDEX`, chọn VNINDEX, xem thẻ **Định giá VNINDEX** cạnh biểu đồ (trên điện thoại nằm bên dưới). Bấm biểu tượng cập nhật để tải lại API nội bộ; cache nguồn vẫn được tôn trọng.
2. Xem trực tiếp `GET /api/market/valuation?instrumentId=HOSE:VNINDEX`. Chỉ hỗ trợ VNINDEX; FPT/SSI/VCI trả400 ở route định giá, không ảnh hưởng route giá/chart.
3. Khi cài trên máy khác, thêm `CAFEF_EXPERIMENTAL_ENABLED=true` vào `apps/web/.env.local` hoặc môi trường server rồi khởi động dev server của bạn. Không cần tài khoản chứng khoán hoặc key cho endpoint này trong lần kiểm tra. `.env.example` để false; tắt flag trả disabled với các trường null và không gọi CafeF.
4. Cache server30phút, browser kiểm tra5phút khi tab mở và khi quay lại tab. Bấm cập nhật không bỏ cache để tránh tăng số request lên nguồn. Đây không phải realtime.
5. Mất kết nối giữ dữ liệu có nhãn đã lưu tối đa6giờ kể từ lúc nhận ban đầu. Hết hạn hoặc chưa từng nhận dữ liệu thì dấu thiếu, không tự tạo số liệu. Thẻ chỉ giữ lần tải gần nhất; chi tiết nguồn nằm trong tài liệu; thời điểm nhận không phải thời điểm chốt hệ số.

Đơn vị P/E/P/B là lần; vốn hóa hiển thị **tỷ VND**, API giữ **VND**. Parser không nhận vốn hóa JSON vượt giới hạn số nguyên an toàn; khi đó trường vốn hóa để thiếu nhằm tránh hiển thị số đã mất độ chính xác. Không thêm dữ liệu chứng khoán cá nhân vào request.

Cấu hình endpoint/flag/cache/polling ở `config/valuation.ts`. Hướng dẫn kiến trúc dành cho agents: [DATA_SOURCES](../../agents/architecture/DATA_SOURCES.md), [DATA_CONTRACTS](../../agents/architecture/DATA_CONTRACTS.md). P/E/P/B từng cổ phiếu và lịch sử P/B vẫn chưa có trong adapter này.
