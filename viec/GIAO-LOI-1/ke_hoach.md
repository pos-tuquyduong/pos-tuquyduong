# GIAO-LOI-1 — kế hoạch (việc THƯỜNG, chạy thẳng)

## 0. Code đã đọc (lượt này, HEAD 433c413)
- `server/utils/ahamove.js:21–33` `goiTho`: mọi HTTP không ok → `AHAMOVE_TU_CHOI`; fetch ném (đứt mạng, hết giờ `AbortSignal.timeout`) hoặc thân hỏng → `AHAMOVE_MAT_MANG`.
- `server/utils/giaoHang.js:98–99` `loiAhamove` (dùng ở goiY :106, datDiemLay :115, taoBaoPhi :129/:151, goiXe :378, huyChuyenGiao :390).
- `giaoHang.js:370–378` goiXe catch: `AHAMOVE_MAT_MANG` → nhánh RIÊNG "chưa rõ đã gọi xe chưa" (loi_mang = 1 → lần sau kiểm theo mã theo dõi trước khi tạo — KET-NOI-1);
  còn lại → về trạng thái cũ + lời "Ahamove từ chối gọi xe — thử lại".
- `giaoHang.js:389–391` huyChuyenGiao: `AHAMOVE_TU_CHOI` → 409 `AHAMOVE_KHONG_HUY`.
- `server/routes/giao-hang.js:15` `tra` trả `kq.loi.body`; `server/routes/kh/giao.js:24` `traLoi` cũng trả `kq.loi.body` → thêm trường vào `body` là lộ sang /api/kh.
- `client/src/pages/BanHang/KhungGiao.jsx:81` dòng "Ahamove hiểu: …".
- `HOP_DONG_API_KH.md:100–101, 410–411` chỉ ghi MÃ `AHAMOVE_LOI` 502, KHÔNG ghi nguyên văn chữ cũ → không sửa hợp đồng.

## 1. Lệch phiếu cần nói rõ (xử lý an toàn, không dừng hỏi — LUAT_XAY_APP §8.3)
Phiếu A1 ghi "hết giờ / đứt mạng → mã `AHAMOVE_BAN`". Nhưng mã `AHAMOVE_MAT_MANG` là thứ goiXe dùng để biết "chưa rõ đã gọi xe chưa" — đổi nó thành BAN thì
hết giờ lúc tạo chuyến sẽ bị coi là "chưa tạo", bấm lại → TẠO CHUYẾN THỨ HAI (tiền thật). Phiếu Cấm đổi cách gọi xe. Nên:
- ahamove.js giữ `AHAMOVE_MAT_MANG` cho hết giờ / đứt mạng (cấp mã), thêm `AHAMOVE_BAN` cho HTTP 5xx / 429 / 408.
- Lời người đọc thấy: `AHAMOVE_BAN` và `AHAMOVE_MAT_MANG` CÙNG chữ "Máy chủ Ahamove đang bận — đợi 1 phút rồi bấm lại" (đúng A4: hết giờ → chữ bận);
  `ly_do` phân biệt `ban` / `mat_mang` (đúng ba giá trị phiếu A2 liệt kê). Nhánh mất mạng của goiXe giữ nguyên lời và mã 504.

## 2. Phương án
| Phần | A (chọn) | B |
|---|---|---|
| Phân loại | 1 hàm `laBan(status)` trong ahamove.js, gọi ở `goiTho` (~6 dòng) | tách phân loại ở từng nơi gọi — nhiều chỗ, lệch nhau (K4) |
| Chữ | hằng `CHU_AHAMOVE` + tham số `chuTuChoi` của `loiAhamove` (gọi xe truyền chữ gọi xe) (~8 dòng) | hàm lời riêng cho gọi xe — trùng lặp |
| ly_do | để CẠNH `body` (`kq.loi.ly_do`), chỉ `tra` của routes/giao-hang.js chép vào (~2 dòng) → /api/kh không thấy | thêm vào body rồi lọc ở kh/giao.js — phải sửa file ngoài Phạm vi |
| Màn | sửa 1 dòng KhungGiao.jsx + chú thích đầu file, build dist | — |
Tổng ~20 dòng code (< ngân sách 60).

Mã lỗi Ahamove trong thân (A1): đọc `code` (hoặc `error_code`; `title` là chữ tự do — không đọc) chỉ khi là một từ `[A-Za-z0-9_]` ≤ 40 ký tự có chữ cái → log `[GIAO] ahamove_loi status=<n> ma=<mã|->`.
Không in thân, địa chỉ, SĐT, khoá. Tài liệu developers.ahamove.com KHÔNG tải được từ máy (mạng chặn) → chưa xếp mã thân nào vào BAN (CHƯA KIỂM).

## 3. Ca thử `cong_cu/thu_GIAOLOI1.js` ↔ Nghiệm thu
- A1/A4 báo phí quầy: 500, 503, 599, 429, 408 → 502 AHAMOVE_LOI chữ bận, `ly_do: 'ban'`; đứt kết nối, hết giờ thật (10 s) → chữ bận, `ly_do: 'mat_mang'`;
  400, 422, 499 → chữ "không nhận địa chỉ", `ly_do: 'tu_choi'` (ngưỡng 499 / 500).
- A1 log: một dòng `[GIAO] ahamove_loi status=500 ma=SERVICE_BUSY`; thân Ahamove giả chứa địa chỉ + SĐT → log không có; mã có dấu cách → `ma=-`.
- A2 /api/kh/giao/bao-phi 503: thân đúng `{error, code}` (KHÔNG `ly_do`), chữ bận; 400 → chữ không nhận.
- A2 gọi xe: tạo chuyến 500 → 502 chữ bận + thẻ `loi` chữ bận, về trạng thái cũ; 400 → "Ahamove từ chối gọi xe — thử lại".
- A3 KhungGiao.jsx + dist: không còn "Ahamove hiểu", có "Cách quán".
- K5 (phải KHÔNG đổi): báo phí 200 như cũ; token hết hạn 401 lấy lại một lần vẫn chạy; gọi xe đứt kết nối → vẫn 504 AHAMOVE_MAT_MANG + loi_mang = 1;
  huỷ chuyến 400 → 409 AHAMOVE_KHONG_HUY; huỷ chuyến 503 → chữ bận (đổi có chủ ý: trước nói "không cho huỷ").
- Hai máy cùng bấm Tính phí lúc Ahamove 503 → cả hai chữ bận, không dòng báo phí.

## 4. Đường song song (K4)
Mọi chỗ gọi `loiAhamove` (6) + lời ghi thẻ goiXe :377 + nhánh `AHAMOVE_TU_CHOI` của huyChuyenGiao :390 + `if (e.status !== 401 …)` của `goi` (401 vẫn TU_CHOI có status).
`goiDiaChi` (gợi ý) cũng qua `goiTho` → cùng phân loại, cùng log.

## 5. Đột biến (`dot_bien.py`)
VS-5XX-TU-CHOI (xếp 5xx vào TU_CHOI) · VS-LOG-THAN (in thân vào log) · VS-DOI-CHU (đổi chữ chủ quán) · VS-NGUONG-499 (`>= 499`) · VS-LY-DO-KH (ly_do vào body → lộ /api/kh)
· VS-MAT-MANG-TU-CHOI (mất mạng → chữ từ chối) · BV-PHAN-LOAI (gỡ laBan) · BV-MAN (trả dòng "Ahamove hiểu").
