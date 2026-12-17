# LAM-LAI-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/LAM-LAI-1`; cây sạch (không dòng sửa dở).
- `git fetch origin viec/LAM-LAI-1`: HEAD `388d0ca` · FETCH_HEAD `388d0ca` — bằng nhau, không kéo.
- `git log --oneline -3`:
  ```
  388d0ca GOP-LAM-LAI-1: ghép origin/main (#238 KHO-2c)
  f90905e Merge pull request #238 from pos-tuquyduong/viec/KHO-2c
  5a5f169 PHIEU: LAM-LAI-1 — nút Làm lại + hao hụt kho ở Đối soát
  ```
- Có commit `PHIEU: LAM-LAI-1` (`5a5f169`).
- Sổ việc: `python3 dong_tien_do.py` không có mã LAM-LAI-1 / HAO-HUT-DS-1 (`grep -c` trong `TIEN_DO_POS.json` = 0) — phiếu do chat soạn 17.12,
  sổ do chủ quán ghi sau; không chặn việc.

## Đối chiếu bản chụp — lượt làm tiếp (`/lam-viec LAM-LAI-1 tiep`)
- Nhánh `viec/LAM-LAI-1`, cây sạch. `git fetch`: HEAD `bee9fd2` · FETCH_HEAD `bee9fd2` — bằng nhau (máy mở đúng bản mới).
- `git log --oneline -3`:
  ```
  bee9fd2 GOP-LAM-LAI-1: ghép origin/main (#239, #240) cho máy làm tiếp
  033ec28 PHIEU: LAM-LAI-1 — chat duyệt kế hoạch (Q1–Q5 theo đề xuất, nút ở màn Đơn, Phạm vi + TramIn + 3 file bản mẫu, bước nâng cấp 091)
  7307c0f Merge pull request #240 from pos-tuquyduong/viec/MANKHACH-2a
  ```
- Chat đã duyệt kế hoạch (`033ec28`, phiếu mục duyệt): Q1 nút chỉ ở màn 📦 Đơn · Q2 mọi đơn chưa huỷ / hoàn (kể cả bill chưa thu; App sau "Nhận") ·
  Q3 cột `pos_yeu_cau.nguoi_duyet_chon`, một hàm chung trong `server/viec/` · Q4 thiếu nguyên liệu chặn như bán · Q5 một phiếu. Chọn A ở §2.1, §2.4, §3.
  Phạm vi thêm `client/src/pages/TramIn/index.jsx` (nhãn "Làm lại") + bản mẫu.

## Tiến độ
- Lượt làm tiếp: bản mẫu trước (CLAUDE.md §9) — `ban_mau_pos/thu/thu_lamlai.js` 25 phép, ĐỎ trên bản mẫu gốc (3 đạt · 22 hỏng — 3 ca "phải KHÔNG"),
  sửa `ban_mau_pos.html` → `bash ban_mau_pos/chay_thu.sh` TỔNG **351 đạt · 0 hỏng** (326 + 25); `DAC_TA.md` thêm dòng bảng §1, mục hành vi §4, số §7.
- Bước 2 (đọc) + bước 3 (kế hoạch `ke_hoach.md`) xong. Phiếu dặn **CHỜ DUYỆT KẾ HOẠCH** → dừng sau push, chưa viết bài thử / code.

- Agent phụ (chỉ đọc) soát kế hoạch theo 4 câu: không ra ngoài Phạm vi; 3 chỗ rút ngắn (gọi thẳng `truKhoDon` có tuỳ chọn · bỏ cột `ma_gui`, dùng
  `motLan` bắt buộc mã · bỏ tính giá ở màn); 10 ca nghiệm thu thiếu; 7 đường song song sót (cổng duyệt `duocDuyetLoai`/`chot`, chuông `tomTat`, hết hạn
  `ghiHetHan`/`tuChoi`, `themDonApp`, `inLaiLenh` số lần in, "đồ đã pha bỏ đi", xoá đơn); 1 khẳng định sai (nhãn ở `SU_CO` thay vì `TEN_SU_CO`) và 1 lộ giá
  vốn cho nhân viên (`duLieu.js` 17). Đã kiểm từng điểm trong code và sửa hết vào `ke_hoach.md`.

