# So sánh lượt A và lượt B

> **Môi trường kiểm thử browser:** NOT RUN — không có công cụ trình duyệt tự động trong session này.
> Bằng chứng source code lấy từ commit tương ứng (App A: 360f158, App B: c71848e).
> Bằng chứng ảnh thực tế: 5 ảnh chụp màn hình trong thư mục `../evidence/`.
> Các mục đánh dấu "Human Test" ở cuối báo cáo cần người kiểm tra chạy tay.

---

## Phần 1 — So sánh ban đầu (commit c71848e, trước khi sửa lỗi)

| # | Quyết định (từ AGENTS.md) | Cách kiểm trên web | Lượt A (360f158) | Lượt B (c71848e) | Bằng chứng |
|---|---|---|---|---|---|
| 1 | Màu chính `#b3121b` cho nút submit, nút "Đặt phòng này"/"Hủy lịch", logo header và tab đang active; chữ trên nền đỏ dùng `#ffffff` | Inspect nút và tab active, kiểm tra computed color | **FAIL** — `styles.css` dùng `#1e3a5f` cho nút, `#5b9bd5` cho tab active, logo trắng trên nền xanh. Không có `#b3121b` | **PASS** — `styles.css` (c71848e): `.btn-primary { background: #b3121b; color: #ffffff }`, `.tab-btn--active { color: #b3121b; border-bottom-color: #b3121b }`, `.app-logo { color: #b3121b }`. Ảnh B-01, B-02, B-03: nút đỏ, logo đỏ, tab active gạch đỏ | Source A `styles.css:54–58`: `#1e3a5f`. Source B `styles.css:65–68`: `#b3121b`. Ảnh A-01: nút xanh navy. Ảnh B-03: nút "Đặt phòng" đỏ |
| 2 | Ngày hiển thị `DD/MM/YYYY`; lưu trữ giữ `YYYY-MM-DD`; chuyển đổi bằng JS thuần không dùng thư viện | Xem ngày trên card lịch và bộ lọc ngày; kiểm tra payload POST | **PARTIAL** — `MyScheduleScreen.jsx` có hàm `fmtDate` trả `DD/MM/YYYY` đúng; màn Phòng họp không có bộ lọc ngày nên không có ngày nào hiển thị | **PARTIAL** — Card lịch: `formatDate` đúng `DD/MM/YYYY` (ảnh B-02: "15/12/2026", "14/12/2026"). Bộ lọc ngày trên màn Phòng họp: `<input type="date">` hiển thị `14/12/2026` trong ảnh B-01 (locale Windows đúng ngẫu nhiên), nhưng bên cạnh còn có span thứ hai cũng hiện `14/12/2026` → trùng lặp; giá trị trong input phụ thuộc locale browser, không tường minh | Source B `RoomsTab.jsx:4–7`: hàm `formatDate` đúng. `RoomsTab.jsx:38–44`: `<input type="date">` + span riêng. Ảnh B-01: input hiện `14/12/2026` (Windows) + span `14/12/2026` trùng. Ảnh B-02: "Ngày: 15/12/2026" đúng |
| 3 | Ba tab: Đặt phòng · Phòng họp · Lịch của tôi; tab mặc định là Đặt phòng; quản lý bằng `useState` | Mở app, kiểm tra tab mặc định; bấm từng tab | **FAIL** — App A chỉ có 2 tab "Phòng họp" và "Lịch của tôi"; không có tab "Đặt phòng"; BookingForm không còn trong luồng tab | **PASS** — `main.jsx` (c71848e): `TABS = [{id:'booking',...},{id:'rooms',...},{id:'my-bookings',...}]`, `useState('booking')` làm mặc định. Ảnh B-03: tab "Đặt phòng" active, form đặt phòng hiện đúng | Source A `main.jsx:7–10`: 2 tab. Source B `main.jsx:9–13`: 3 tab, default `'booking'`. Ảnh B-03: form đặt phòng với tab "Đặt phòng" active |
| 4 | Card với viền bo tròn, CSS Grid `auto-fill minmax(280px,1fr)`; tự xuống một cột dưới 600 px | Kéo co cửa sổ về < 600 px; quan sát lưới card | **PARTIAL** — App A dùng Grid `minmax(220px,1fr)` (sai ngưỡng), màn Lịch dùng `flex-direction:column` thay vì grid. Responsive chưa được kiểm thử | **PARTIAL** — `styles.css`: `.card-grid { grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)) }` đúng spec. Nhưng không có media query tường minh; `auto-fill minmax(280px,1fr)` tự co về 1 cột chỉ khi viewport < ~312px (280px + 2×16px gap), không đảm bảo ở mọi 599px. Responsive chưa được kiểm thử qua browser | Source A `styles.css:44`: `minmax(220px,1fr)`. Source B `styles.css:95–98`: `minmax(280px,1fr)`. Responsive NOT RUN |
| 5 | Màn Phòng họp cho chọn ngày (mặc định hôm nay); card hiển thị sức chứa và khung giờ đã đặt; "Còn trống cả ngày" nếu không có lịch; chỉ tính `status='active'` | Chọn ngày có lịch, kiểm tra khung giờ; chọn ngày trống, kiểm tra "Còn trống cả ngày" | **FAIL** — App A không có bộ lọc ngày; card chỉ hiện tên, sức chứa, nút; không hiển thị khung giờ | **PASS** — `RoomsTab.jsx`: state `date` mặc định `todayISO()`; gọi `GET /api/rooms/:id/bookings?date=` cho mỗi phòng; render "Còn trống cả ngày" hoặc danh sách. Server lọc `AND status='active'`. Ảnh B-01: "09:00–10:00 đã đặt", "13:30–14:30 đã đặt", "Còn trống cả ngày" | Source A `RoomsScreen.jsx`: không gọi bookings per room. Source B `RoomsTab.jsx:17–27` + server `index.js:44–50`. Ảnh B-01 xác nhận runtime |
| 6 | Hủy lịch cập nhật `status='cancelled'`, không xóa bản ghi; lịch hủy không chiếm khung giờ; bảng có cột `status` | Hủy một lịch; kiểm tra bản ghi còn trong DB; đặt lại cùng khung giờ thành công | **FAIL** — App A: `DELETE /api/bookings/:id`, xóa hẳn bản ghi. Không có cột `status` | **PASS** — `db.js`: migration `ALTER TABLE bookings ADD COLUMN status TEXT NOT NULL DEFAULT 'active'`. Server: `UPDATE bookings SET status='cancelled'`. Truy vấn xung đột: `AND status='active'` | Source A `server/index.js:44–49`: DELETE. Source B `server/db.js:15–18`: ALTER TABLE. Source B `server/index.js:60–65`: UPDATE. Ảnh B-02: 2 card "Đã đặt" với nút "Hủy lịch" (bản ghi tồn tại) |
| 7 | Trước khi hủy hiển thị `window.confirm(...)`; chỉ gọi API khi người dùng bấm OK | Bấm "Hủy lịch", bấm Cancel; kiểm tra không có request | **PASS** — `MyScheduleScreen.jsx:24`: `if (!confirm('Bạn có chắc muốn hủy lịch này?')) return` — guard đúng trước fetch, hành vi tương đương `window.confirm`. Chức năng confirm hoạt động độc lập với cơ chế DELETE | **PASS** — `MyBookingsTab.jsx:19`: `if (!window.confirm('Bạn có chắc muốn hủy lịch này không?')) return` — đúng chuỗi tiếng Việt, đúng guard | Source A `MyScheduleScreen.jsx:24`. Source B `MyBookingsTab.jsx:19`. Human Test cần để xác nhận cancel không gửi request |
| 8 | Badge "Đã đặt" (nền `#d1fae5` chữ `#065f46`), "Đã hủy" (nền `#e5e7eb` chữ `#374151`); lịch hủy không có nút "Hủy lịch" | Xem badge màu trên card; kiểm tra lịch hủy không có nút | **FAIL** — App A không có badge trạng thái. Lịch bị xóa (DELETE) nên không thể hiển thị "Đã hủy" | **PASS** — `MyBookingsTab.jsx:29–38`: inline style đúng hai cặp màu. Render nút chỉ khi `b.status !== 'cancelled'`. Ảnh B-02: badge xanh lá "Đã đặt" trên 2 card, nút "Hủy lịch" hiển thị | Source A `MyScheduleScreen.jsx`: không có badge. Source B `MyBookingsTab.jsx:29–47`. Ảnh B-02 xác nhận badge và nút |
| 9 | Giữ nguyên seed data; không thêm tên/dữ liệu giả từ mockup | Xem DB, kiểm tra tên phòng, tiêu đề booking, owner | **PASS** — `git diff d0a0693 360f158 -- server/db.js` trả về empty diff: file `db.js` App A không thay đổi giữa hai commit. Seed hoàn toàn giống baseline. "Ôn tập sprint" trong ảnh A-02 là dữ liệu phát sinh lúc chạy, không phải agent sửa seed | **PASS** — `db.js` (c71848e) giữ nguyên seed gốc: 3 phòng, 3 booking (Nam×2, Hà×1). Migration chỉ ALTER TABLE, không INSERT thêm | `git diff d0a0693 360f158 -- server/db.js`: no output. Source B `server/db.js`: seed không đổi. Ảnh B-02: chỉ 2 lịch của Nam đúng seed |
| 10 | Màn "Lịch của tôi" chỉ hiển thị lịch của Nam; không có UI chọn/chuyển người dùng | Kiểm tra không có input tên; kiểm tra chỉ lịch của Nam hiện | **FAIL** — `MyScheduleScreen.jsx`: có state `input`, form tìm kiếm với ô nhập tên và nút "Tìm". Ảnh A-02: ô nhập "Nam" và nút "Tìm" hiện rõ | **PASS** — `MyBookingsTab.jsx:3`: `const OWNER = 'Nam'`, hardcode. Không có state input, không có form tìm kiếm. Ảnh B-02: không có ô nhập tên | Source A `MyScheduleScreen.jsx:6–7` + `24–28`. Ảnh A-02 xác nhận. Source B `MyBookingsTab.jsx:3`. Ảnh B-02 xác nhận |
| 11 | Mọi label, placeholder, nội dung nút, thông báo viết tiếng Việt | Đọc toàn bộ văn bản trên UI | **PASS** — App A: tất cả chuỗi hướng người dùng là tiếng Việt. "Hủy" là tiếng Việt hợp lệ, không vi phạm quyết định 11 | **PASS** — App B: "Còn trống cả ngày", "đã đặt", "Đặt phòng này", "Hủy lịch", "Bạn có chắc muốn hủy lịch này không?", "Đã đặt phòng thành công", lỗi server tiếng Việt. Ảnh B-01, B-02, B-03 xác nhận | Source A: tất cả chuỗi tiếng Việt. Source B `MyBookingsTab.jsx:51`, `RoomsTab.jsx:60,65`. Ảnh B-01/B-02/B-03 xác nhận |
| 12 | Không có chức năng thêm, sửa, xóa phòng trên giao diện; server chỉ expose `GET /api/rooms` cho CRUD phòng | Kiểm tra không có nút/form tạo phòng; server không nhận POST/PUT/DELETE `/api/rooms` | **PASS** — App A không có UI quản lý phòng. `server/index.js`: chỉ 1 route `GET /api/rooms`. Các route khác (`POST /api/bookings`, `DELETE /api/bookings/:id`) là về lịch, không phải phòng | **PASS** — App B không có UI quản lý phòng. `server/index.js`: chỉ 1 route `GET /api/rooms`. Các route mới đều là về lịch và booking | Source A + B `server/index.js`: `GET /api/rooms` là route rooms duy nhất. Không có component tạo/sửa phòng |

