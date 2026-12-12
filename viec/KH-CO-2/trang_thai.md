# KH-CO-2 — trạng thái

## Đối chiếu bản chụp (bước 1)
- nhánh `viec/KH-CO-2`, cây sạch; HEAD d9a9b38 = FETCH_HEAD d9a9b38 → không kéo.
```
d9a9b38 PHIEU: KH-CO-2 — /api/kh v56: co[].uu_dai + mon[].co ở /don/:ma (thư App KH 11.12d), chat duyệt kế hoạch thay
d03494d Merge pull request #223 from pos-tuquyduong/viec/SDC-MA-1
e33ab8a PHIEU: SDC-MA-1 — ghép nối đuôi sau DON-THU-2 (#222), HEAD ĐÃ KIỂM af5a1858
```

## Kế hoạch
`ke_hoach.md` (chat duyệt thay). Agent soát kế hoạch: không ngoài Phạm vi; thiếu ca "đợt KHÔNG + Hạng thẻ" với khách hạng → đã thêm (trường hợp [4]);
nhắc gắn bài vào `kiem_tra_truoc_khi_giao.js` → đã gắn; ca D phải dùng đơn đã trả (đơn chưa trả ghi `don_gia` = giá gốc) → bài dùng đơn ví + PIN.

## Phát hiện
- Topping bán riêng (`la_topping` + `gia_ban_rieng`) nếu có cỡ: `/menu` hiện `co[]` theo giá cỡ, còn đơn tính giá bán riêng (`orders.js` đoạn `giaBanRieng`) —
  lệch này có sẵn từ `co[].gia_hang` (CO-LY-1), không do việc này. Ngoài Phạm vi (orders.js) — ghi để chat xem.
- (thêm 12.12) Thư App ghi `GET /voucher` `data[]` có `valid_to` — code KHÔNG trả: `server/utils/diemKhach.js` tách `valid_to` ra khỏi từng dòng
  `data[]`; `valid_to` chỉ có ở `ma_khach_moi[]` và ở `data` của `POST /nhan-ma-bill`. Hợp đồng ghi đúng code (không có `valid_to` trong `data[]`), bài
  thử khoá điều đó. App cần hạn dùng mã thì đọc `expires_at` — cần thêm `valid_to` vào `data[]` là việc đổi cửa, chat quyết.
- (thêm 12.12) Thư ghi câu CHUA_DONG_Y ở `server/utils/dongY.js` — thực tế ở `server/routes/kh/loi.js` (`dongY.js` chỉ có hàm đọc / kiểm đồng ý).
- (thêm 12.12) Lời báo Lưu (`AppKhachHang.jsx:47`) và đoạn hướng dẫn cạnh ô còn nói "số bản chính sách" — người soát vòng 2 bắt (K4), ĐÃ SỬA ở vòng 2
  (chỉ đổi chữ, ca U6).
- (soát vòng 2) `viec/DONG-Y-2/dot_bien.py` đột biến `VS-LOI-CU` neo vào câu CHUA_DONG_Y cũ → chạy lại bộ DONG-Y-2 sẽ ra HỎNG (khớp 0). Ngoài Phạm vi
  (hồ sơ việc cũ) — không sửa; `kiem_neo.py` (HOC-2b) chưa quét DONG-Y-2.
- (soát vòng 2) Chú thích `server/routes/settings.js` (khối khoá `dong_y_bat_buoc`) còn tả nhãn cũ "Bắt buộc đồng ý Chính sách riêng tư từ bản số" —
  ngoài Phạm vi, không sửa. Chú thích cùng nghĩa trong `cong_cu/thu_NHUCAU1.js` đã sửa.
- (soát vòng 2) Khối máy đọc `/toi` ghi `khach.hoa_don` như trường luôn có (phiếu mục 7 đòi), nhưng code chỉ thêm khoá này khi Cài đặt `hoa_don_hien`
  = 1 (`server/routes/kh/index.js`, mặc định tắt) — bộ kiểm của App KH đọc khối này chạy trên POS tắt công tắc sẽ ĐỎ oan. Bài POS bật công tắc trong
  chuẩn bị. "Ghi chú v56" của hợp đồng có nói "chỉ khi quán bật". `PUT /toi` cũng trả `hoa_don` khi bật nhưng hợp đồng chỉ ghi `GET /toi`. Chat báo App KH.
- (soát vòng 2) Nhãn ô ghi cứng "Chính sách riêng tư bản 3 = số 2" (phiếu đòi nguyên văn) — App ra bản chính sách 4 thì nhãn sai, phải sửa code.

