## Weather Analytics Platform (React SPA)

Một nền tảng phân tích thời tiết hiện đại, đẹp mắt, dễ dùng, được xây dựng cho người dùng cuối, doanh nghiệp và nhà đầu tư. Ứng dụng hỗ trợ nạp dữ liệu CSV lịch sử, tính toán thống kê, trực quan hóa đa chiều (bao gồm 3D), và tích hợp so sánh với dữ liệu dự báo thời tiết theo thời gian thực từ dịch vụ Open-Meteo.

### Điểm nhấn
- Giao diện dark mode, glassmorphism, responsive, tối ưu trải nghiệm.
- Tải tự động `data.csv` hoặc chọn CSV khác ngay trên giao diện.
- Bộ lọc thời gian (From/To) nhanh và trực quan.
- Thống kê mô tả tức thời: số ngày, nhiệt độ trung bình, mưa trung bình, mưa cực đại, gió cực đại trung bình.
- Biểu đồ nâng cao: time-series, bar chart, wind rose (polar), scatter3d/surface 3D, calendar heatmap (D3).
- So sánh dự báo mô hình nội bộ với dữ liệu thực tế từ Open-Meteo (để kiểm chứng và hiệu chỉnh).

## Kiến trúc & Công nghệ

- Frontend: React 18 (Vite), Plotly.js (biểu đồ tương tác, 3D), D3.js (calendar heatmap), PapaParse (nạp CSV), CSS thuần (dark + glassmorphism).
- Không cần backend: Toàn bộ xử lý diễn ra trên trình duyệt, thân thiện triển khai tĩnh (Static Hosting).
- Chuỗi công cụ: NPM scripts (dev/build/preview), Vite plugin React.

## Cấu trúc giao diện

- Header: logo, chọn file CSV, bộ lọc ngày From/To, nút Apply.
- Tổng quan (Stats): thẻ thống kê (cards) thể hiện thông tin tổng hợp cho khoảng thời gian đã lọc.
- Biểu đồ:
  - Time-series nhiệt độ: `Tmax`, `Tmin` theo ngày.
  - Lượng mưa theo ngày (bar chart).
  - Gió cực đại theo thời gian (line chart).
  - Wind Rose 16 hướng (polar) – hướng gió chủ đạo.
  - 3D: Scatter3D (hoặc Surface) biểu diễn `(tháng, index ngày, Tmax)` với thang màu Turbo.
  - Calendar heatmap (D3): trực quan hóa mật độ mưa theo lịch.

## Định dạng dữ liệu CSV

Tệp `data.csv` cần các cột (ví dụ từ dữ liệu lịch sử):

```
date,temp_max,temp_min,precipitation_sum,sunrise,sunset,windspeed_max,winddirection_dominant
1/1/2024,33,24.1,0,2024-01-01T06:11,2024-01-01T17:41,15.1,131
...
```

- `date`: M/D/YYYY
- `temp_max`, `temp_min`: °C
- `precipitation_sum`: mm/ngày
- `sunrise`, `sunset`: ISO-8601 (YYYY-MM-DDTHH:MM)
- `windspeed_max`: m/s hoặc km/h (nên thống nhất metric)
- `winddirection_dominant`: độ (0–360)

Ứng dụng tự động ép kiểu, sắp xếp theo ngày, và tính toán các thống kê/biểu đồ trong trình duyệt.

## Cách chạy

1) Cài đặt
```bash
npm install
```

2) Chạy dev server
```bash
npm run dev
```

3) Mở trình duyệt tại http://localhost:5173

4) Ứng dụng sẽ tự nạp `data.csv` trong thư mục gốc, hoặc dùng nút “Chọn CSV” để nạp dữ liệu khác.

## So sánh với dữ liệu thật (Open-Meteo)

Nền tảng hỗ trợ gọi Open-Meteo để đối chiếu kết quả dự báo nội bộ với dữ liệu thời tiết thực tế/dự báo công khai.