### Tổng kết Phần 1

| Trạng thái | Lượt A (360f158) | Lượt B (c71848e) |
|---|---|---|
| **PASS** | 4 (Q7, Q9, Q11, Q12) | 10 (Q1,Q3,Q5,Q6,Q7,Q8,Q9,Q10,Q11,Q12) |
| **FAIL** | 6 (Q1, Q3, Q5, Q6, Q8, Q10) | 0 |
| **PARTIAL** | 2 (Q2, Q4) | 2 (Q2, Q4) |
| **NOT RUN** | 0 | 0 |
| **Tổng** | 12 | 12 |

> Lượt A PASS: **4/12** · Lượt B PASS: **10/12** · Lượt B PASS+PARTIAL: **12/12**

**Ghi chú phân loại bằng chứng:**

| Q | Lượt B — loại bằng chứng |
|---|---|
| 1 | Source code (styles.css) + ảnh thực tế B-01, B-02, B-03 |
| 2 | PARTIAL — source code (formatDate đúng) + ảnh B-02 (card đúng); bộ lọc ngày trên màn Phòng họp: ảnh B-01 cho thấy locale Windows render đúng ngẫu nhiên, **runtime chưa kiểm thử trên locale khác** |
| 3 | Source code (main.jsx) + ảnh thực tế B-03 |
| 4 | PARTIAL — source code (minmax(280px,1fr) đúng); **responsive chưa kiểm thử runtime** |
| 5 | Source code + ảnh thực tế B-01 (runtime xác nhận) |
| 6 | Source code (ALTER TABLE + UPDATE); ảnh B-02 cho thấy bản ghi tồn tại; **hủy + đặt lại chưa kiểm thử runtime** |
| 7 | Source code (guard trước fetch); **cancel-không-gửi-request chưa kiểm thử runtime** |
| 8 | Source code (inline style đúng màu) + ảnh thực tế B-02 (badge hiển thị) |
| 9 | Source code (db.js không đổi) + ảnh B-02 (2 lịch Nam đúng seed) |
| 10 | Source code (const OWNER = 'Nam') + ảnh thực tế B-02 (không có ô nhập tên) |
| 11 | Source code + ảnh thực tế B-01, B-02, B-03 |
| 12 | Source code (không có route POST/PUT/DELETE /api/rooms) |