## Chỗ vá → đột biến (`viec/KH-CO-2/dot_bien.py`, đối chứng XANH KHCO2 28/28 · NHUCAU1 154/154 · DONGY2 44/44, BẮT 13/13)
| Chỗ vá | Đột biến | Ca bắt |
|---|---|---|
| `server/routes/kh/index.js` monKhach `co[].uu_dai` | `VS-CO-GIA-MON` (giá món thay giá cỡ) | M1 |
| như trên | `VS-CO-BO-GV` (bỏ `gv`) | M2 |
| như trên | `BV-CO-UUDAI` (gỡ trường) | M1 |
| `server/utils/donApp.js` chiTietDon nhánh đơn thật `co: d.co_ma ?? null` | `BV-DON-CO-THAT` | O1 |
| như trên | `VS-DON-CO-AN-NULL` (bỏ khoá khi null) | O2 |
| chiTietDon nhánh đơn chưa trả `co: d.co ?? null` | `BV-DON-CO-THAN` | O4 |
| topping con KHÔNG có `co` | `VS-TOPPING-CO` | O3 |
| (thêm 12.12) `client/src/pages/CaiDat/AppKhachHang.jsx` nhãn ô `dong_y_bat_buoc` | `BV-NHAN-DONG-Y` (trả nhãn cũ) | NHUCAU1 U5 |
| như trên | `VS-NHAN-DONG-Y-SOT` (nhãn mới nhưng còn sót `(0 = tắt)`) | NHUCAU1 U5 |
| (thêm 12.12) `server/routes/kh/loi.js` câu `CHUA_DONG_Y` | `BV-CAU-DONG-Y` (trả câu cũ) | DONGY2 E5 |
| như trên | `VS-CAU-DONG-Y-THIEU` (chỉ nêu Chính sách riêng tư) | DONGY2 E5 |
| (soát vòng 2) `AppKhachHang.jsx` đoạn hướng dẫn cạnh ô | `VS-HUONG-DAN-CU` (trả câu "Gõ ĐÚNG số bản chính sách") | NHUCAU1 U6 |
| (soát vòng 2) `AppKhachHang.jsx` lời báo sau khi Lưu | `BV-BAO-LUU-CU` (trả "Chính sách riêng tư từ bản ${v}") | NHUCAU1 U6 |

Tên đột biến: VS-CO-GIA-MON · VS-CO-BO-GV · BV-CO-UUDAI · BV-DON-CO-THAT · BV-DON-CO-THAN · VS-DON-CO-AN-NULL · VS-TOPPING-CO · BV-NHAN-DONG-Y · VS-NHAN-DONG-Y-SOT · BV-CAU-DONG-Y · VS-CAU-DONG-Y-THIEU · VS-HUONG-DAN-CU · BV-BAO-LUU-CU
(Hợp đồng v56 bổ sung — tài liệu, không phải code chạy — khoá bằng ca `v56 bổ sung` của thu_HOPDONG_KH.js, đỏ trên gốc 1eb7c473.)

