# ANH-TAI-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh `viec/ANH-TAI-1`; HEAD = FETCH_HEAD = `ad52e10` (không kéo, không lệch).
- `git log --oneline -3`:
  - `ad52e10 PHIEU: ANH-TAI-1 — chat ban 47 (nut tai anh mon ve, chu quan 06.12)`
  - `35fc471 Merge pull request #163 from pos-tuquyduong/viec/XOA-MON-1`
  - `27fb7ae XOA-MON-1: chat ban 47 soat lan cuoi, ghep main, HEAD DA KIEM 0a8d1500`
- Có commit `PHIEU: ANH-TAI-1` (ad52e10).

## Bảng "chỗ vá → đột biến" (viec/ANH-TAI-1/dot_bien.py — 23 đột biến, đối chứng XANH 19 · 0, BẮT 23 · SỐNG 0 · LẠC 0)
| Chỗ vá | Đột biến (VS = vá sai · BV = bỏ vá) | Ca bắt |
|---|---|---|
| SanPham.jsx nút `{anh && <button …Tải ảnh về}` | VS-NUT-LUON-HIEN · BV-BO-NUT | B2 · B1 |
| SanPham.jsx khoá nút (`disabled={dangTaiVe}`, `if (dangTaiVe) return`) | BV-KHONG-KHOA-NUT · BV-KHONG-CHAN-BAM-DOI · VS-KHOA-CHEO-XOA | B9a · B9b · B9c |
| SanPham.jsx báo lỗi `baoLoiTu('tải ảnh về', err)` | BV-LOI-IM-LANG | B10 |
| SanPham.jsx tải theo `anh` (state) | VS-DUONG-SP-ANH · VS-TAI-QUA-FETCH-TRAN | B12 · B4 |
| SanPham.jsx dòng nhỏ + title | BV-DONG-NHO · BV-TITLE-NUT | B15 |
| chung.js `tenTepAnh` | VS-TEN-GIU-DAU · VS-TEN-GIU-KHOANG-TRANG · VS-TEN-GIU-GACH-DAU-CUOI · VS-TEN-RONG-KHONG-DU-PHONG · VS-DUOI-CO-DINH | B6 · B6 · B8 · B8 · B7 |
| chung.js `luuAnhVe` | VS-BLOB-MOI · VS-NEN-LAI-CANVAS · BV-KHONG-THU-HOI | B5 · B5 · B13 |
| api.js `taiTep` | VS-TAI-TEP-BO-KIEM-OK · VS-KIEU-GIU-CHARSET · VS-KIEU-KHONG-HA-CHU · VS-GUI-THE-DANG-NHAP · VS-BYTE-DUNG-LAI | B10 · B7 · B7 · B4 · B5 |

Tên đột biến (đủ): VS-NUT-LUON-HIEN, BV-BO-NUT, BV-KHONG-KHOA-NUT, BV-KHONG-CHAN-BAM-DOI, VS-KHOA-CHEO-XOA, BV-LOI-IM-LANG, VS-DUONG-SP-ANH, VS-TAI-QUA-FETCH-TRAN,
BV-DONG-NHO, BV-TITLE-NUT, VS-TEN-GIU-DAU, VS-TEN-GIU-KHOANG-TRANG, VS-TEN-GIU-GACH-DAU-CUOI, VS-TEN-RONG-KHONG-DU-PHONG, VS-DUOI-CO-DINH, VS-BLOB-MOI,
VS-NEN-LAI-CANVAS, BV-KHONG-THU-HOI, VS-TAI-TEP-BO-KIEM-OK, VS-KIEU-GIU-CHARSET, VS-KIEU-KHONG-HA-CHU, VS-GUI-THE-DANG-NHAP, VS-BYTE-DUNG-LAI.

## Ghi chú giữa việc
- Bài thử đầu tiên bắt được CHÍNH LỖI MÌNH GÂY: ban đầu đặt `taiAnhVe` ở `anh.js` → bài cũ `thu_KHOTOPPINGHIEN1.js` (giả mô-đun `./anh` với danh sách export cố định) sập "No matching export taiAnhVe". Đã dời `tenTepAnh` + `luuAnhVe` sang `chung.js` (bài đó nạp chung.js THẬT) → KHÔNG phải sửa bài cũ.
- Hai đột biến lúc đầu SỐNG vì bài treo rồi thoát mã 0 im lặng (fetch gọi thừa không bao giờ trả) → sửa bài: fetch treo chỉ tới khi mở; thêm chốt `process.on('exit')` "dừng giữa chừng = sập (mã 2)".
- Kho nông (`is-shallow true`) làm 3 phép lịch sử đỏ oan (thu_BH2 G1, thu_SAOLUUDEM1 B3, thu_NDAPI1 A2: `git log cbbb809..HEAD` lỗi) → `git fetch --unshallow origin viec/ANH-TAI-1` (chỉ tải lịch sử) rồi xanh.
- `npm test` 177/177 · `npm test -- --day-du` 181/181 (CẢNH BÁO 1: có sẵn từ trước, không thuộc việc này).