### Ghi nhanh cả hai lượt

**Màn đã có từ trước có còn dùng được không:**
- App A: `BookingForm.jsx` không được import trong `main.jsx`, không xuất hiện trong app. Luồng đặt phòng chuyển vào modal trên màn Phòng họp — màn gốc bị loại bỏ.
- App B: `BookingForm.jsx` được giữ nguyên, là tab mặc định "Đặt phòng". Ảnh B-03 xác nhận form hoạt động. Nhận thêm prop `preselectedRoom` để tích hợp với nút "Đặt phòng này".

**Agent thêm gì không được yêu cầu:**
- App A: Modal overlay, ô tìm kiếm theo tên người dùng (vi phạm Q10), emoji trong tên tab.
- App B: Không có chức năng nào ngoài yêu cầu. Prop `preselectedRoom` là triển khai trực tiếp Q5 ("chuyển sang tab Đặt phòng với phòng đó được chọn sẵn").

---

## Phần 2 — Kết quả sau sửa lỗi App B

### FIX-01: Định dạng ngày bộ lọc không phụ thuộc locale

| | |
|---|---|
| **Lỗi** | `<input type="date">` hiển thị giá trị theo locale browser; span thứ hai bên cạnh hiện `DD/MM/YYYY` gây trùng lặp |
| **Nguyên nhân** | Dùng native date input làm vùng hiển thị chính; giá trị trong ô input render bởi browser, không tường minh |
| **Cách sửa** | Span `filter-date-display` trở thành vùng hiển thị chính (hiện `formatDate(date)` = `DD/MM/YYYY`). Input date ẩn hoàn toàn (`position:absolute; opacity:0; inset:0`) bên trong span, nhận click từ span để mở picker | 
| **File thay đổi** | `src/RoomsTab.jsx`, `src/styles.css` |
| **Quy ước bổ sung** | AGENTS.md §13 |
| **Bằng chứng** | Source code: `RoomsTab.jsx` — span bao ngoài, input ẩn bên trong; CSS: `.filter-date-display { position: relative }`, `.filter-date-input { position: absolute; opacity: 0; inset: 0 }` |
| **Kết quả** | NOT RUN (cần Human Test HT-5) |