## Soát độc lập (/ra-soat) — vòng 1 (báo cáo người soát, chép nguyên phần kết luận)
```
ĐẠT
LỖI TÌM ĐƯỢC:  không có lỗi chặn. Hai lỗi nhẹ tài liệu:
  - HOP_DONG_API_KH.md:85 — "Cỡ Thường: co[0].uu_dai luôn bằng uu_dai của món" + "đơn giá dòng máy chủ ghi đúng bằng số này" sai ở biên: món có cỡ
    rồi chuyển sang nhóm Topping (pos_mon_co còn dòng — kho/mon.js:321 chỉ ghiCoMon khi thân có co; coLy.js:83 chỉ chặn lúc GHI); index.js:107
    monKhach({ ...p, price: p.gia_ban_rieng }) → uu_dai món theo giá bán riêng, co[0].gia = p.price (coLy.js:46); đơn tính giá bán riêng (orders.js:532).
    Lệch có sẵn từ co[].gia_hang (CO-LY-1, đã ở Phát hiện); chữ "luôn" là khẳng định mới → nói rõ trừ topping bán riêng — K1.
  - HOP_DONG_API_KH.md:4 — NGAY: 2026-12-11 chưa đổi theo v56.
NGHI NGỜ:
  - Ca D so don_gia (cột máy chủ ghi) + số tay, chưa so tong báo giá / đơn (tiền thật) — thêm vế tong sẽ bắt lệch "hiện" với "thu".
  - O3 (topping không co) chỉ phủ đơn đã trả; O4 đơn chưa trả không có topping.
  - Thẻ / nạp / gift co: null đúng code nhưng không có ca trong thu_KHCO2 (chỉ I2 của thu_HOPDONG_KH kiểm khoá có mặt).
  - Cỡ Thường của món nhiều cỡ trả "thuong" (không null) — đúng hợp đồng, không có ca khoá.
  - Khối máy đọc /menu không có data[].co[].uu_dai — lý do ở ke_hoach.md đúng (co null ở món một cỡ → phép "mảng không rỗng" đỏ oan); chat nên biết.
NGHIỆM THU:    8/8 mục có bằng chứng · mục thiếu: không
CHƯA SOÁT ĐƯỢC: npm test / --day-du / cong.js chay (phiên chính chạy); đỏ trên gốc của thu_COLY1 H1b + thu_HOPDONG_KH v56 chỉ đọc bang_chung_do.txt;
  Turso / production; App KH thật ("Đặt lại" khi cỡ cũ đã ẩn → 400 CO_KHONG_BAN).
BÀI HỌC:  KHOÁ — bài đối chiếu "giá App hiện = quầy thu" so cả tong báo giá + đơn; KHOÁ — O4 có topping;
  NGUYÊN TẮC (K1) — câu hợp đồng có "luôn" / "đúng bằng" phải rà mọi đường dựng ra số đó (kể cả nhánh ghi đè giá như topping bán riêng),
  không rà được thì ghi phạm vi.
```
**Đã xử lý ngay (vòng sửa nhẹ, commit fe5dbff):** ca D1–D5 so thêm `bg.j.tong` và `don.tong` = số tay; O4 có topping và khoá "topping không `co`" ở nhánh
đơn chưa trả; hợp đồng bỏ chữ "luôn", ghi rõ ngoại lệ món `nhom: "topping"` bán riêng; NGAY 2026-12-12. Chạy lại: thu_KHCO2 28/28 xanh, trên gốc 5 đạt ·
23 hỏng; dot_bien.py đối chứng XANH · BẮT 7/7; thu_HOPDONG_KH 219/0. Ca thẻ / nạp / gift và "thuong" không thêm (đúng code, ngoài nghiệm thu — ghi đây).

## Soát bảo mật (/soat-bao-mat)
Bước 2 (subagent tìm lỗ hổng, đọc diff d9a9b38^..HEAD): **Không tìm thấy lỗ hổng.** Trước lọc: 0 · sau lọc: 0 (không cần bước 3).
Trích báo cáo: `/menu` `co[].uu_dai` dùng cùng uuDaiKhach — chỉ giá sau ưu đãi / % / giá theo hạng, không lộ giá vốn / mã nội bộ / dữ liệu khách, máy chủ
không đọc lại khi tạo đơn; `/don/:ma` thêm cột `oi.co_ma` vào câu SELECT có sẵn (không ghép chuỗi); phân quyền giữ nguyên — `chiTietDon(req.khach.phone, …)`
lấy SĐT từ token, `CAU_DON` lọc `o.customer_phone = ?` / `a.phone = ?` → khách A không đọc được đơn khách B (ca O6 404); không route mới, không đổi xác
thực, không đường ghi tiền mới.
SOÁT BẢO MẬT: ĐẠT

## Câu hỏi
- **Phiếu chưa có phần thêm 12.12.** Chat dặn máy tự commit `PHIEU: KH-CO-2 — thêm việc nhỏ thư App 12.12`, nhưng người gác `G1-PHIEU` chặn mọi sửa
  phiếu. Máy soạn nguyên văn ở `viec/KH-CO-2/phieu_them_12_12.md` (nghiệm thu 5–7 + Phạm vi `client/src/pages/CaiDat/AppKhachHang.jsx`,
  `client/dist/**`, `server/routes/kh/loi.js` — thư ghi `server/utils/dongY.js` nhưng câu nằm ở `loi.js`). **Chat dán vào phiếu rồi commit đúng tiêu đề
  đó** — tới lúc ấy cổng A6 báo ba file trên ngoài Phạm vi. Không chặn việc: mọi phần đã làm, đã kiểm.