- Lượt làm tiếp (sau duyệt) — bước 4–7:
  - Bài máy chủ `cong_cu/thu_LAMLAI1.js` (52 ca, chạy đường thật: express + CSDL libsql tạm + `database.js` thật). Trên cây GỐC d597ba7 (`--may-chu`
    bản sao gốc trong nháp): **4 đạt · 48 hỏng** (4 ca "phải KHÔNG" / hồi quy: D1 tiền không đổi, C5 đơn bán vẫn ra phiếu bán, B7 đơn App vẫn tự in, G4c "bỏ đi" không trả kho). Đã vá: **52 đạt · 0 hỏng**.
    Bằng chứng ở `bang_chung_do.txt`, `SỐ CA` đủ ba bài (bản mẫu 25 · máy chủ 52 · CANDUYET2 90).
  - Bài cũ sửa thường (LUAT §6.7): `cong_cu/thu_CANDUYET2.js` C1a — danh sách trắng `LOAI` thêm `lam_lai` (trước `giao_viec`). Bản mới trên gốc:
    89 đạt · 1 hỏng (C1a); trên code mới 90/90.
  - `kiem_tra_truoc_khi_giao.js` thêm `chayBaiThat('cong_cu/thu_LAMLAI1.js', MT_SACH)` (chỉ THÊM phép).
  - Sửa bài thử giữa chừng (bài đổi sau lần chạy đỏ đầu → chạy lại cả hai, bằng chứng là lần cuối d2ae859): C2 bán hai món chung nguyên liệu hiếm
    trong một đơn → đơn bán bị chặn đúng luật (lỗi bài, không phải code) → tách đơn; thêm G3b (giá vốn không lộ khi đã có lượt) và E10/E10b (đơn huỷ
    trước khi duyệt) để đột biến `BV-an-gia-von`, `BV-duyet-het-hieu-luc`, `BV-het-hieu-luc-tra-so-ly`, `BV-don-huy-khi-tao` có ca bắt.
  - Mã: 23 commit một file một commit + `client/dist` (build lại, cùng băm `index-CNkYglcb.js`).

## Quyết định lệch kế hoạch (ghi để chat soát)
- Giá vốn lượt = Σ giá vốn từng dòng (mỗi dòng làm tròn một lần) thay vì "làm tròn một lần cả lượt" — để Đối soát theo lý do / theo người cộng
  ĐÚNG bằng tổng (F1). Lệch tối đa vài đồng / lượt so với cách cũ; không đụng tiền đơn.
- Lượt chờ duyệt hết hạn / hết hiệu lực KHÔNG ghi vào `kho_lam_lai` (kế hoạch ghi "ghiHetHan đồng bộ"): vị từ `duLieu.LAM_LAI_CON_GIU` đọc thẳng
  trạng thái yêu cầu nên số ly + hạn mức tự nhả (E8, E10), `docDon` tính nhãn "Hết hạn" lúc đọc. Ít đường ghi hơn, không có lúc lệch.
- Câu chốt `viec/duLieu.chot` vẫn kèm `AND ${CHON}` dù `kiemDuyet` đã chặn trước trong cùng giao dịch — cùng khuôn `nguoi_xin <> ?` (TU_DUYET) có sẵn ở
  hai chỗ. Đột biến chỉ gỡ vế ở câu chốt sẽ SỐNG (lớp thứ hai); đột biến `BV-kiem-duyet-chon` gỡ lớp thứ nhất → câu chốt trả 409 DA_XU_LY thay vì
  403 NGUOI_DUYET_KHAC → E6a bắt.

