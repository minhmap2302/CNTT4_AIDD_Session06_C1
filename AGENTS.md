# AGENTS.md

Tài liệu này ghi lại các quyết định thiết kế chưa thể hiện trong code hiện tại.
Mỗi quyết định có nguồn kiểm chứng công khai để tra cứu khi cần.

---

## 1. Màu chính `#b3121b` cho nút và tab đang chọn

Áp dụng cho: nút submit trên form Đặt phòng, nút "Đặt phòng này" và "Hủy lịch" trên card,
logo "Đặt phòng họp" trên header, và tab đang active trong thanh điều hướng (gạch chân + tô màu).
Màu chữ trên nền đỏ dùng `#ffffff`.
Hai tab còn lại dùng màu chữ mặc định, không tô nền.

> Nguồn: [WebAIM Contrast Checker](https://webaim.org/resources/contrastchecker/) —
> cặp `#ffffff` / `#b3121b` đạt tỉ lệ tương phản > 4.5:1, đủ tiêu chuẩn WCAG AA.

---

## 2. Hiển thị ngày dạng `DD/MM/YYYY`, lưu trữ giữ `YYYY-MM-DD`

Mọi ngày hiển thị ra giao diện (card lịch, bộ lọc ngày trên màn Phòng họp) dùng `DD/MM/YYYY`
(ví dụ `14/12/2026`). Dữ liệu gửi lên server và lưu trong DB vẫn là `YYYY-MM-DD`.
Chuyển đổi thực hiện ở tầng hiển thị bằng JS thuần, không cần thư viện ngày tháng.

> Nguồn: [MDN – Date.prototype.toLocaleDateString](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/toLocaleDateString) —
> `new Date('2026-12-14').toLocaleDateString('vi-VN')` trả về `'14/12/2026'`.

---

## 3. Điều hướng gồm ba tab: Đặt phòng · Phòng họp · Lịch của tôi

Header cố định ở trên cùng, hiển thị ở mọi màn hình.
Tab mặc định khi mở app là **Đặt phòng** (form hiện tại vẫn hoạt động nguyên vẹn).
Trạng thái tab hiện tại quản lý bằng `useState` ở component gốc — chưa cần router vì
đây là SPA nhỏ, không cần URL riêng cho từng tab.

> Nguồn: [React docs – State: A Component's Memory](https://react.dev/learn/state-a-components-memory)

---

## 4. Danh sách phòng và danh sách lịch trình bày bằng card, không dùng bảng

Mỗi phòng hoặc mỗi lịch là một `<div>` card có viền bo tròn, xếp theo lưới CSS Grid với
`grid-template-columns: repeat(auto-fill, minmax(280px, 1fr))`.
Trên màn hình nhỏ (< 600 px) tự xuống một cột mà không cần media query thêm.

> Nguồn: [MDN – repeat() / auto-fill](https://developer.mozilla.org/en-US/docs/Web/CSS/repeat) —
> `auto-fill` + `minmax` cho phép lưới tự co về một cột khi không đủ chỗ.

---

## 5. Màn Phòng họp cho phép chọn ngày; mỗi card phòng hiển thị sức chứa và tình trạng trong ngày

Người dùng chọn ngày muốn xem (mặc định là hôm nay).
Mỗi card phòng hiển thị: tên phòng, sức chứa, và danh sách các khung giờ đã đặt trong ngày đó
(dạng `HH:MM–HH:MM đã đặt`) hoặc "Còn trống cả ngày" nếu không có lịch nào.
Chỉ tính các booking có `status = 'active'`; lịch đã hủy không hiển thị là "đã đặt".
Nút "Đặt phòng này" trên card chuyển sang tab Đặt phòng với phòng đó được chọn sẵn.

> Nguồn: [MDN – URL.searchParams](https://developer.mozilla.org/en-US/docs/Web/API/URL/searchParams) —
> cách đọc query string trong `node:http` để lọc booking theo ngày phía server.

---

## 6. Hủy lịch cập nhật `status = 'cancelled'`, không xóa bản ghi; lịch hủy không chiếm khung giờ

Bảng `bookings` cần thêm cột `status TEXT NOT NULL DEFAULT 'active'`.
Hủy lịch chỉ set `status = 'cancelled'`, không chạy `DELETE`.
Truy vấn kiểm tra xung đột khi đặt phòng mới phải thêm điều kiện `AND status = 'active'`
để lịch đã hủy không còn chặn khung giờ đó.

> Nguồn: [SQLite docs – ALTER TABLE](https://www.sqlite.org/lang_altertable.html) —
> `ALTER TABLE bookings ADD COLUMN status TEXT NOT NULL DEFAULT 'active'`
> thêm cột vào bảng đã tồn tại mà không mất dữ liệu.

---

## 7. Phải xác nhận trước khi hủy; người dùng từ chối thì không gọi API

Khi bấm "Hủy lịch", hiển thị `window.confirm('Bạn có chắc muốn hủy lịch này không?')`.
Chỉ gửi request lên server khi người dùng bấm OK.
Nếu bấm Hủy/Cancel, không có thay đổi nào xảy ra.

> Nguồn: [MDN – window.confirm](https://developer.mozilla.org/en-US/docs/Web/API/Window/confirm) —
> trả về `true` (OK) hoặc `false` (Cancel), dùng để guard trước khi fetch.

---

## 8. Badge trạng thái trên card lịch: "Đã đặt" (xanh lá) và "Đã hủy" (xám)

Mỗi card trong màn Lịch của tôi có badge nhỏ:
- `Đã đặt` — nền `#d1fae5`, chữ `#065f46`
- `Đã hủy` — nền `#e5e7eb`, chữ `#374151`

Lịch có `status = 'cancelled'` không hiển thị nút "Hủy lịch" (xem ảnh `docs/design/my-bookings.png`).

> Nguồn: [MDN – CSS background-color](https://developer.mozilla.org/en-US/docs/Web/CSS/background-color) —
> màu badge tự viết CSS inline hoặc class, không dùng framework.

---

## 9. Giữ nguyên seed data hiện tại; không chép thêm tên, ảnh hay dữ liệu giả từ mockup

Seed hiện tại trong `db.js` (ba phòng + các booking mẫu của Nam và Hà) được giữ nguyên
để phát triển và kiểm thử cục bộ.
Không được lấy tên người, tiêu đề lịch, hay bất kỳ nội dung nào từ mockup/ảnh thiết kế
rồi thêm vào code hoặc seed thêm dữ liệu mới.

> Nguồn: [12-factor App – Dev/prod parity](https://12factor.net/dev-prod-parity) —
> seed chỉ nên phục vụ phát triển, không phản ánh dữ liệu thật.

---

## 10. Màn Lịch của tôi chỉ hiển thị lịch của Nam; không có UI chọn hoặc chuyển người dùng

Query lấy lịch dùng `WHERE owner = 'Nam'` (giá trị cố định, giống cách `BookingForm.jsx`
đã hardcode `owner: 'Nam'`).
Không xây dựng màn đăng nhập, không có dropdown hay input để đổi tên người dùng.

> Nguồn: [React docs – Passing Props](https://react.dev/learn/passing-props-to-a-component) —
> `owner` được truyền xuống như prop hoặc hằng số, không phải state do người dùng nhập.

---

## 11. Giao diện các màn mới và mọi thông báo viết bằng tiếng Việt

Tất cả label, placeholder, nội dung nút, thông báo lỗi và thành công trên các màn mới
(Phòng họp, Lịch của tôi) đều viết tiếng Việt.
Server đã trả lỗi tiếng Việt; frontend không được thêm chuỗi tiếng Anh hướng tới người dùng.

> Nguồn: [MDN – lang attribute](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/lang) —
> `index.html` đã khai báo `<html lang="vi">`, toàn bộ nội dung văn bản phải nhất quán.

---

## 12. Không có chức năng thêm, sửa hoặc xóa phòng họp trên giao diện

App chỉ hiển thị danh sách phòng do server cung cấp. Không có nút, form hay route nào
cho phép tạo phòng mới, chỉnh sửa tên/sức chứa, hoặc xóa phòng.
Server hiện tại chỉ có `GET /api/rooms` và đây là trạng thái đúng, không cần mở rộng.

> Nguồn: [REST API conventions – read-only resource](https://restfulapi.net/http-methods/) —
> resource chỉ đọc chỉ cần expose GET, không cần POST/PUT/DELETE.

---

## 13. Ngày hiển thị không được phụ thuộc vào locale trình duyệt

Mọi ngày hiển thị ra giao diện phải dùng hàm `formatDate` tự viết trả về `DD/MM/YYYY`,
không dùng `Date.toLocaleDateString()` không tham số hoặc `<input type="date">` làm nơi
hiển thị chính vì giá trị hiện trong ô input phụ thuộc vào locale hệ điều hành.
Khi dùng `<input type="date">` để pick, phải ẩn ô input và hiển thị giá trị `DD/MM/YYYY`
bằng một phần tử riêng bên ngoài.

> Nguồn: [MDN – `<input type="date">` – Localization](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/date#localization) —
> giá trị hiển thị trong ô date input phụ thuộc locale UA; không nhất quán giữa các hệ điều hành.

---

## 14. Tiêu đề màn hình phải khớp ảnh thiết kế

Mỗi màn có `<h2>` tiêu đề hiển thị bên dưới header:
- Màn Phòng họp: `<h2>Phòng họp</h2>`
- Màn Lịch của tôi: `<h2>Lịch của tôi</h2>`

Tiêu đề nằm trong component tương ứng, không đặt trong header chung.

> Nguồn: [MDN – Heading elements](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/Heading_Elements) —
> `<h2>` đánh dấu tiêu đề cấp hai của từng màn, hỗ trợ accessibility và screen reader.

---

## 15. Thông báo lỗi và thành công dùng class CSS riêng, không dùng chung một class

Thông báo thành công dùng class `.form-message--ok`: nền `#d1fae5`, chữ `#065f46`.
Thông báo lỗi dùng class `.form-message--err`: nền `#fee2e2`, chữ `#991b1b`.
Không dùng chung một class cho cả hai trạng thái.

> Nguồn: [WCAG 1.4.1 – Use of Color](https://www.w3.org/WAI/WCAG21/Understanding/use-of-color.html) —
> không được chỉ dùng màu sắc để phân biệt trạng thái; nền + màu chữ kết hợp đủ contrast là cách đúng.

---

## 16. Responsive phải kiểm thử tại 375 px, 480 px và 599 px

Card grid chuyển sang 1 cột dưới 600 px bằng `@media (max-width: 599px)`.
`auto-fill minmax(280px,1fr)` tự xuống 1 cột ở nhiều viewport nhưng không đảm bảo
trên mọi browser; media query tường minh là lưới an toàn.
Padding và font-size header thu nhỏ trên mobile để tránh tràn ngang.
Kiểm thử bằng DevTools tại đúng 3 kích thước 375 px, 480 px, 599 px trước khi merge.

> Nguồn: [MDN – Media queries](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_media_queries/Using_media_queries) —
> `max-width: 599px` đảm bảo breakpoint dưới 600 px không phụ thuộc tính toán của `minmax`.