## Soát độc lập (/ra-soat) — vòng 2 (phần thêm 12.12; báo cáo người soát, chép phần kết luận)
```
KHÔNG ĐẠT — lỗi nhẹ (không tiền / điểm / ví / bảo mật — LUAT §6.5)
LỖI TÌM ĐƯỢC:
  1. client/src/pages/CaiDat/AppKhachHang.jsx:141 + :47 — nhãn mới nói "Chính sách riêng tư bản 3 = số 2", nhưng đoạn hướng dẫn ngay dưới vẫn dặn "Gõ ĐÚNG
     số bản chính sách App đang hiện" (chủ quán gõ 3 → khoá đăng ký khách mới) và lời báo Lưu "… từ bản ${v}" — K4. Không bài thử khoá.
  2. viec/KH-CO-2/bang_chung_do.txt — bằng chứng 5–7 + dòng SỐ CA chưa commit — K7 + LUAT §6.1.
  3. viec/DONG-Y-2/dot_bien.py:92 — VS-LOI-CU neo câu CHUA_DONG_Y cũ → HỎNG khi chạy lại — K4, nhẹ, file việc cũ.
  4. server/routes/settings.js:225, cong_cu/thu_NHUCAU1.js:640 — chú thích tả nhãn cũ — K1, nhẹ.
  5. HOP_DONG_API_KH.md:48, :94 — /diem history[] không "…" nhưng code trả thêm order_id, expires_at (diemKhach.js:22) — K1, nhẹ.
NGHI NGỜ: khach.hoa_don chỉ có khi hoa_don_hien = 1 (index.js:62) mà khối máy đọc ghi như luôn có; PUT /toi cũng trả hoa_don; v56b chỉ khoá valid_to
  ở khối máy đọc; U5 vế /từ bản số/ không có đột biến riêng; cổng A6 đọc Phạm vi phiếu ở HEAD; nhãn viết cứng "bản 3 = số 2".
NGHIỆM THU: 7/7 mục có bằng chứng (bằng chứng 5–7 chưa commit — lỗi 2).
CHƯA SOÁT ĐƯỢC: không tự chạy bài thử / dot_bien / npm test / --day-du / cong.js; không so băm dist.
BÀI HỌC: KHOÁ — bài thử ô Cài đặt khoá cả lời báo Lưu + đoạn hướng dẫn; KHOÁ — cổng đỏ khi bang_chung_do ở HEAD thiếu SỐ CA bài nhánh sửa;
  NGUYÊN TẮC — đổi chuỗi làm neo đột biến việc cũ thì grep viec/*/dot_bien.py; NGUYÊN TẮC — khối máy đọc chỉ ghi trường luôn có.
```
**Vòng sửa 2 (đúng các lỗi nêu, trong Phạm vi):** (1) bài thử trước — NHUCAU1 U6 khoá đoạn hướng dẫn + lời báo Lưu (ĐỎ trên d8f0c1fc: 153 đạt · 1 hỏng),
sửa hai câu ở `AppKhachHang.jsx` (chỉ chữ: "Gõ SỐ PHIÊN BẢN App đang hiện (hỏi App KH — Chính sách riêng tư bản 3 = số 2), không gõ số bản chính sách …";
lời báo "Khách cần đồng ý chính sách — số phiên bản App ${v}"), build dist, đột biến VS-HUONG-DAN-CU + BV-BAO-LUU-CU BẮT; (2) bang_chung_do.txt đã
commit (d8f0c1fc) + bằng chứng vòng 2; (5) HOPDONG v56b đòi /diem history[] 7 trường (ĐỎ 219/1), hợp đồng ghi thêm `order_id`, `expires_at` (có thể
null — hai cột không NOT NULL ở bảng pos_point_transactions, `server/database.js`) → 220/0; (4) chú thích thu_NHUCAU1.js đã sửa. Lỗi 3 và chú thích
settings.js ngoài Phạm vi → Phát hiện; các nghi ngờ khach.hoa_don / PUT /toi / nhãn cứng → Phát hiện. Lỗi còn lại đều ngoài Phạm vi, nhẹ — không soát
vòng 3 (LUAT §6.5: chat soát thay).

## Soát bảo mật — lần 2 (sau phần thêm 12.12, diff d9a9b38^..93882214)
Bước 2: **Không tìm thấy lỗ hổng.** Trước lọc: 0 · sau lọc: 0 (không cần bước 3). Trích: `loi.js:25` chỉ đổi lời 403, giữ `code`, không lộ thông tin
nội bộ; `AppKhachHang.jsx` + dist chỉ đổi chữ, không `dangerouslySetInnerHTML`, không `fetch` trần; `chiTietDon` vẫn lọc theo SĐT từ token, truy vấn
tham số hoá; hợp đồng / bài thử / hồ sơ ngoài phạm vi soát bảo mật. Vòng sửa 2 sau đó chỉ đổi chữ hiển thị + tài liệu — không đổi đường máy chủ.
SOÁT BẢO MẬT: ĐẠT
