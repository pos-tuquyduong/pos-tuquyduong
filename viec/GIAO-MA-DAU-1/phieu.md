# GIAO-MA-DAU-1 — Máy chủ TỰ đưa mã vị trí (Plus Code) lên ĐẦU địa chỉ giao trước khi hỏi Ahamove (không phụ thuộc nhân viên / App nhớ)

<!-- Phiếu do chat POS bàn 48 soạn 07.12.2026 17:15 (main 3cc50d8b). Máy: Claude Code · OPUS. Không đổi luật tiền (chỉ chuẩn hoá chữ địa chỉ) → chạy thẳng.
     Chủ quán 07.12 17:06: "nên để tự động, vì không thể dặn được, sẽ có lúc nhớ lúc quên. Chúng ta khoá luôn mã ở đầu luôn".
     Bằng chứng: thư `claude/YEU_CAU_THU_AHAMOVE_GUI_APPKH_POS_07122026.md` — bản thử Ahamove 07.12: mã ở CUỐI bị bỏ qua với địa chỉ "ngách … ngõ …"
     (2/2: 1,76 km / 8,19 km thay vì theo mã); mã ở ĐẦU Ahamove theo mã 3/3.
     Code chat đã đọc (main 3cc50d8b): server/utils/giaoHang.js:261 `phanGiaiDiaChi` — cách 2 (không gợi ý Ahamove): `t = chu.trim().replace(/\s+/g, ' ')`, 5–200 ký tự
     → { dia_chi: t } ; :325 taoBaoPhi → aha.baoPhi({ giao: d }) và :338 lưu d.dia_chi vào pos_giao_bao_phi → :411 pos_giao_chuyen.dia_chi → :510 diemGiao → tạo chuyến.
     Quầy (routes/giao-hang.js) và App (routes/kh/giao.js) đều qua taoBaoPhi → MỘT chỗ vá là phanGiaiDiaChi. Cách 1 (mã gợi ý Ahamove) KHÔNG đụng. -->

**Không chờ duyệt** — làm hết.

## Nghiệm thu
- A1 Hàm thuần MỘT chỗ (vd `server/utils/maViTri.js` → `maViTriLenDau(chu)`): tìm mã Plus Code trong chữ địa chỉ — mã đầy đủ (8 ký tự bộ chữ Plus Code `23456789CFGHJMPQRVWX`
  + `+` + 2–3 ký tự) và mã rút gọn (4–6 ký tự + `+` + 2–3), không phân biệt hoa thường, đứng riêng (không dính chữ khác). Có ĐÚNG MỘT mã → đưa lên đầu dạng
  `<MÃ IN HOA>, <phần còn lại>` (bỏ dấu phẩy / khoảng trắng thừa chỗ mã cũ đứng, không để ", ," hay phẩy cuối); mã đã ở đầu → giữ nguyên (chỉ chuẩn hoá in hoa);
  không có mã → trả nguyên văn; có ≥ 2 mã khác nhau → trả nguyên văn (không đoán) — ghi Phát hiện. Hằng số bộ chữ có tên.
- A2 Gọi hàm trong `phanGiaiDiaChi` (cách 2) TRƯỚC khi kiểm độ dài 5–200 → địa chỉ lưu (`pos_giao_bao_phi`, `pos_giao_chuyen`), địa chỉ trả ra màn và địa chỉ gửi Ahamove
  (báo phí + tạo chuyến + gọi lại xe) là CÙNG một chuỗi đã chuẩn hoá. Không đổi gì ở cách 1 (mã gợi ý), không đổi `/api/kh` (dạng trả không đổi → không tăng hợp đồng;
  nếu máy thấy cần thì DỪNG hỏi).
- A3 Màn quầy: ô địa chỉ giao có một dòng gợi ý nhỏ "Có mã vị trí (vd 7PG7XRXQ+RC) thì dán vào đâu cũng được — máy tự xếp lên đầu". Ít chữ, vừa điện thoại 390 px.
  (Tìm đúng ô địa chỉ giao ở quầy — grep, không đoán file.)
- A4 Bài thử ĐỎ trên gốc (`cong_cu/thu_GIAOMADAU1.js`): mã cuối → lên đầu (3 ca y như thư thử 07.12: "Số 8 ngách 74/3 ngõ 74 Trường Chinh, Hà Nội, 7PG7XRXQ+RC" →
  "7PG7XRXQ+RC, Số 8 ngách 74/3 ngõ 74 Trường Chinh, Hà Nội"); mã giữa; mã chữ thường → in hoa; mã đã đầu → không đổi; không mã → nguyên văn (kể cả "12/34" và số điện thoại
  có dấu +84 — KHÔNG bị nhận nhầm là mã); hai mã → nguyên văn; mã rút gọn "XRXQ+RC Hà Nội"; chữ sau khi xếp vẫn ≤ 200; đi qua taoBaoPhi giả → chuỗi gửi Ahamove giả
  và chuỗi lưu bằng nhau, mã ở đầu. Đột biến VS + BV (bỏ gọi hàm ở phanGiaiDiaChi → BẮT; nới bộ chữ → BẮT ca +84). `npm test`, `--day-du`, `/ra-soat`, `cong.js chay` ĐẠT.
- A5 1–2 thao tác chủ quán thử tay ở quầy (bản thử Ahamove): gõ địa chỉ có mã ở cuối → bấm Tính phí → thấy địa chỉ hiện mã ở đầu, km đúng theo mã.

## KHÔNG làm
- Không đổi luật phí / km / mã giảm Ahamove. Không đổi cách 1 (gợi ý Ahamove). Không đổi App KH (chat App KH tự sửa phía App).

## Phạm vi
- viec/GIAO-MA-DAU-1/**
- server/utils/maViTri.js
- server/utils/giaoHang.js
- client/src/pages/**/*.jsx
- client/dist/**
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~60 dòng code + ~150 dòng thử.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
không

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Không sửa LUAT_XAY_APP.md, LICH_KHAI_TRUONG.md, QUYET_DINH_CHU_QUAN.md, HOP_DONG_API_KH.md.
