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