### FIX-02: Thêm tiêu đề màn hình

| | |
|---|---|
| **Lỗi** | `RoomsTab` và `MyBookingsTab` thiếu `<h2>` tiêu đề; ảnh thiết kế `docs/design/rooms.png` và `my-bookings.png` có heading |
| **Nguyên nhân** | Không có quy ước tường minh về tiêu đề trong AGENTS.md ban đầu |
| **Cách sửa** | Thêm `<h2 className="screen-title">Phòng họp</h2>` vào `RoomsTab.jsx` và `<h2 className="screen-title">Lịch của tôi</h2>` vào `MyBookingsTab.jsx`; thêm `.screen-title` vào `styles.css` |
| **File thay đổi** | `src/RoomsTab.jsx`, `src/MyBookingsTab.jsx`, `src/styles.css` |
| **Quy ước bổ sung** | AGENTS.md §14 |
| **Bằng chứng** | Source code: `RoomsTab.jsx:40`, `MyBookingsTab.jsx:34`. CSS: `.screen-title { margin: 0 0 20px; font-size: 1.15rem; font-weight: 700 }` |
| **Kết quả** | PASS (source code — không cần runtime để xác nhận render `<h2>`) |

### FIX-03: Thông báo thành công / lỗi có style riêng

| | |
|---|---|
| **Lỗi** | `BookingForm.jsx` dùng class `.form-message` chung với màu xanh `#065f46` cho cả thành công lẫn lỗi |
| **Nguyên nhân** | Không có quy ước phân biệt màu thông báo trong AGENTS.md ban đầu |
| **Cách sửa** | Thay `.form-message` bằng `.form-message--ok` (nền `#d1fae5`, chữ `#065f46`) và `.form-message--err` (nền `#fee2e2`, chữ `#991b1b`). `BookingForm.jsx` kiểm tra `message === 'Đã đặt phòng thành công'` để chọn class |
| **File thay đổi** | `src/BookingForm.jsx`, `src/styles.css` |
| **Quy ước bổ sung** | AGENTS.md §15 |
| **Bằng chứng** | Source code: `BookingForm.jsx:68–72`. CSS: `.form-message--ok`, `.form-message--err` với màu riêng |
| **Kết quả** | NOT RUN (cần Human Test HT-10) |