## Chỗ vá → đột biến (`python3 viec/LAM-LAI-1/dot_bien.py [tên…]`)
| Chỗ vá | Đột biến | Ca bắt |
|---|---|---|
| `duongLamLai.js` POST: bắt buộc `ma_gui` | BV-ma-gui | A3 |
| `duongLamLai.js` POST: `motLan` theo mã | BV-chong-trung | G1 |
| `lamLai.kiemThan`: lý do bắt buộc | BV-ly-do | A2 |
| `lamLai.kiemThan`: ghi chú gọn khoảng trắng | VS-ghi-chu-khoang-trang | A2 / C6 |
| `lamLai.tao`: chỉ dòng gốc | BV-dong-topping | A3 |
| `lamLai.tao`: đơn huỷ / hoàn | BV-don-huy-khi-tao | E10b |
| `lamLai.tao`: đơn App chưa Nhận | BV-app-chua-nhan | A5 |
| `lamLai.tao`: món ngừng bán | BV-mon-khong-con-ban | C4 |
| `lamLai.tao`: trần số ly trong câu ghi | BV-chan-so-ly | G3 / G2 |
| `lamLai.itemsCua`: số ly làm lại | VS-so-ly-tru-nham | C1 |
| `lamLai.itemsCua`: cỡ ly | BV-he-so-co | C1 |
| `lamLai.itemsCua`: topping theo tỉ lệ | BV-topping | C1 |
| `lamLai.thucHien`: phiếu không gắn đơn | BV-phieu-gan-don | C1 |
| `banHang.huyPhieuBan` chỉ phiếu bán | VS-huy-don-tra-kho | G4 |
| `banHang.truKhoDon` công tắc chung | VS-bo-qua-kho-van-tru | C2 |
| `lamLai.thucHien` ghi bo_qua_kho | BV-ghi-bo-qua-kho | C2 |
| `kho/duLieu.huyPhieu` chặn phiếu làm lại | BV-chan-huy-phieu-lam-lai | G5 |
| `lamLai.tao` hạn mức chung | BV-han-muc-chung | E2 / E5 |
| `phatSinh.taoPhatSinh` hạn mức chung | BV-han-muc-chung-phieu | E5b |
| `lamLai.tao` ngưỡng ≤ | VS-han-muc-nhan-hon | E1 |
| `lamLai.tao` thiếu giá = vượt | VS-thieu-gia-qua | E3 |
| `lamLai.tao` chủ quán không qua hạn mức | BV-chu-lam-lai | E4 |
| `LAM_LAI_CON_GIU` hết hạn nhả | BV-het-han-tra-so-ly | E8 |
| `LAM_LAI_CON_GIU` yêu cầu hết hiệu lực nhả | BV-het-hieu-luc-tra-so-ly | E10 |
| `viec/duLieu.kiemDuyet` người được chọn | BV-kiem-duyet-chon | E6a |
| `viec/duLieu.hop` | BV-hop-chon | E9 |
| `viec/duLieu.tomTat` | BV-tom-tat-chon | E9 |
| `viec/duLieu.lamViec` nhánh lam_lai | BV-duyet-lam-viec | E6b |
| `viec/duLieu.lamViec` đơn huỷ → hết hiệu lực | BV-duyet-het-hieu-luc | E10 |
| `viec/duLieu.tuChoi` lượt → tu_choi | BV-tu-choi-luot | E7 |
| `lamLai.thucHien` lệnh in trạm | BV-tram-lenh-lam-lai | B1 |
| `hangDoiIn.lenhSauCungTo` to_so âm | VS-to-so-lenh-sau | B4b |
| `hangDoiIn.themDonApp` to_so ≥ 0 | BV-don-app-to-so | B7 |
| `hangDoiIn.tramNhan` tờ làm lại | BV-tram-to-lam-lai | B2 |
| `hangDoiIn.inLaiLenh` lần in của tờ | BV-in-lai-lan | B4c |
| `hangDoiIn.duLieuLamLai` chỉ ly làm lại | BV-in-chi-ly-lam-lai | B6a / B2 |
| `inPhieu` tem LÀM LẠI | BV-tem-lam-lai | B6b / B2 |
| `inPhieu` phiếu pha chế LÀM LẠI | BV-phieu-pha-che-lam-lai | B6b |
| `utils/lamLai.doiSoLy` trần ở quầy | VS-tran-so-ly-khach | A4 |
| `utils/lamLai.chonHopLe` Khác cần ghi chú | BV-khac-ghi-chu-khach | A4 |
| `reports` quyền xem báo cáo | BV-quyen-doi-soat | F3 |
| `lamLai.doiSoat` chỉ lượt đã làm | VS-doi-soat-dem-cho-duyet | F1 / F4 |
| `lamLai.doiSoat` phát sinh khác không lẫn | VS-doi-soat-lan-lam-lai | F2 |
| `lamLai.docDon` không giá vốn | BV-an-gia-von | G3b |