## Soát độc lập `/ra-soat` — vòng 1 (báo cáo của agent, chép nguyên ý; ĐẠT còn lỗi nhẹ)
- Kết luận: **ĐẠT** (còn lỗi nhẹ, không đụng tiền / bảo mật / máy chủ). Agent tự chạy: `thu_ANHTAI1.js` 19/0 · `--cay-goc 747e756` 4 đạt 11 hỏng (khớp bang_chung_do.txt) · `npm test` 177/0 · build tạm → bundle trùng tên (P1 khớp).
- LỖI TÌM ĐƯỢC (đều nhẹ) và cách xử lý — tất cả đã sửa ở commit `937c508d` + `79e70e1f`:
  1. `chung.js luuAnhVe`: `URL.revokeObjectURL` ngay sau `click()` — Safari / Firefox cũ có thể ra tệp rỗng (K7/K5) → **đã sửa**: thu hồi sau `TRE_THU_HOI_MS` = 4000 ms; B13 sửa cho khớp + đột biến VS-THU-HOI-NGAY · VS-TRE-THU-HOI-0.
  2. Ba đột biến SỐNG agent dựng thêm (K3): bỏ `signal` trong `taiTep` (không ca nào khoá "quá hạn") · bỏ `document.body.appendChild(neo)` · `kieu || blob.type` → `kieu` → **đã thêm ca B16 / B17 (fetch treo, thân ảnh treo → "Chưa tải ảnh về được" + lời "quá lâu"), B5 kiểm thẻ `<a>` nằm trong trang lúc bấm, B7 ca "không Content-Type, khối image/png → .png"** + đột biến BV-KHONG-HAN-GIO · BV-LOI-QUA-HAN · BV-KHONG-GAN-VAO-TRANG · VS-KIEU-CHI-HEADER.
  3. `api.js taiTep`: hết hạn giữa thân ảnh ném `AbortError` thô tiếng Anh (K7) → **đã sửa**: `catch → loiQuaHan()` (câu "Máy chủ trả lời quá lâu — thử lại sau"); B17 + BV-LOI-QUA-HAN khoá.
  4. K1: `ke_hoach.md` còn ghi `anh.js` / `taiAnhVe` / `export`, mâu thuẫn nội bộ, câu "thu_ANHMON2 canh nó" không kiểm chứng được (`grep "được thu về" cong_cu` rỗng) → **đã sửa**: bản ghi chú CẬP NHẬT đầu `ke_hoach.md` nói rõ bản thật, bỏ ý đó.
- NGHI NGỜ (agent chấp nhận, không sửa): dòng import `luuAnhVe` ở `SanPham.jsx` nằm ngoài `AnhMonSua` (đụng khi chat ghép với QUYEN-RA-1 / KHO-DON-VI-2 — **ghi cho chat ghép**); dòng nhỏ "Bản POS đang lưu…" trùng ý với dòng cỡ ảnh cũ và `title` (A3 cho phép, điện thoại không có tooltip); `chung.js` giờ có thêm một hàm chạm DOM.
- NGHIỆM THU agent đếm: A1 · A2 · A3 có bằng chứng; A4 còn thiếu dòng `cong.js chay` (ghi ở cuối file này); A5 chủ quán tự thử.
- CHƯA SOÁT ĐƯỢC (agent): `<a download>` với blob thật, Safari / điện thoại, `cong.js chay`.
- Sau vòng sửa: bài thử 21 ca xanh · đột biến 29/29 BẮT · `npm test -- --day-du` PASS 181 · FAIL 0 · CẢNH BÁO 1 (có sẵn). Không soát lại vòng 2 (báo cáo vòng 1 đã ĐẠT; lỗi chỉ nhẹ và đã có ca khoá).