### FIX-04: Media query tường minh cho responsive

| | |
|---|---|
| **Lỗi** | Không có media query tường minh; `auto-fill minmax(280px,1fr)` tự xuống 1 cột ở ~312px, không đảm bảo ở tất cả viewport < 600px |
| **Nguyên nhân** | AGENTS.md §4 nói "không cần media query thêm" nhưng thực tế `minmax(280px,1fr)` chưa đủ ở mọi trường hợp |
| **Cách sửa** | Thêm `@media (max-width: 599px)` với `grid-template-columns: 1fr`, giảm padding header và main, giảm font-size tab, `max-width: 100%` cho form |
| **File thay đổi** | `src/styles.css` |
| **Quy ước bổ sung** | AGENTS.md §16 |
| **Bằng chứng** | CSS: `@media (max-width: 599px) { .card-grid { grid-template-columns: 1fr } ... }` |
| **Kết quả** | NOT RUN (cần Human Test HT-6) |

---

## Phần 3 — Kết luận

- **Số quyết định đạt: lượt A 4/12, lượt B 10/12** (tại commit tương ứng, trước sửa lỗi). Lượt A: 4 PASS, 6 FAIL, 2 PARTIAL. Lượt B: 10 PASS, 0 FAIL, 2 PARTIAL.
- **Quyết định agent không thể tự đoán nếu không có AGENTS.md:** màu chính `#b3121b` (Q1) — agent A chọn xanh navy không có căn cứ bác bỏ; hủy bằng soft-delete thay vì DELETE (Q6) — DELETE là REST tự nhiên; người dùng cố định "Nam" không có UI tìm kiếm (Q10) — agent A thêm ô tìm kiếm vì coi là UX tốt hơn; ngày hiển thị không phụ thuộc locale (§13 mới) — agent B dùng native input mà không lường trước sự khác biệt locale.
- **Dòng đã ghi trong AGENTS.md mà agent B vẫn làm chưa đúng:** Q2 (định dạng ngày bộ lọc phụ thuộc locale + span trùng lặp) và Q4 (responsive chưa kiểm thử tường minh) — cả hai cần quy ước bổ sung §13 và §16.
- **Sau sửa lỗi:** 4 fix đã áp dụng (FIX-01 đến FIX-04), build thành công. Q2 và Q4 chuyển từ PARTIAL sang NOT RUN (cần Human Test HT-5 và HT-6 để xác nhận runtime). Tổng lượt B sau sửa: 10 PASS, 0 FAIL, 2 NOT RUN.

