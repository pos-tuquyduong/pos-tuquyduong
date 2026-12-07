# Thư POS → App KH (ANH-APP-1, gộp ANH-O-1 — 07.12.2026) — chủ quán chuyển giúp

**Việc:** ảnh và thông tin quán do chủ quán đặt ở POS nay TỰ sang App. Hợp đồng `/api/kh` lên **v43** (v42 để dành cho THONG-TIN-MON-1 đang làm).
Chỉ THÊM trường và một cửa mới; không xoá / đổi tên trường, không mã lỗi mới — App đang chạy không phải sửa gì vẫn chạy nguyên.

**NGUYÊN TẮC chủ quán (giữ cho mọi việc sau):** thêm / sửa / ẩn nhóm, món, ảnh, hạng, gói nạp, quà ở POS → App TỰ thấy, KHÔNG cần App sửa code,
KHÔNG cần bản hợp đồng mới. App vẽ theo MẢNG POS trả về, không giữ danh sách mã cứng.

## 1. Trường mới

`anh` ở mọi chỗ dưới đây = đường dẫn tương đối của máy chủ POS (ghép sau `https://www.pos-tuquyduong.io.vn`) hoặc `null` (chưa ảnh → App vẽ hình
mặc định của mình). Đọc ảnh KHÔNG cần token. Đường mang phiên bản: quán đổi ảnh thì đường đổi (đường cũ trả 404) → App nhớ ảnh lâu được.
Kho ảnh POS trục trặc → `anh` null, danh sách vẫn trả bình thường. Ảnh ≤ 200 KB, JPEG / PNG / WebP.

| Cửa | Thêm | Ghi chú |
|---|---|---|
| `GET /menu` | cấp ngoài `nhom_ds[] { ma, ten, anh, thu_tu }` | nhóm có ít nhất một món trong `data[]`, xếp theo `thu_tu` (thứ tự nhóm chủ quán sắp ở Kho › Món & công thức; ở quầy tab Topping luôn đứng sau các nhóm — App tự chọn chỗ đặt); `ma` = `data[].nhom`. Có nhóm `topping` khi quán bán topping riêng. Nhóm mới ở POS tự có; nhóm tắt "Hiện trên App" hoặc hết món tự mất. |
| `GET /menu` | cấp ngoài `o_co_dinh { tat_ca, nap, the }` | ảnh 3 ô cố định: ô "Tất cả", ô "Nạp tiền", ô "Thẻ thành viên" — mỗi khoá là `anh` hoặc `null` |
| `GET /hang` | `data[].anh` | ảnh từng hạng thẻ |
| `GET /goi-nap` | `data[].anh` | ảnh từng gói nạp |
| `GET /qua` | `data[].anh` | ảnh từng quà đổi điểm (quà bị ẩn bằng nút thùng rác ở POS thì ảnh cũng xoá theo; tắt tạm bằng nút bật / tắt thì giữ ảnh) |

## 2. Cửa mới `GET /quan`

- Không token; dùng chung trần lượt với `/menu` (≤ 300 lần / phút mỗi IP, vượt → 429 `QUA_NHIEU_LAN`).
- Trả `{ success, ten, dia_chi, dien_thoai, zalo, email }` — chuỗi hoặc `null` (trống / chỉ khoảng trắng → `null`).
- `ten`, `dia_chi`, `dien_thoai` lấy từ thông tin cửa hàng của POS. **Lưu ý:** hôm nay màn POS CHƯA có ô sửa ba thông tin này (chữ tên quán / địa chỉ ở
  "In bill & tem" là bản riêng của tờ in, không phải nguồn của `/quan`). POS sẽ làm ô sửa ở việc sau; tên trường giữ nguyên.
- `zalo`, `email` hôm nay luôn `null` (POS chưa có ô nhập). Khi POS có, trường tự có giá trị — App nên vẽ sẵn: `null` thì ẩn dòng.

## 3. Chỗ chủ quán sửa ảnh trên màn POS (để App ghi 🔒 ở /admin)

Chỉ tài khoản **chủ quán** tải / đổi / xoá ảnh được; quản lý thấy ảnh nhưng không sửa.

| Ảnh trên App | Đường đi trên POS | Bấm gì |
|---|---|---|
| Ô "Tất cả" (`o_co_dinh.tat_ca`) | **Kho › Thiết lập › Món & công thức** | ô ảnh "Ảnh ô Tất cả — hiện ở thanh nhóm màn Bán hàng và trên web" ngay dưới hàng nút |
| Ảnh từng nhóm món (`nhom_ds[].anh`), kể cả nhóm **Topping** | **Kho › Thiết lập › Món & công thức** | bấm bút chì ✎ cạnh tên nhóm → ô ảnh nhóm (nhóm Topping: dòng "Ảnh nhóm Topping — hiện ở thanh nhóm màn Bán hàng và trên web") |
| Ô "Nạp tiền" (`o_co_dinh.nap`) | **Quản lý › Khách & thẻ › Gói nạp tiền** | ô ảnh "Ảnh ô Nạp tiền — hiện ở thanh nhóm màn Bán hàng và trên web" đầu thẻ |
| Ảnh từng gói nạp (`/goi-nap` `anh`) | **Quản lý › Khách & thẻ › Gói nạp tiền** | ô ảnh trên mỗi dòng gói |
| Ô "Thẻ thành viên" (`o_co_dinh.the`) | **Quản lý › Khách & thẻ › Hạng thành viên** | ô ảnh "Ảnh ô Thẻ thành viên — hiện ở thanh nhóm màn Bán hàng và trên web" đầu thẻ |
| Ảnh từng hạng thẻ (`/hang` `anh`) | **Quản lý › Khách & thẻ › Hạng thành viên** | ô ảnh trên mỗi thẻ hạng |
| Ảnh từng quà đổi điểm (`/qua` `anh`) | **Quản lý › Khách & thẻ › Điểm & quà › thẻ "Kho quà"** | ô ảnh tròn trước tên mỗi quà (trên bảng có dòng "Ảnh quà (ô tròn trước tên) — khách thấy trong mục Đổi quà trên web") |
| Tên / địa chỉ / SĐT quán (`/quan`) | chưa có ô sửa trên POS (mục 2) | — |

## 4. App cần làm gì

1. Đọc `nhom_ds` để vẽ hàng tab nhóm (thay danh sách nhóm viết cứng nếu có), ảnh theo `anh`, `null` → hình mặc định.
2. Vẽ ảnh 3 ô cố định từ `o_co_dinh`; ảnh hạng / gói nạp / quà từ `anh` của từng dòng.
3. Trang thông tin quán đọc `GET /quan`; trường `null` thì ẩn.
4. Ở /admin của App: ghi 🔒 "sửa ở POS" kèm đường đi ở bảng mục 3.

Câu hỏi hoặc cần thêm: trả lời bằng file `YEU_CAU_APPKH_*.md` qua chủ quán.