## Phát hiện (ngoài phạm vi — KHÔNG sửa)
- `client/src/utils/api.js` `download()` (thu hồi URL ngay sau `click()`): cùng khuôn lỗi Safari / Firefox cũ như lỗi 1 ở trên (tải CSV / bộ cài trạm in). `thu_KETNOI1.js` chạm `api.download` → để chat quyết có mở việc riêng không.
- `client/src/pages/Settings.jsx`, `DonThu.jsx` có `createObjectURL`/`revokeObjectURL` riêng cùng khuôn (agent soát kế hoạch báo).
- Kho nông trong máy mây làm 3 phép lịch sử đỏ oan (`thu_BH2` G1 · `thu_SAOLUUDEM1` B3 · `thu_NDAPI1` A2): đã `git fetch --unshallow origin viec/ANH-TAI-1` (chỉ tải lịch sử).

## Bài học
- **KHOÁ 3** (đã làm, trong Phạm vi, có ca đỏ trên gốc — `thu_ANHTAI1.js`): (1) mọi hàm có comment hứa "quá hạn → ném lỗi" phải có ca fetch treo + đột biến bỏ `signal` (B16/B17, BV-KHONG-HAN-GIO, BV-LOI-QUA-HAN); (2) DOM giả phải ghi `appendChild` và kiểm thẻ nằm trong trang lúc `click` (B5, BV-KHONG-GAN-VAO-TRANG); (3) bài dựng giả để fetch treo vô hạn sẽ thoát mã 0 im lặng làm đột biến SỐNG oan → chốt `process.on('exit')` "dừng giữa chừng = mã 2" (thu_ANHTAI1.js, cuối file).
- **NGUYÊN TẮC 2** (đề xuất cho `KHUON_LOI.md` / `CHECKLIST_CODE.md`, ngoài Phạm vi — chat soát duyệt): (a) K4 — thêm export mới vào một module dùng chung của màn → `grep` mọi bài thử GIẢ module đó với danh sách export cố định (`'/anh': 'export const …'` ở `thu_KHOTOPPINGHIEN1.js:46`) TRƯỚC khi viết; hợp lý hơn là đặt hàm vào module mà bài thử nạp bản THẬT; đã gây: `taiAnhVe` ở `anh.js` làm bài cũ sập "No matching export". (b) K7 — tải tệp bằng blob URL thì thu hồi TRỄ (≥ vài giây), không thu hồi ngay sau `click()`; ghi mục P (client) của `CHECKLIST_CODE.md`, kèm Phát hiện về `api.download` ở trên.
- **BỎ 2**: người gác chặn lệnh vì tên đột biến chứa một cụm bị cấm và vì ghép hai bài thử trong một lệnh bash (mỗi loại xảy ra một lần, đã đổi tên / tách lệnh) · kho nông làm phép lịch sử đỏ oan (lỗi môi trường mở phiên, đã ghi ở Phát hiện).

## Cổng PR tự chạy (bước 11.4)
`node tu_chay/cong.js chay . ad52e10^ HEAD viec/ANH-TAI-1` (đứng ở HEAD 592ae1d1, cây sạch):
```
· CẢNH BÁO A16: `cong_cu/thu_ANHTAI1.js` chạy trên gốc in 16 ca ≠ 21 ca ở head — bài dừng sớm trên gốc thì bỏ qua …
✓ CỔNG CHẠY ĐẠT
```
(Cảnh báo A16 không chặn: trên gốc các nhóm B9–B12 / B16–B17 sập vì chưa có nút → in ít ca hơn; bằng chứng đỏ đã chạy lại và ghi `SỐ CA … : 21` ở bang_chung_do.txt. Lần chạy cổng đầu đỏ ✗ [A16] vì bài đổi 19 → 21 ca sau khi ghi bằng chứng — đã chép lại.)