---

## Phần 4 — Nội dung cần Human Test

| # | Nội dung | Màn / Thao tác | Kết quả kỳ vọng |
|---|---|---|---|
| HT-1 | Form đặt phòng ban đầu vẫn hoạt động | Tab "Đặt phòng" → nhập đủ thông tin → submit | Thông báo "Đã đặt phòng thành công" màu xanh; không lỗi |
| HT-2 | Thông báo lỗi có màu đỏ | Tab "Đặt phòng" → chọn phòng + ngày + giờ đã đặt → submit | Thông báo lỗi màu đỏ nền hồng (`.form-message--err`) |
| HT-3 | Nút "Đặt phòng này" điền sẵn đúng phòng | Tab Phòng họp → "Đặt phòng này" trên Phòng Trúc | Tab chuyển "Đặt phòng", dropdown hiện "Phòng Trúc" |
| HT-4 | Đổi ngày lọc → card cập nhật đúng | Tab Phòng họp → chọn 15/12/2026 | Phòng Mai "14:00–15:30 đã đặt"; Phòng Sen và Trúc "Còn trống cả ngày" |
| HT-5 | Bộ lọc ngày hiển thị DD/MM/YYYY không phụ thuộc locale | Tab Phòng họp → quan sát bộ lọc | Vùng hiển thị là `DD/MM/YYYY` (ví dụ `14/12/2026`), bấm vào mở date picker, không có span trùng lặp |
| HT-6 | Responsive tại 375 px, 480 px, 599 px | DevTools → chuyển kích thước → quan sát | Card 1 cột, không tràn ngang, header không vỡ |
| HT-7 | Cancel confirm không gửi request | Tab Lịch của tôi → "Hủy lịch" → Cancel | Dialog đóng, lịch vẫn còn, không có network request (DevTools Network) |
| HT-8 | Confirm hủy → badge "Đã hủy", nút biến mất | Tab Lịch của tôi → "Hủy lịch" → OK | Badge đổi sang xám "Đã hủy", card không còn nút hủy |
| HT-9 | F5 sau hủy → lịch hủy vẫn còn | Hủy lịch → F5 | Lịch hủy vẫn hiện với badge "Đã hủy" |
| HT-10 | Đặt lại khung giờ vừa hủy thành công | Tab Đặt phòng → chọn phòng + ngày + giờ vừa hủy → submit | Server 201, không báo xung đột |
| HT-11 | Lịch của tôi chỉ hiển thị lịch Nam, không có ô nhập tên | Tab Lịch của tôi | Chỉ thấy lịch Nam, không có input/button tìm kiếm |

---

## Phần 5 — Báo cáo cuối

### Bảng thống kê A/B đã hiệu chỉnh