Tên đột biến (44): BV-ma-gui · BV-chong-trung · BV-ly-do · VS-ghi-chu-khoang-trang · BV-dong-topping · BV-don-huy-khi-tao · BV-app-chua-nhan ·
BV-mon-khong-con-ban · BV-chan-so-ly · VS-so-ly-tru-nham · BV-he-so-co · BV-topping · BV-phieu-gan-don · VS-huy-don-tra-kho · VS-bo-qua-kho-van-tru ·
BV-ghi-bo-qua-kho · BV-chan-huy-phieu-lam-lai · BV-han-muc-chung · BV-han-muc-chung-phieu · VS-han-muc-nhan-hon · VS-thieu-gia-qua · BV-chu-lam-lai ·
BV-het-han-tra-so-ly · BV-het-hieu-luc-tra-so-ly · BV-kiem-duyet-chon · BV-hop-chon · BV-tom-tat-chon · BV-duyet-lam-viec · BV-duyet-het-hieu-luc ·
BV-tu-choi-luot · BV-tram-lenh-lam-lai · VS-to-so-lenh-sau · BV-don-app-to-so · BV-tram-to-lam-lai · BV-in-lai-lan · BV-in-chi-ly-lam-lai ·
BV-tem-lam-lai · BV-phieu-pha-che-lam-lai · VS-tran-so-ly-khach · BV-khac-ghi-chu-khach · BV-quyen-doi-soat · VS-doi-soat-dem-cho-duyet ·
VS-doi-soat-lan-lam-lai · BV-an-gia-von

## Câu hỏi
Năm câu Q1–Q5 ở `ke_hoach.md` §8 — chat đã trả lời (`033ec28`). Lượt làm tiếp chưa có câu hỏi mới.

## Phát hiện
- Phạm vi ghi `client/src/pages/Don/**` — thư mục không có; màn Đơn thật là `client/src/pages/Orders.jsx` (trong Phạm vi) + `pages/Orders/**` (ngoài, kế hoạch không cần).
- Màn Trạm in (`client/src/pages/TramIn/index.jsx` 88, ngoài Phạm vi) sẽ hiện lệnh làm lại là "Pha chế" / "Tem", không có nhãn "Làm lại".
  → Chat đã thêm file này vào Phạm vi (`033ec28`); đã thêm nhãn " · Làm lại" (commit `917d083`).
- Màn in trình duyệt (trạm chưa bật): in lại một lượt ĐÃ DUYỆT từ danh sách lượt của hộp không ghi dòng "IN LẠI" (nút ghi "In" cho lượt chưa từng in
  bằng trình duyệt; máy không biết lượt đó đã in giấy hay chưa). Trạm bật thì in lại đi qua `inLaiLenh` — có "IN LẠI · LẦN n" (B4c).
- Lượt chờ duyệt mà đơn bị huỷ ở quầy: yêu cầu vẫn nằm ở Cần duyệt tới khi có người bấm (duyệt → 409 HET_HIEU_LUC, E10) hoặc hết hạn;
  `dongYeuCauHuy` của orders.js chỉ đóng yêu cầu HUỶ. Không trừ kho, không in — chỉ là thẻ thừa trong hộp duyệt.