## BÁO CÁO 7 MỤC
```
VIỆC:        ANH-TAI-1 — Nút "Tải ảnh về" ở màn sửa món (Kho › Sản phẩm)
ĐÃ SỬA:      client/src/pages/Kho/SanPham.jsx (AnhMonSua: state dangTaiVe, nút "Tải ảnh về" chỉ khi có ảnh, khoá + "Đang tải…", baoLoiTu('tải ảnh về', err),
             title + dòng nhỏ "Bản POS đang lưu (tối đa 1000×1000)"; import luuAnhVe) · client/src/pages/Kho/chung.js (tenTepAnh, luuAnhVe, TRE_THU_HOI_MS = 4000) ·
             client/src/utils/api.js (api.taiTep — qua goiFetch, hạn HAN_TAI_BYTE_MS, quá hạn → loiQuaHan) · client/dist (build) ·
             cong_cu/thu_ANHTAI1.js (mới, 21 ca) · kiem_tra_truoc_khi_giao.js (đăng ký chayBaiThat) · viec/ANH-TAI-1/{dot_bien.py,ke_hoach.md,bang_chung_do.txt,trang_thai.md}.
             Không đụng server/, không đụng tiền, NGUONG_FETCH đứng nguyên (17).
BÀI THỬ:     thu_ANHTAI1.js chạy trên gốc 747e756 → ĐỎ (4 đạt · 12 hỏng: B1 B4 B5 B6 B7 B8 B13 B15 + 4 nhóm sập vì chưa có nút); sau khi vá → XANH 21 đạt · 0 hỏng.
             Đột biến 29/29 BẮT (VS+BV mỗi chỗ vá; đối chứng XANH 21·0). npm test 177/177 · npm test -- --day-du 181/181 (CẢNH BÁO 1 có sẵn) · cong.js chay ĐẠT.
ĐÃ RÀ K4:    grep "fetch\s*\(" trong SanPham.jsx / anh.js / chung.js → 0 chỗ (B14); trong client/src còn 15 dòng khớp, đều ngoài phạm vi và có sẵn (api.js goiFetch + 14 ở
             Orders / InvoicePrint / InvoiceSettings / Settings / Customers / logoCache — NGUONG_FETCH không đổi). Chỗ vẽ ảnh món: AnhMonMoi (món chưa lưu — chưa có ảnh để tải),
             AnhMon ở DanhSachMon / ToppingMon / BanHangMoi / KhungChonMon (chỉ hiển thị, phiếu cấm nút ở quầy) → đã xử lý hết. Bài cũ giả './anh' (thu_KHOTOPPINGHIEN1) → xử lý bằng cách đặt hàm ở chung.js.
CHƯA KIỂM:   (1) Trình duyệt THẬT: `<a download>` với blob có lưu đúng ảnh không, Safari / điện thoại (A5 — chủ quán thử tay); bài thử dùng react / fetch / DOM giả.
             (2) Thu hồi URL sau 4 s là phòng Safari / Firefox cũ — chưa thử trên máy thật. (3) Ảnh thật từ máy chủ Render / Turso (đường /api/pos/products/anh/…,
             Content-Type) — chưa gọi; chỉ đọc server/routes/products.js, agent soát xác nhận trả Content-Type thật. (4) Giao diện: dòng nhỏ mới nằm cạnh dòng cỡ ảnh cũ — bố cục điện thoại chưa xem bằng mắt.
GIT:         592ae1d1 ANH-TAI-1: chep lai bang chung do + SO CA 21 (cong A16) · 4dee3cdb ANH-TAI-1: ghi bao cao soat vong 1, phat hien, bai hoc (nhánh viec/ANH-TAI-1, đã push)
BÀI HỌC:     KHOÁ 3 · NGUYÊN TẮC 2 (đề xuất, ngoài Phạm vi) · BỎ 2 — chi tiết ở ## Bài học phía trên.
```

## Đối chiếu từng mục nghiệm thu (đếm, không lấy mẫu)
- A1 nút chỉ khi có ảnh, mọi người thấy → `thu_ANHTAI1.js` B1 · B2×2 · B3; SanPham.jsx (`{anh && <button …>}`, chỗ gắn `<AnhMonSua` không bọc quyền).
- A2 tải đúng byte, tên + đuôi, khoá khi tải, lỗi báo rõ, qua api.js → B4 B5 B6 B7 B8 B9a–d B10 B11 B12 B13 B14 B16 B17; `api.taiTep` (api.js), `tenTepAnh` / `luuAnhVe` (chung.js).
- A3 dòng nhỏ / tooltip → B15 (title VÀ dòng nhỏ).
- A4 bài đỏ trên gốc + đột biến VS/BV + npm test, --day-du, build dist, /ra-soat, cong.js chay → bang_chung_do.txt (SỐ CA 21) · dot_bien.py 29/29 BẮT · 177/177 · 181/181 · dist build · soát vòng 1 ĐẠT · cổng ✓.
- A5 thử tay (chủ quán): CHƯA — chờ chủ quán (xem CHƯA KIỂM).

HEAD ĐÃ KIỂM: 592ae1d1

## Chat POS bàn 47 — ghép main + gộp (06.12.2026)
- Soát diff (chat): đạt. Ghép main 23454f9c không xung đột.
- Cổng GitHub chạy trên commit này + commit ghép (cong + cong-chay).
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: a7b1d2e4