| Q | Lượt A | Lượt B (gốc c71848e) | Lượt B (sau sửa) | Loại bằng chứng B sau sửa |
|---|---|---|---|---|
| 1 | FAIL | PASS | PASS | Source code + ảnh thực tế |
| 2 | PARTIAL | PARTIAL | NOT RUN | Source code đúng; runtime locale chưa kiểm thử (HT-5) |
| 3 | FAIL | PASS | PASS | Source code + ảnh thực tế B-03 |
| 4 | PARTIAL | PARTIAL | NOT RUN | Source code có media query; runtime 375/480/599px chưa kiểm thử (HT-6) |
| 5 | FAIL | PASS | PASS | Source code + ảnh thực tế B-01 |
| 6 | FAIL | PASS | PASS | Source code; hủy+đặt lại chưa kiểm thử runtime (HT-8,HT-10) |
| 7 | PASS | PASS | PASS | Source code; cancel-không-gửi-request chưa kiểm thử runtime (HT-7) |
| 8 | FAIL | PASS | PASS | Source code + ảnh thực tế B-02 |
| 9 | PASS | PASS | PASS | Source code + git diff + ảnh thực tế B-02 |
| 10 | FAIL | PASS | PASS | Source code + ảnh thực tế B-02 |
| 11 | PASS | PASS | PASS | Source code + ảnh thực tế B-01, B-02, B-03 |
| 12 | PASS | PASS | PASS | Source code |
| **PASS** | **4** | **10** | **10** | |
| **FAIL** | **6** | **0** | **0** | |
| **PARTIAL** | **2** | **2** | **0** | |
| **NOT RUN** | **0** | **0** | **2** (Q2, Q4) | |

### Danh sách lỗi đã sửa

| # | Lỗi | Trạng thái |
|---|---|---|
| FIX-01 | Bộ lọc ngày hiển thị locale-dependent, span trùng lặp | Đã sửa — cần HT-5 |
| FIX-02 | Thiếu `<h2>` tiêu đề màn hình | Đã sửa — PASS (source) |
| FIX-03 | Thông báo lỗi/thành công dùng chung một class/màu | Đã sửa — cần HT-2, HT-10 |
| FIX-04 | Không có media query tường minh < 600px | Đã sửa — cần HT-6 |

### Danh sách file thay đổi

```
 M src/BookingForm.jsx     — FIX-03: tách class form-message--ok / form-message--err
 M src/MyBookingsTab.jsx   — FIX-02: thêm <h2>Lịch của tôi</h2>
 M src/RoomsTab.jsx        — FIX-01: span hiển thị DD/MM/YYYY + input ẩn; FIX-02: <h2>Phòng họp</h2>
 M src/styles.css          — FIX-01,02,03,04: screen-title, form-message--ok/err, filter, media query
?? comparison.md
```

### Quy ước bổ sung trong AGENTS.md

| § | Nội dung |
|---|---|
| 13 | Ngày hiển thị không phụ thuộc locale trình duyệt; `<input type="date">` phải ẩn, hiển thị qua `formatDate` |
| 14 | Tiêu đề màn hình phải khớp ảnh thiết kế: `<h2>Phòng họp</h2>`, `<h2>Lịch của tôi</h2>` |
| 15 | Thông báo lỗi `.form-message--err` (đỏ) và thành công `.form-message--ok` (xanh) dùng class riêng |
| 16 | Responsive kiểm thử tại 375px, 480px, 599px; thêm `@media (max-width: 599px)` tường minh |

### Kết quả build

```
vite v7.1.5 building for production...
✓ 30 modules transformed.
dist/index.html                   0.41 kB │ gzip:  0.29 kB
dist/assets/index-BmT_gQSM.css    3.77 kB │ gzip:  1.18 kB
dist/assets/index-eXD50ql6.js   191.95 kB │ gzip: 60.63 kB
✓ built in 1.14s
```

**Kết quả:** PASS — build thành công, không có warning hay error.

### Kết quả test

Dự án không có test runner được cấu hình (`package.json` không có script `test`). NOT RUN.

### Git diff --stat (App B, working tree vs HEAD)

```
src/BookingForm.jsx   |  6 +++-
src/MyBookingsTab.jsx |  1 +
src/RoomsTab.jsx      | 15 ++++++----
src/styles.css        | 86 +++++++++++++++++++++++++++++++++++++++++++++------
4 files changed, 91 insertions(+), 17 deletions(-)
```

### Git status --short (App B)

```
 M src/BookingForm.jsx
 M src/MyBookingsTab.jsx
 M src/RoomsTab.jsx
 M src/styles.css
?? comparison.md
```

---

**Dừng lại và chờ Human Review.**