- API tham khảo: [Open-Meteo Weather Forecast API](https://open-meteo.com/en/docs)
- Biến số hằng ngày (daily) tương ứng: `temperature_2m_max`, `temperature_2m_min`, `precipitation_sum`, `sunrise`, `sunset`, `windspeed_10m_max`, `winddirection_10m_dominant`.
- Luồng so sánh (ở notebook/khối tích hợp):
  - Gọi API theo tọa độ khu vực dữ liệu của bạn.
  - Chuẩn hóa thời gian/ngày.
  - Merge với kết quả dự báo P50 (và P10/P90 nếu có) để tạo bảng sai số (MAE/RMSE) và biểu đồ so sánh.

Gợi ý: Bạn có thể đặt tọa độ mặc định (ví dụ TP.HCM: 10.8231, 106.6297) hoặc lấy từ cấu hình người dùng.

## Tính năng chi tiết

- Nạp dữ liệu:
  - Auto-load `data.csv` ở gốc dự án.
  - Nạp file tùy chọn qua UI, hỗ trợ tens-of-thousands dòng (tùy trình duyệt và máy người dùng).

- Bộ lọc & thống kê:
  - Lọc theo khoảng ngày.
  - Tính trung bình `Tmax`, `Tmin`, mưa; mưa cực đại; gió cực đại trung bình.

- Biểu đồ (Plotly):
  - Time-series: theo ngày, chú trọng tính tương tác (hover, pan, zoom, export PNG).
  - Bar mưa: thấy được mùa vụ/đợt mưa lớn.
  - Wind rose: phân bổ hướng gió chủ đạo theo 16 hướng.
  - 3D: Scatter3D (mặc định) để trung thực với dữ liệu thưa; tùy chọn Surface với nội suy.

- D3 Calendar Heatmap:
  - Quan sát pattern mưa quanh năm, dị thường theo mùa.

- So sánh Model vs API (nếu dùng notebook hoặc tích hợp mở rộng):
  - Tính P50 (dự báo điểm), P10/P90 (dải tin cậy) cho `temp_max`, `temp_min`, `precipitation_sum`.
  - MAE/RMSE theo ngày, bảng so sánh chi tiết, biểu đồ đối chiếu.

## Lợi ích cho người dùng & doanh nghiệp

- Người dùng cuối:
  - Nắm bắt nhanh thời tiết theo ngày, mưa theo mùa, gió theo hướng.
  - Trải nghiệm đẹp, dễ sử dụng, tải dữ liệu tuỳ ý.

- Doanh nghiệp/Đơn vị vận hành:
  - Quyết định vận hành theo mùa mưa – nắng (năng lượng, logistic, nông nghiệp đô thị…).
  - Khả năng tích hợp với API để cập nhật liên tục.

## Lợi ích cho nhà đầu tư

- Sản phẩm có mô-đun hoá, khả năng thương mại hoá cao:
  - Gói phân tích nâng cao (AI forecast, quantile bands, cảnh báo rủi ro thời tiết).
  - Kênh B2B: dashboard nội bộ, API nội bộ, tích hợp BI.
  - Khả năng mở rộng quốc tế (ngôn ngữ, đơn vị đo, nguồn dữ liệu quốc gia).

- Chi phí triển khai thấp:
  - Không cần backend cho bản cơ bản.
  - Dễ dàng host tĩnh (CDN), CI/CD nhanh gọn.

## Lộ trình phát triển

- Ngắn hạn:
  - Bộ lọc nâng cao (mùa, ngưỡng mưa, phân khúc giờ).
  - Unit toggle (m/s ↔ km/h, °C ↔ °F) và i18n.
  - Export báo cáo (PDF, CSV) từ dashboard.

- Trung hạn:
  - AI Forecast (LightGBM/XGBoost/Prophet) tích hợp ngay trên UI.
  - Dải tin cậy P10–P90 trực tiếp trên đồ thị.
  - Cảnh báo bất thường (spikes mưa/gió) theo ngưỡng động.

- Dài hạn:
  - Tích hợp đa nguồn (OpenWeather, Open-Meteo, trạm quan trắc cục bộ).
  - Bản đồ địa lý (Map) với lớp nhiệt, mưa, gió theo khu vực.
  - Marketplace dữ liệu và mô hình.

## Hướng dẫn đóng góp

1) Fork repo, tạo branch tính năng
2) Viết code theo style hiện có, giữ giao diện gọn gàng, sạch sẽ
3) Gửi PR kèm mô tả, ảnh chụp màn hình (nếu là UI)

## Bản quyền & Ghi công

- Plotly.js, D3.js, PapaParse sử dụng theo giấy phép nguồn mở tương ứng.
- Dữ liệu Open-Meteo theo điều khoản sử dụng của nhà cung cấp: [Open-Meteo Docs](https://open-meteo.com/en/docs)

---

Nếu bạn là đối tác/nhà đầu tư và muốn demo nhanh với dữ liệu của riêng bạn, hãy liên hệ để được hỗ trợ tư vấn, tích hợp và lộ trình mở rộng theo nhu cầu thực tế.

Weather Analytics (React SPA)

Yêu cầu

- Node.js 18+

Chạy dự án

```bash
npm install
npm run dev
```

Truy cập app tại http://localhost:5173. Ứng dụng sẽ tự nạp `data.csv` nếu file nằm cùng thư mục gốc. Bạn có thể chọn file CSV khác từ nút "Chọn CSV".

Tính năng

- UI hiện đại, dark theme, glassmorphism, responsive.
- Bộ lọc theo ngày (From/To).
- Thống kê: số ngày, Tmax/Tmin trung bình, mưa trung bình, mưa lớn nhất, gió max TB.
- Biểu đồ Plotly:
  - Time-series Tmax/Tmin
  - Bar chart mưa theo ngày
  - Wind max line chart
  - Wind Rose 16 hướng
  - 3D Surface cho Tmax theo tháng/ngày

CSV kỳ vọng

`date,temp_max,temp_min,precipitation_sum,sunrise,sunset,windspeed_max,winddirection_dominant`

Ghi chú

- Cột `date` dạng M/D/YYYY. Nếu khác, cập nhật parser trong `src/App.jsx`.
- Đơn vị gió hiển thị theo dữ liệu đầu vào (m/s hay km/h).


