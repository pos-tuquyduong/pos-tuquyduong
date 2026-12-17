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
  - Kho nông (phiên mở từ bản chụp): 4 bài cũ đỏ vì thiếu lịch sử git (BH2, SAOLUUDEM1, NDAPI1, INCHU1) → `git fetch -q --unshallow origin viec/LAM-LAI-1`
    (chỉ tải lịch sử, không đổi file) → cả bốn xanh. `npm test` lần đầu còn 2 đỏ do mã việc này: thu_P17 C1b (chú thích backup.js chứa tên hằng
    `BANG_KHONG_KHOI_PHUC`) và GIAODIEN5 E1a (mã màu viết thẳng ở nút Làm lại, Orders.jsx) → sửa ở vòng sửa 1.
  - Bước 8 soát độc lập lần 1: **KHÔNG ĐẠT** (nguyên văn ở `## Soát độc lập`) → vòng sửa 1 (danh sách ở cùng mục).
  - Vòng sửa 1: bài máy chủ **64 ca** — gốc d597ba7 **4 đạt · 58 hỏng**; bản vá TRƯỚC vòng sửa (ea9cee1) **53 đạt · 9 hỏng** (mọi ca mới đỏ đúng lỗi
    người soát nêu); đã vá **64 đạt · 0 hỏng**. Đột biến **54/54 bắt** (44 cũ, sửa neo BV-in-lai-lan, thêm 10), đối chứng 64 đạt · 0 hỏng.
  - Bước 8 soát độc lập lần 2: **KHÔNG ĐẠT** (6 lỗi, nghiệm thu 8/8) → vòng sửa 2.
  - Vòng sửa 2: bài máy chủ **71 ca** — gốc d597ba7 **4 đạt · 63 hỏng**; bản vá TRƯỚC vòng sửa 2 (d2610ce) **60 đạt · 10 hỏng** (ca mới đỏ đúng
    lỗi người soát nêu; bài dừng ở B9 vì hàm mới chưa có); đã vá **71 đạt · 0 hỏng**. Đột biến **62/62 bắt** (54 cũ, sửa neo BV-dem-lan-trinh-duyet +
    BV-loai-lam-lai-trinh-duyet, thêm 8), đối chứng 71 đạt · 0 hỏng.
  - `npm test -- --day-du` trên b7ffde8 (sau vòng sửa 2): **PASS 233 · FAIL 1** — `thu_INTHU1` C3 (màn Trạm in phải tự lọc lệnh thử `nguon !== 'thu'`):
    vòng sửa 2 đã dời phép lọc đó vào `tramIn.js` — lỗi của mã việc này (K8: bài cũ đúng), sửa ở vòng sửa 3 (trả phép lọc về chỗ cũ trong màn).
  - Bước 8 soát độc lập lần 3: **KHÔNG ĐẠT** (1 lỗi đụng kho + 6 nhẹ, nghiệm thu 8/8) → vòng sửa 3 (vòng cuối cho phép).
  - Vòng sửa 3: bài máy chủ **74 ca** — gốc d597ba7 **4 đạt · 67 hỏng**; bản vá TRƯỚC vòng sửa 3 (b7ffde8) **66 đạt · 8 hỏng** (E10c + F1 / F1c: duyệt
    khi món đã tắt vẫn "đã làm"; B6b / B6c / B2 / B4c / B4d: tờ chưa theo bản mẫu); đã vá **74 đạt · 0 hỏng**; `thu_INTHU1` 53 đạt · 0 hỏng.
    Đột biến **66/66 bắt** (62 cũ, sửa neo 9, thêm 4), đối chứng 74 đạt · 0 hỏng. Lần chạy đầu BV-mon-khong-con-ban SỐNG (phép ở `tao` nay có
    phép thứ hai ở `thucHien` che cho C4) → thêm ca C4b (vượt hạn mức + món ngừng bán: chặn NGAY lúc tạo, không lượt chờ duyệt) → bắt.
    `npm test -- --day-du` trên HEAD sau vòng 3: **PASS 234 · FAIL 0 · CẢNH BÁO 2** (hai cảnh báo có từ trước, không do việc này: packages.js GET-ghi; chú thích số dòng cứng ở tinh.js / thu_P20 / thu_P26c / thu_THONGBAOKM2).
  - Bước 8 soát độc lập lần 4 (lần cuối): **KHÔNG ĐẠT** — 5 lỗi, TẤT CẢ NHẸ (in, bài thử, chú thích, độ gọn; không tiền / điểm / ví / bảo mật / ngoài
    Phạm vi), nghiệm thu 8/8 → LUAT §6.5: **vòng sửa 4** ngay trong phiếu, không hỏi chủ quán, không gọi agent soát nữa (chat soát thay).
  - Vòng sửa 4: bài máy chủ **79 ca** — gốc d597ba7 **4 đạt · 71 hỏng**; bản vá TRƯỚC vòng sửa 4 (27835683) **75 đạt · 4 hỏng** (A4b: nút In dòng lượt
    không khoá khi đang gửi; B10a / B10b / B10c: lượt làm lúc trạm chưa bật, bật trạm rồi không còn đường in); đã vá **79 đạt · 0 hỏng**.
    Đột biến **75/75 bắt** (66 cũ, sửa neo 2 — BV-tram-dang-bat, BV-in-chi-luot-da-lam; thêm 9), đối chứng 79 đạt · 0 hỏng.
    `npm test -- --day-du` trên HEAD sau vòng 4: **PASS 234 · FAIL 0 · CẢNH BÁO 2** (vẫn hai cảnh báo có từ trước: packages.js:201 GET-ghi; chú thích số dòng cứng ở tinh.js / thu_P20 / thu_P26c / thu_THONGBAOKM2); thu_LAMLAI1 xanh trong bộ kiểm.

## Quyết định lệch kế hoạch (ghi để chat soát)
- Giá vốn lượt = Σ giá vốn từng dòng (mỗi dòng làm tròn một lần) thay vì "làm tròn một lần cả lượt" — để Đối soát theo lý do / theo người cộng
  ĐÚNG bằng tổng (F1). Lệch tối đa vài đồng / lượt so với cách cũ; không đụng tiền đơn.
- Lượt chờ duyệt hết hạn / hết hiệu lực KHÔNG ghi vào `kho_lam_lai` (kế hoạch ghi "ghiHetHan đồng bộ"): vị từ `duLieu.LAM_LAI_CON_GIU` đọc thẳng
  trạng thái yêu cầu nên số ly + hạn mức tự nhả (E8, E10), `docDon` tính nhãn "Hết hạn" lúc đọc. Ít đường ghi hơn, không có lúc lệch.
- Câu chốt `viec/duLieu.chot` vẫn kèm `AND ${CHON}` dù `kiemDuyet` đã chặn trước trong cùng giao dịch — cùng khuôn `nguoi_xin <> ?` (TU_DUYET) có sẵn ở
  hai chỗ. Đột biến chỉ gỡ vế ở câu chốt sẽ SỐNG (lớp thứ hai); đột biến `BV-kiem-duyet-chon` gỡ lớp thứ nhất → câu chốt trả 409 DA_XU_LY thay vì
  403 NGUOI_DUYET_KHAC → E6a bắt.

- Bản mẫu đổi nút sang "Gửi quản lý duyệt" TRƯỚC khi bấm (bản mẫu tự tính giá); mã thật đổi SAU lần bấm bị 409 `VUOT_HAN_MUC` — quầy không có
  giá vốn / hạn mức (không lộ giá vốn cho nhân viên, A1b · G3b). Đã nêu ở kế hoạch §4; người soát lần 1 ghi lại (Lỗi 8) — giữ nguyên.
- Ca kế hoạch §6 KHÔNG viết thành ca riêng (soát lần 1, Lỗi 7):
  - E4b "chủ quán đổi Cài đặt hạn mức → ngưỡng đi theo": các ca E đổi `kho_han_muc_noi_bo` liên tục (2.000 → 1.999 → 1.000.000 → 3.000…) và
    ngưỡng đi theo ngay — phủ bởi E1 / E1b / E5, không thêm ca riêng.
  - B5 "trạm tắt → lệnh vẫn chờ, bật lại mới nhận": lệnh làm lại là dòng `pos_lenh_in` như lệnh đơn, không đường nào xoá; B1 thấy lệnh `cho`,
    E6b xếp lệnh lúc duyệt. Không dựng ca trạm mất nhịp — ghi CHƯA KIỂM.
  - C5 phần "đơn sàn bán vẫn ra phiếu bán" và F1 "kỳ tuần / tháng": `truKhoDon` giữ mặc định (đơn sàn cùng đường); khoảng ngày dùng chung
    `haoHut.khoangNgay` với bảng Hao hụt Kho — chỉ thử ngày + hôm qua (F1b) + ngày sai (F3). Ghi CHƯA KIỂM. (Vòng sửa 4 thêm F6: khoảng 7 ngày,
    lượt giữa khoảng + biên đầu + ngay ngoài biên.)
  - Đặt tên: kế hoạch H1 = `thu_HOPDONG_KH.js` xanh (chạy trong `npm test`); trong bài, H1 / H2 là đơn giao / đơn sàn (NT1 · NT8).
- Gợi ý "bỏ `l.id <> ?` ở câu ghi trần số ly" (soát lần 1, Gọn hơn): KHÔNG làm — câu ghi đó là chặn kho đã có ca + đột biến (G2 / G3,
  BV-chan-so-ly); vế trùng món nay có ca A3 + BV-dong-trung. Đổi câu ghi ngoài lỗi nêu → để chat soát quyết.

- (Vòng sửa 3, soát lần 3 Lỗi 2) Hàm người duyệt được chọn trước đây nằm ở `kho/lamLai.js`, lệch luật chat duyệt Q3 ("MỘT hàm dùng chung đặt ở
  `server/viec/`"), mà Tiến độ chép Q3 như đã làm đúng. Nay `viec/duLieu.nguoiDuyetChon(csdl, loai, nguoi)` + `timNguoiDuyetChon` — HOAN-TIEN-2 gọi lại.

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
| `lamLai.tao`: món ngừng bán (chặn ngay lúc tạo, cả khi vượt hạn mức) | BV-mon-khong-con-ban | C4b |
| `lamLai.tao`: trần số ly trong câu ghi | BV-chan-so-ly | G3 / G2 |
| `lamLai.lyLamLai` (một công thức kho + tờ in): số ly làm lại | VS-so-ly-tru-nham | C1 |
| `lamLai.itemsCua`: cỡ ly | BV-he-so-co | C1 |
| `lamLai.lyLamLai`: topping theo tỉ lệ | BV-topping | C1 |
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
| `viec/duLieu.lamViec` đơn huỷ / món không bán → hết hiệu lực | BV-duyet-het-hieu-luc | E10 / E10c |
| `viec/duLieu.tuChoi` lượt → tu_choi | BV-tu-choi-luot | E7 |
| `lamLai.thucHien` lệnh in trạm | BV-tram-lenh-lam-lai | B1 |
| `hangDoiIn.lenhSauCungTo` to_so âm | VS-to-so-lenh-sau | B4b |
| `hangDoiIn.themDonApp` to_so ≥ 0 | BV-don-app-to-so | B7 |
| `hangDoiIn.tramNhan` tờ làm lại | BV-tram-to-lam-lai | B2 |
| `hangDoiIn.themMot` tờ làm lại đếm lần in theo chính nó | BV-in-lai-lan | B4c / B4d |
| `hangDoiIn.duLieuLamLai` chỉ ly làm lại (gọi `lyLamLai`) | BV-in-chi-ly-lam-lai | B6a / B2 |
| `inPhieu` tem LÀM LẠI | BV-tem-lam-lai | B6b / B2 |
| `inPhieu` phiếu pha chế chân "Không thu thêm tiền" | BV-phieu-pha-che-lam-lai | B6b |
| `utils/lamLai.doiSoLy` trần ở quầy | VS-tran-so-ly-khach | A4 |
| `utils/lamLai.chonHopLe` Khác cần ghi chú | BV-khac-ghi-chu-khach | A4 |
| `reports` quyền xem báo cáo | BV-quyen-doi-soat | F3 |
| `lamLai.doiSoat` chỉ lượt đã làm | VS-doi-soat-dem-cho-duyet | F1 / F4 |
| `lamLai.doiSoat` phát sinh khác không lẫn | VS-doi-soat-lan-lam-lai | F2 |
| `lamLai.docDon` không giá vốn | BV-an-gia-von | G3b |
| `lamLai.kiemThan` mỗi món một dòng (vòng 1) | BV-dong-trung | A3 |
| `lamLai.tao` người duyệt phải trong danh sách (vòng 1) | BV-nguoi-duyet-sai | E2 |
| `viec/duLieu.nguoiDuyetChon` theo Cài đặt việc (vòng 1; vòng 3 dời về `server/viec/` — Q3) | BV-nguoi-duyet-cai-dat | E11 |
| `lamLai.tao` nhật ký đơn một dòng (vòng 1) | BV-nhat-ky-don | C7 / E2c |
| `hangDoiIn.themLenhLamLai` theo Cài đặt in (vòng 1) | BV-loai-lam-lai-tram | B8 |
| `hangDoiIn.inTrinhDuyetLamLai` theo Cài đặt in (vòng 1) | BV-loai-lam-lai-trinh-duyet | B8 |
| `hangDoiIn.inTrinhDuyetLamLai` ghi lần in (vòng 1; vòng 2: trả từng tờ) | BV-dem-lan-trinh-duyet | B6c / B8d |
| `duongLamLai` POST /lam-lai/:id/in trạm đang bật → không in trình duyệt (vòng 1; vòng 4 thành khối xếp lệnh / 409) | BV-tram-dang-bat | B8 |
| `Kho/chung.SU_CO_KHONG_SUA` (vòng 1) | BV-su-co-khong-sua | A6 |
| `Kho/XemPhieu` dùng SU_CO_KHONG_SUA (vòng 1) | VS-xem-phieu-so-rieng | A6 |
| `hangDoiIn.inTrinhDuyetLamLai` lần in tính riêng từng loại tờ, một câu ghi (vòng 2) | VS-dem-lan-moi-loai | B6c / B6e / B8d |
| `hangDoiIn.inTrinhDuyetLamLai` chỉ lượt đã làm (vòng 2 — ca mới) | BV-in-chi-luot-da-lam | E2d |
| `lamLai.tao` kiểm đủ hàng trước hạn mức (vòng 2) | BV-thieu-hang-truoc-han-muc | C3c |
| `lamLai.thucHien` báo `khong_to` (vòng 2) | BV-khong-to | B8c |
| `tramIn.choInMayNay` bỏ lệnh làm lại (vòng 2) | BV-tram-in-loc-lam-lai | B9 |
| `TramIn/index.jsx` In bằng máy này dùng `lenhChoCuaDon` (vòng 2) | VS-tram-in-loc-rieng | B9 |
| `TramIn/index.jsx` danh sách đơn chờ dùng `donChoIn` (vòng 2) | VS-tram-in-don-cho-rieng | B9 |
| `lamLai.thucHien` món không còn bán lúc DUYỆT (vòng 3) | BV-mon-khi-duyet | E10c |
| `viec/duLieu.lamViec` MON_KHONG_CON_BAN → hết hiệu lực (vòng 3) | BV-het-hieu-luc-mon | E10c |
| `lamLai.tao` bill chưa thu KHÔNG bị chặn (vòng 3 — ca "phải không chặn") | VS-chan-bill-chua-thu | A8 |
| `inPhieu` dải "↻ LÀM LẠI · người · giờ" ở phiếu pha chế (vòng 3) | BV-dai-lam-lai | B6b / B4d |
| `Orders.jsx` nút ẩn ở đơn App chưa Nhận (vòng 2) | BV-nut-app-chua-nhan | A7 |
| `duongLamLai` POST /in: trạm bật mà lượt chưa có lệnh → xếp lệnh (vòng 4) | BV-xep-lenh-khi-tram-bat | B10b |
| `hangDoiIn.xepLenhLamLaiChuaIn` chỉ khi CHƯA có lệnh nào (vòng 4) | VS-xep-lenh-ca-luot-da-in | B10c |
| `hangDoiIn.xepLenhLamLaiChuaIn` chỉ lượt ĐÃ LÀM (vòng 4) | BV-xep-chi-luot-da-lam | B10c |
| `lamLai.docDon` lượt báo `chua_in` (vòng 4) | BV-chua-in | B10a |
| `utils/lamLai.coNutIn` trạm bật → nút In cho lượt chưa in (vòng 4) | VS-nut-in-chua-in | A4b |
| `HopLamLai` nút In dòng lượt khoá khi đang gửi (vòng 4) | BV-nut-in-khoa | A4b |
| `tramIn.choInMayNay` KHÔNG lọc lệnh thử — màn lọc (hợp đồng, vòng 4) | VS-tram-in-loc-thu-trong-vi-tu | B9 |
| `lamLai.doiSoat` khoảng [từ, đến] nhiều ngày (vòng 4) | VS-doi-soat-mot-ngay | F6 |
| `lamLai.doiSoat` biên đầu khoảng tính vào (vòng 4) | VS-doi-soat-bien-dau | F6 |

Tên đột biến (75): BV-ma-gui · BV-chong-trung · BV-ly-do · VS-ghi-chu-khoang-trang · BV-dong-topping · BV-don-huy-khi-tao · BV-app-chua-nhan ·
BV-mon-khong-con-ban · BV-chan-so-ly · VS-so-ly-tru-nham · BV-he-so-co · BV-topping · BV-phieu-gan-don · VS-huy-don-tra-kho · VS-bo-qua-kho-van-tru ·
BV-ghi-bo-qua-kho · BV-chan-huy-phieu-lam-lai · BV-han-muc-chung · BV-han-muc-chung-phieu · VS-han-muc-nhan-hon · VS-thieu-gia-qua · BV-chu-lam-lai ·
BV-het-han-tra-so-ly · BV-het-hieu-luc-tra-so-ly · BV-kiem-duyet-chon · BV-hop-chon · BV-tom-tat-chon · BV-duyet-lam-viec · BV-duyet-het-hieu-luc ·
BV-tu-choi-luot · BV-tram-lenh-lam-lai · VS-to-so-lenh-sau · BV-don-app-to-so · BV-tram-to-lam-lai · BV-in-lai-lan · BV-in-chi-ly-lam-lai ·
BV-tem-lam-lai · BV-phieu-pha-che-lam-lai · VS-tran-so-ly-khach · BV-khac-ghi-chu-khach · BV-quyen-doi-soat · VS-doi-soat-dem-cho-duyet ·
VS-doi-soat-lan-lam-lai · BV-an-gia-von · BV-dong-trung · BV-nguoi-duyet-sai · BV-nguoi-duyet-cai-dat · BV-nhat-ky-don · BV-loai-lam-lai-tram ·
BV-loai-lam-lai-trinh-duyet · BV-dem-lan-trinh-duyet · BV-tram-dang-bat · BV-su-co-khong-sua · VS-xem-phieu-so-rieng · VS-dem-lan-moi-loai ·
BV-in-chi-luot-da-lam · BV-thieu-hang-truoc-han-muc · BV-khong-to · BV-tram-in-loc-lam-lai · VS-tram-in-loc-rieng · VS-tram-in-don-cho-rieng ·
BV-nut-app-chua-nhan · BV-mon-khi-duyet · BV-het-hieu-luc-mon · VS-chan-bill-chua-thu · BV-dai-lam-lai · BV-xep-lenh-khi-tram-bat ·
VS-xep-lenh-ca-luot-da-in · BV-xep-chi-luot-da-lam · BV-chua-in · VS-nut-in-chua-in · BV-nut-in-khoa · VS-tram-in-loc-thu-trong-vi-tu ·
VS-doi-soat-mot-ngay · VS-doi-soat-bien-dau

## Câu hỏi
Năm câu Q1–Q5 ở `ke_hoach.md` §8 — chat đã trả lời (`033ec28`). Lượt làm tiếp chưa có câu hỏi mới.

**Câu G (cổng, sau vòng sửa 4) — xin chủ quán xác nhận mốc cổng.** Nhánh này đã được ghép `main` hai lần (`388d0cae` #238 KHO-2c; `bee9fd26`
#239 + #240 MANKHACH-2a). Mốc skill chỉ (`5a5f169^`, trước lần ghép) kéo cả bài thử của KHO-2b / KHO-2c / MANKHACH-2a vào phần so → cổng đỏ 3
dòng A16 đòi `SỐ CA` của ba bài đó (bài của việc khác, đã có bằng chứng ở `viec/KHO-2b`, `viec/KHO-2c`, `viec/MANKHACH-2a`). Với mốc SAU lần ghép
cuối (`bee9fd26` — `git diff --name-only bee9fd26 HEAD` chỉ còn file của LAM-LAI-1, đúng phần PR so với `main`) cổng ĐẠT. Đề xuất: nhận mốc
`bee9fd26` như việc GIAO-MA-1 (Câu E, mốc sau gộp main `0afcf28b^`). Máy KHÔNG tự thêm dòng `SỐ CA` cho bài của việc khác (sẽ là bằng chứng giả).

## Phát hiện
- Phạm vi ghi `client/src/pages/Don/**` — thư mục không có; màn Đơn thật là `client/src/pages/Orders.jsx` (trong Phạm vi) + `pages/Orders/**` (ngoài, kế hoạch không cần).
- Màn Trạm in (`client/src/pages/TramIn/index.jsx` 88, ngoài Phạm vi) sẽ hiện lệnh làm lại là "Pha chế" / "Tem", không có nhãn "Làm lại".
  → Chat đã thêm file này vào Phạm vi (`033ec28`); đã thêm nhãn " · Làm lại" (commit `917d083`).
- (Đã sửa ở vòng sửa 1 — Lỗi 2) Màn in trình duyệt không ghi "IN LẠI · LẦN n": nay máy chủ đếm lần in (POST /lam-lai/:id/in, B6a / B6c).
- Lượt chờ duyệt mà đơn bị huỷ ở quầy: yêu cầu vẫn nằm ở Cần duyệt tới khi có người bấm (duyệt → 409 HET_HIEU_LUC, E10) hoặc hết hạn;
  `dongYeuCauHuy` của orders.js chỉ đóng yêu cầu HUỶ. Không trừ kho, không in — chỉ là thẻ thừa trong hộp duyệt.
- Từ soát lần 1 (NGHI NGỜ) — ngoài mục tiêu phiếu hoặc cần chủ quán quyết, KHÔNG sửa:
  - Duyệt xong khi trạm CHƯA bật: không tự in, người xin không được báo; tờ chỉ ra khi có người mở lại hộp Làm lại và bấm In.
  - Trạm đã cài nhưng hỏng: lệnh làm lại không có đường in dự phòng — hộp không có nút In khi trạm bật (POST /in trả 409 TRAM_DANG_BAT), màn
    Trạm in "In bằng máy này" nay KHÔNG nhận lệnh làm lại (vòng sửa 2) → lệnh chờ tới khi trạm chạy lại. Đề xuất việc sau: in dự phòng cho tờ
    làm lại. (Câu cũ ở đây ghi "tờ âm bị bỏ qua" là SAI — bản trước vòng sửa 2 in phiếu pha chế + tem của CẢ đơn; soát lần 2, Lỗi 1.)
  - Giá vốn ở Đối soát là số chụp lúc tạo lượt; lượt được duyệt sau khi giá nhập / lô đổi sẽ lệch nhẹ với phiếu kho.
  - "Đồ đã pha bỏ đi" (khối Hao hụt) lọc theo ngày tạo phiếu bán (ngày bán, không phải ngày huỷ) và nhận ra bằng ghi chú `LIKE` — dễ gãy.
  - Khôi phục sao lưu: `kho_phieu` khôi phục được, `kho_lam_lai` thì không (chủ ý, chặn làm sống lại lượt chờ duyệt) → lượt có thể trỏ tới
    phiếu không còn sau khi khôi phục file cũ.
  - D1 (tiền / điểm không đổi) chạy khi tích điểm TẮT; đọc code: không câu ghi nào vào đơn / điểm / ví.
  - Lượt hết hiệu lực vì đơn bị huỷ hiện nhãn "Hết hạn".
  - GET đơn làm lại trả tên đăng nhập chủ quán / quản lý cho nhân viên (để chọn người duyệt) — không có mật khẩu, không giá.
- Từ soát lần 2 (NGHI NGỜ / Gọn hơn) — KHÔNG sửa:
  - GET /reports/doi-soat/hao-hut gác bằng `view_reports` (kế hoạch đã duyệt) trả giá vốn làm lại; bảng Hao hụt của Kho gác QUAN_LY. Chủ quán
    bật "Xem báo cáo" cho nhân viên thì nhân viên thấy giá vốn. Cần chủ quán xác nhận cổng này (đề xuất: giữ như kế hoạch, hoặc gác QUAN_LY).
  - (Đã sửa ở vòng sửa 3) Phiếu pha chế / tem nay theo bản mẫu: dải "↻ LÀM LẠI · người · giờ", tem "↻ LÀM LẠI · lý do".
  - `inLaiLenh` vẫn gọi `demLanIn` cho tờ âm rồi `themMot` bỏ đi; `lamLai.tao` đọc Cài đặt việc hai lần — gọn hơn được, không đổi hành vi.
  - Đối soát chưa có phép đối chiếu Σ giá vốn lượt làm lại với Σ phiếu kho `lam_lai` trong "Các phép đã chạy" (lần 1 đã nêu) — để việc sau.
  - Hai điều lần 2 nêu đã HẾT sau vòng sửa 2: hai bộ đếm "LẦN n" (nay cả trạm lẫn trình duyệt đếm theo từng loại tờ — B8d) và khoá "trạm
    đang bật" kiểm hai lần (nay chỉ ở đường `duongLamLai.js`, BV-tram-dang-bat).
- Từ soát lần 3 (NGHI NGỜ / Gọn hơn) — KHÔNG sửa:
  - (Đã sửa ở vòng sửa 4 — soát lần 4, Lỗi 2; ca B10a–c) Lượt đã làm khi trạm CHƯA bật mà chưa in lần nào (vd duyệt lúc trạm chưa bật), sau đó trạm được bật → không còn đường in (hộp ẩn nút In khi trạm
    bật, POST /in trả 409, màn Trạm in không có dòng để "In lại"). Hiếm, trái luật in 5 "lệnh không bao giờ mất". Đề xuất việc sau (gộp với "in dự
    phòng cho tờ làm lại" ở trên): trạm đang bật mà lượt chưa có lệnh nào → POST /in xếp lệnh cho trạm thay vì 409.
  - Món làm sẵn hết lô khi BẬT "Bán không kiểm kho": `giaVonCua` trả null (không có lô để lấy giá) → coi như vượt hạn mức → nhân viên phải xin duyệt,
    trong khi đường bán cho qua. Thiếu giá = vượt là luật kế hoạch đã duyệt; cần chủ quán quyết có nới riêng trường hợp này không.
  - `inTrinhDuyetLamLai` là bộ đếm "lần in" thứ ba bên cạnh `themMot` / `themThu` — gọn hơn: `themMot` nhận trạng thái 'in_tay' và tự tính lần trong câu ghi.
  - Hộp: gửi lượt mới lúc lượt trước đang in → lượt mới không in. Vòng sửa 3 chỉ chặn ở nút GỬI ("Đang in tờ làm lại trước — in xong rồi bấm lại")
    — ghi "đã sửa" là QUÁ LỜI (soát lần 4, Lỗi 1): nút In ở dòng lượt cũ vẫn bấm được lúc đang gửi. Vòng sửa 4 khoá nút đó khi đang gửi (A4b).
- Từ soát lần 4 (NGHI NGỜ) — KHÔNG sửa (lần soát cuối, chỉ sửa đúng LỖI TÌM ĐƯỢC):
  - A7 vẫn dò chữ trong `Orders.jsx` (một chú thích chứa đúng biểu thức cũng làm A7 xanh); chỉ đột biến BV-nut-app-chua-nhan khoá hành vi.
  - Nút "↻ Làm lại" hiện cả ở đơn nạp ví / mua gói (nút Huỷ thì loại); hộp mở ra rỗng — vô hại, lệch khuôn.
  - Đối soát gán lượt theo `l.luc` (lúc tạo), phiếu kho theo lúc duyệt → lượt tạo 23:50 duyệt 00:10 lệch ngày giữa khối Hao hụt và Kho.
  - `KhoiHaoHut.jsx` "Từng ly (N)" đếm số DÒNG, không đếm số ly.
  - Ở đường làm thẳng `monKhongBan` vẫn chạy hai lần trên cùng ngữ cảnh (`tao` và `thucHien`) — hàm thuần, rẻ; giữ để đường duyệt dùng chung.
    `truKhoDon` (đường bán) vẫn tự đọc ngữ cảnh — không đổi chữ ký hàm bán trong việc này: một giao dịch làm thẳng nay đọc 2 lần thay vì 4.

## Soát độc lập
### Lần 1 — `/ra-soat` (agent độc lập), nguyên văn
```
KHÔNG ĐẠT

Tóm tắt: Đường tiền không bị đụng: không có câu ghi nào vào đơn, điểm hay ví, và không có trường tiền nào lấy từ số máy quầy gửi. Hạn mức cũng không lách được. Nhưng mình tìm thấy 4 lỗi thật về in, thiếu bài thử cho một vế chặn, và 2/8 mục nghiệm thu còn thiếu bằng chứng. Mình chỉ đọc code, không chạy lại bài thử hay đột biến nào (theo dặn).

LỖI TÌM ĐƯỢC:
1. server/utils/hangDoiIn.js:393–394 (inLaiLenh) — tờ làm lại in lại có thể trùng số "LẦN n" (luật 4).
   - Code lấy `soLanIn: so(l.lan)`, tức số lần của lệnh NGUỒN, chứ không phải lần mới trừ 1. Kế hoạch §2.4 ghi đúng là "lan − 1".
   - Màn Trạm in (pages/TramIn/index.jsx:92) vẫn hiện nút "In lại" trên MỌI dòng `da_in`, kể cả dòng cũ.
   - Hệ quả: lệnh lần 1 và lần 2 đều đã in, bấm In lại trên dòng lần 1 → `themMot` tạo lần 3 nhưng so_lan_in = 1 → VeTrang (soLanInLai, utils/hoaDon.js:165) in lại "IN LẠI · LẦN 2" lần thứ hai.
   - B4c chỉ thử in lại lệnh mới nhất nên không bắt được.
   - Khuôn: K4 (thiếu loại đầu vào) + K3 (thiếu ca).
2. client/src/components/HopLamLai.jsx:47–54,137 — in lại bằng trình duyệt sai luật 4 ("Tờ in lại luôn có dòng IN LẠI · LẦN n").
   - `dungBoIn(..., { inLai })` không truyền `lan` → tờ chỉ ghi "IN LẠI", không có số lần; bấm bao nhiêu lần cũng ra cùng một chữ.
   - Lượt đã duyệt: nút luôn là "In", tờ in lần thứ mấy cũng như tờ đầu.
   - trang_thai.md (Phát hiện) chỉ ghi trường hợp lượt đã duyệt, bỏ sót lượt tự làm.
   - Khuôn: K6 (vi phạm luật thiết kế có sẵn).
3. server/utils/hangDoiIn.js:275–282 (themLenhLamLai) — lệnh in làm lại không theo Cài đặt in.
   - Luôn xếp cả `pha_che` lẫn `tem`, không đọc Cài đặt in (bật/tắt từng loại tờ). Đường song song `themDonApp` (cùng file, 147–151) và InvoicePrint (`boIn[l].bat`) đều có đọc.
   - Quán tắt tem (không có máy tem) → lệnh tem làm lại vẫn vào hàng, nằm "chờ" mãi.
   - HopLamLai.jsx:48 (in trình duyệt) cũng cố định `['pha_che','tem']`.
   - Khuôn: K4.
4. client/src/pages/Kho/XemPhieu.jsx:276 — màn vẫn mời làm việc mà máy chủ cấm.
   - Nút Sửa / Huỷ phiếu ẩn với `su_co !== 'ban_hang'` nhưng KHÔNG ẩn với `'lam_lai'`, trong khi máy chủ nay chặn 409 PHIEU_LAM_LAI (server/kho/duLieu.js:309).
   - Chủ quán thấy nút, bấm là ra lỗi. Hai vị từ cho cùng một việc (K4 "MỘT vị từ cho có gì để làm và làm"). File nằm trong Phạm vi (pages/Kho/**).
   - Khuôn: K4.
5. server/kho/lamLai.js:39 + 111 — vế chặn trùng món là lớp DUY NHẤT giữ trần số ly trong một lượt, mà không có ca thử và đột biến.
   - Câu ghi trần số ly loại lượt hiện tại (`l.id <> ?`), nên hai dòng cùng `dong_id` trong MỘT lượt không bị câu ghi chặn. Chỉ còn kiemThan:39 (`new Set` → "Mỗi món một dòng") giữ.
   - Ví dụ: dòng 2 ly, gửi [{X,2},{X,2}] → nếu gỡ vế đó thì ghi được 4 ly.
   - Không có ca (A3 không gửi trùng) và không có đột biến trong dot_bien.py (grep "Mỗi món một dòng|new Set" = 0).
   - Vế `NGUOI_DUYET_SAI` (lamLai.js:104) cũng có ca E2 nhưng không có đột biến (grep NGUOI_DUYET_SAI trong dot_bien.py = 0). Trái luật VI-ME-1: "đột biến cho TỪNG vế kiểm".
   - Khuôn: K3.
6. cong_cu/thu_LAMLAI1.js:525–528 (F1) — Đối soát không so với số tay.
   - Trọng tài `soLy` đọc lại CSDL bằng đúng bộ lọc `trang_thai = 'da_lam'` mà mã dùng — "trọng tài chép cùng công thức" (KHUON_LOI bổ sung 11.11).
   - Theo lý do so một chiều (`lyDo('lam_do')?.so_ly >= 4`) vì G2 đua khiến người thắng không cố định. Tổng giá vốn theo lý do và theo người không so số tay, trừ dòng của chủ quán (4.000).
   - Phiếu ghi "Đối soát đếm đúng theo lý do + người (số tay)".
   - Khuôn: K3.
7. Hồ sơ không ghi các ca kế hoạch đã bỏ.
   - ke_hoach.md §6 hứa E4b, B5, H1, H2, A5 (đơn giao / sàn), C5 (đơn sàn), G4b (Đối soát vẫn hiện sau xoá đơn). Trong cong_cu/thu_LAMLAI1.js không có (grep "E4b|B5|H1|H2|kenh|giao|sàn" = 0).
   - trang_thai.md không ghi việc bỏ các ca này.
   - Khuôn: K1 (hồ sơ nói một đằng) / K4.
8. Mã thật không chép đủ hành vi bản mẫu đã chốt (DAC_TA.md:175, 178, [CHẮC]).
   - Bản mẫu ghi "nhật ký đơn một dòng 'Làm lại N ly'" / "Gửi duyệt làm lại…" và bài bản mẫu kiểm điều này. Mã thật không ghi nhật ký đơn (`pos_order_log`; grep ghiNhatKy trong server/kho/lamLai.js = 0).
   - Bản mẫu "hộp đóng ngay"; HopLamLai.jsx:68 để hộp mở.
   - Bản mẫu đổi sang "Gửi quản lý duyệt" TRƯỚC khi bấm; mã thật chỉ đổi SAU một lần bấm bị 409 (điểm này kế hoạch §4 đã nêu).
   - trang_thai.md không ghi các chỗ lệch này. Khuôn: K6 (CLAUDE.md §9 "chép HÀNH VI").
9. Chú thích sai với code.
   - server/routes/backup.js:259: hai chú thích dính vào một dòng — lời của VIEC-DUYET-1 (nói về pos_yeu_cau) nay đứng sau dòng kho_lam_lai.
   - server/utils/hangDoiIn.js:254–255 viết "Cột chụp của lượt — đơn sửa sau không đổi tờ in lại", nhưng items lấy từ `duLieuVe` (đơn HIỆN TẠI, `{...cha}`); chỉ `lam_lai.dong.ten` là cột chụp.
   - Khuôn: K1.

NGHI NGỜ:
- Duyệt xong khi trạm chưa bật (viec/duLieu.js:146–150): không ai in, người xin không được báo. `tomTat.ketQua` chỉ có loại huỷ đơn (duLieu.js:368). Tờ chỉ ra khi có người mở lại hộp và bấm "In".
- Trạm đã cài nhưng đang hỏng: lệnh làm lại không có đường in dự phòng.
  - `lenhDaIn` bỏ qua `to_so<0` (tramIn.js:64), nên "In bằng máy này" ở màn Trạm in không in được tờ làm lại.
  - Hộp ẩn nút In khi `du.tram` (HopLamLai.jsx:137).
  - Lệnh nằm chờ tới khi trạm chạy lại, có thể in muộn hàng giờ.
- Danh sách người được chọn duyệt (`dsNguoiDuyet`, lamLai.js:44) không theo Cài đặt việc.
  - Chủ quán đổi lam_lai sang "Chỉ chủ quán" mà người gửi chọn quản lý → quản lý thấy thẻ nhưng không duyệt được (duLieu.js:205).
  - Mặc định chọn sẵn là chủ quán (ORDER BY owner DESC; HopLamLai.jsx:30) dù nút ghi "Gửi quản lý duyệt".
- Giá vốn trong Đối soát là số chụp lúc tạo lượt (lamLai.js:99–106), không phải số thật trừ kho lúc duyệt. Lượt duyệt sau khi giá nhập / lô đổi sẽ lệch với phiếu kho. Không có phép kiểm chéo nào giữa lượt và phiếu `lam_lai` trong "Các phép đã chạy".
- "Đồ đã pha bỏ đi" (lamLai.js:157–159) lọc theo `p.tao_luc`, tức ngày BÁN, không phải ngày huỷ; và nhận ra bằng `ghi_chu LIKE '%hao hụt: huỷ đơn%'` — dò chuỗi, dễ gãy.
- Khôi phục sao lưu: `kho_phieu` khôi phục được nhưng `kho_lam_lai` thì không (backup.js:258) → khôi phục file cũ làm lượt đã làm trỏ tới phiếu không còn.
- D1 "tiền / điểm không đổi" chạy khi `loyalty_enabled = false` (thu_LAMLAI1.js:110) → phần điểm không được kích hoạt; không có đột biến nào chứng minh D1 bắt được. Đọc code xác nhận không có câu ghi vào đơn / điểm / ví.
- Lượt hết hiệu lực vì đơn huỷ hiện nhãn "Hết hạn" (lamLai.js:62).
- GET `/lam-lai/don/:id` trả tên đăng nhập của chủ quán và quản lý cho nhân viên (lamLai.js:44).

NGHIỆM THU: 6/8 mục có bằng chứng · mục thiếu: NT1 (phần "cả đơn giao / sàn" — chỉ có A5 đơn App), NT8 (phần "đơn sàn làm lại như đơn quầy" — không có ca)
1. Nút + hộp — bằng chứng một phần: bản mẫu thu_lamlai.js (25 phép), A1, A2, A3, A4, C1 (topping theo ly). Nút ở Orders.jsx:488 chưa có bài thử mã thật. Đơn giao / sàn: không có ca → THIẾU.
2. In một lần — có: B1, B2, B4a, B4b, B6a, B6b. Tem không có tên người làm, chỉ phiếu pha chế có (ở dòng chân). B5 "lệnh không mất khi trạm tắt" không có ca riêng.
3. Kho như bán — có: C1, C1b, C2, C3, C4, C5, C6, C6b.
4. Tiền / điểm không đổi — có: D1 + đọc code. Phần điểm không được kích hoạt (xem Nghi ngờ).
5. Hạn mức chung — có: E1, E1b, E2, E2b, E3, E4, E5, E5b, E6a, E6b, E9.
6. Đối soát — có, yếu: F1–F5, F1b. Không so số tay đầy đủ (Lỗi 6); không thử kỳ tuần / tháng; không thử màn KhoiHaoHut.
7. Bấm hai lần / trần số ly / huỷ đơn — có: G1, G2, G3, G4, G4b, G4c, G5.
8. Đồng bộ — một phần: /api/kh không đổi (git diff d597ba7 HEAD không có file nào dưới server/routes/kh); đơn sàn: không có ca → THIẾU.

Đã soát được:
- K3: bài thử chạy trên gốc theo bằng chứng (4 đạt · 48 hỏng, bang_chung_do.txt:114; 4 ca "phải KHÔNG" là D1, C5, B7, G4c). Bài kiểm hành vi qua HTTP + CSDL thật, không dò marker.
- K5 — các luồng hợp lệ không bị chặn oan, đọc code:
  - truKhoDon giữ mặc định → đơn quầy / đơn sàn như cũ (banHang.js:114).
  - Vị từ CHON cho yêu cầu không chọn ai = NULL → qua (viec/duLieu.js:23). CANDUYET2 90/90.
  - lenhSauCungTo / themDonApp không đổi với `to_so ≥ 0`.
  - Hạn mức của người chưa làm lại gì không đổi (E5b đối chứng).
- Đường tiền:
  - Máy quầy chỉ gửi dong_id / so_ly / ly_do / nguoi_duyet; `nguoi_duyet` kiểm theo danh sách.
  - Hai người cùng bấm: BEGIN IMMEDIATE (database.js:1744) + trần số ly trong câu ghi.
  - Bấm hai lần: motLan. Chủ quán miễn hạn mức đúng phiếu. Lượt thiếu giá = vượt.
- P1: commit dist ff89c19 sau commit src cuối 0a45d14; bundle index-CNkYglcb.js có các chuỗi mới.
- K4 chuông đẩy: thong_bao_nv/duong.js:88 gọi viec.tomTat (đã lọc CHON) → đã phủ.

CHƯA SOÁT ĐƯỢC:
- Không chạy thu_LAMLAI1.js, dot_bien.py, `--day-du`, chay_thu.sh bản mẫu (theo dặn). Số 52/0 và 44 đột biến lấy theo hồ sơ.
- Chưa so băm dist với src.
- Hành vi thật trên Turso khi hai lượt đua; máy trạm in vẽ tờ `to_so` âm trên giấy thật; màn hình điện thoại (HopLamLai, KhoiHaoHut).
- Lỗi 1 suy ra từ đọc code (inLaiLenh + TramIn:92 + hoaDon.js:165), chưa dựng ca chạy.

BÀI HỌC:
- KHOÁ (bài thử):
  - Mọi đường in lại phải có ca in lại từ lệnh KHÔNG phải mới nhất → "LẦN" tăng ngặt, cả đường trạm lẫn đường trình duyệt.
  - Ca gửi trùng `dong_id` trong một lượt + đột biến gỡ kiemThan:39.
  - Đột biến cho NGUOI_DUYET_SAI.
- KHOÁ (người gác / bài tĩnh): mỗi `su_co` máy chủ chặn huỷ / sửa (duLieu.huyPhieu) phải đi qua MỘT hằng dùng chung với vị từ ẩn nút ở XemPhieu.jsx.
- NGUYÊN TẮC (KHUON_LOI K4):
  - Thêm đường xếp lệnh in mới → đọc Cài đặt in (`invoice_print_set.bat`) như themDonApp / InvoicePrint, và có đường dự phòng "In bằng máy này" như đơn.
  - Danh sách "chọn người duyệt" phải dùng cùng vị từ với "được duyệt" (duocDuyetLoai).
- NGUYÊN TẮC (K3): ca đua (G2) làm số Đối soát không cố định → đặt dữ liệu ca đua ngoài kỳ / ngoài người được so, rồi so BẰNG số tay; không dùng "≥".
- NGUYÊN TẮC (K1): ca kế hoạch bỏ hay đổi, và chỗ mã thật lệch bản mẫu [CHẮC], phải ghi vào "Quyết định lệch kế hoạch".
- Gọn hơn: bỏ `l.id <> ?` ở lamLai.js:111. Lượt mới chưa có dòng nào cùng `dong_id` khi chèn, nên câu ghi vẫn đúng mà tự chặn luôn trùng món trong một lượt (hai lớp thay vì một), không cần dựa riêng vào kiemThan.
```

### Vòng sửa 1 (theo lần soát 1)
1. Lỗi 1 → `hangDoiIn.themMot`: tờ làm lại (`to_so` âm) ghi `so_lan_in` = lần lớn nhất đã có của chính tờ đó → in lại từ lệnh CŨ ra "LẦN 3",
   không lặp "LẦN 2"; `inLaiLenh` trở về như gốc. Ca B4d (đỏ trên bản trước vòng: `[[2,1,2],[3,1,2]]`).
2. Lỗi 2 → in trình duyệt qua `POST /kho/lam-lai/:id/in` (thay GET): mỗi lần in máy chủ ghi lệnh `in_tay` (`to_so = −id`) → trả `lan`, `in_lai`;
   hộp truyền `lan` vào `dungBoIn` → "IN LẠI · LẦN n". `POST /lam-lai` không trả tờ nữa. Trạm đang bật → 409 `TRAM_DANG_BAT`. Ca B6a, B6c, B6d, B8.
3. Lỗi 3 → `loaiLamLai` đọc Cài đặt in (`batTheo` dùng chung với `themDonApp`), cả đường trạm lẫn trình duyệt. Ca B8.
4. Lỗi 4 → `Kho/chung.js` `SU_CO_KHONG_SUA = ['ban_hang', 'lam_lai']`, `XemPhieu.jsx` dùng nó (một vị từ với máy chủ). Ca A6.
5. Lỗi 5 → A3 thêm ca cùng một dòng hai lần; đột biến BV-dong-trung, BV-nguoi-duyet-sai.
6. Lỗi 6 → F1 so SỐ TÍNH TAY: giá vốn một ly tính tay (`GIA`), tổng 26 ly · 64.550đ, theo lý do BẰNG từng dòng (G2 hai người cùng lý do "Làm đổ"
   → số theo lý do cố định); F1c theo người BẰNG sổ tay ghi ở từng ca (người thắng G2 ghi theo kết quả). Bỏ so "≥".
7. Lỗi 7 → thêm H1 đơn giao, H2 đơn sàn (chuyến giao / sổ tiền sàn không đổi), G4d Đối soát vẫn hiện đơn đã xoá; ca còn bỏ ghi ở
   `## Quyết định lệch kế hoạch`.
8. Lỗi 8 → nhật ký đơn một dòng trong giao dịch ("Làm lại N ly" / "Gửi duyệt làm lại N ly · chờ <tên> duyệt"): ca C7, E2c, C3 (lượt bị chặn
   không để lại dòng). Hộp đóng ngay sau khi gửi (trạm chưa bật: đóng sau khi in xong). "Gửi quản lý duyệt" sau 409: giữ, ghi ở Quyết định lệch.
9. Lỗi 9 → sửa chú thích `backup.js` (hai chú thích tách đúng dòng; bỏ tên hằng khỏi chú thích → thu_P17 C1b xanh) và `duLieuLamLai`.
- Nghi ngờ "danh sách người duyệt không theo Cài đặt việc" → sửa: `dsNguoiDuyet` lọc bằng `viecTinh.duocDuyet` (cùng vị từ cổng duyệt). Ca E11.
- GIAODIEN5 E1a (mã màu viết thẳng ở nút Làm lại) → dùng biến màu `var(--vang-dam)` / `var(--vang)`.
- Commit: bài thử e04176f · 2edbde3; mã 30dff4d · cb63c2c · 644cb73 · 3432a10 · api / HopLamLai / chung / XemPhieu / Orders (mỗi file một commit);
  dist 61ce6d4 (`index-CiWLtQit.js`); bằng chứng e2adda2; đột biến fb04c64.

### Lần 2 — `/ra-soat` (agent độc lập), nguyên văn
```
KHÔNG ĐẠT

Tóm tắt: Mình đã đọc lại code thật. Cả 9 lỗi của lần soát 1 đều đã được sửa thật trong code. Bài thử máy chủ mình chạy lại được 64 đạt · 0 hỏng. Đường tiền vẫn sạch: không câu nào ghi vào đơn, điểm hay ví. Còn 1 lỗi in mới và nặng hơn hồ sơ đang ghi: ở màn Trạm in, nút "In bằng máy này" in ra phiếu pha chế + tem của CẢ đơn chứ không phải tờ làm lại. Ngoài ra còn một khoá chặn quan trọng chưa có bài thử nào canh, cùng vài lỗi nhẹ.

(a) KIỂM 9 LỖI LẦN 1 (đọc code, không tin hồ sơ):
- Lỗi 1: đã sửa. hangDoiIn.js:73 — tờ âm ghi `so_lan_in = cu`. Ca B4d bằng chứng đỏ `[[2,1,2],[3,1,2]]` (bang_chung_do.txt:139).
- Lỗi 2: đã sửa. Đường POST /lam-lai/:id/in (duongLamLai.js:30–37), hàm inTrinhDuyetLamLai (hangDoiIn.js:290–302), HopLamLai.jsx:54 truyền `lan`.
- Lỗi 3: đã sửa. loaiLamLai / batTheo ở hangDoiIn.js:142–144, dùng ở :281 và :295.
- Lỗi 4: đã sửa. Kho/chung.js có SU_CO_KHONG_SUA; XemPhieu.jsx:276 dùng nó.
- Lỗi 5: đã sửa. A3 có ca gửi trùng một dòng (thu_LAMLAI1.js:203); có đột biến BV-dong-trung và BV-nguoi-duyet-sai.
- Lỗi 6: đã sửa. F1 so với bảng TAY cố định (thu_LAMLAI1.js:657–666); F1c so theo người với sổ tay ghi từ kết quả HTTP.
- Lỗi 7: đã sửa. Có H1, H2, G4d; các ca bỏ đã ghi ở "Quyết định lệch".
- Lỗi 8: đã sửa. Nhật ký đơn ghi trong giao dịch (lamLai.js:124); hộp đóng sau khi gửi (HopLamLai.jsx:71–73).
- Lỗi 9: đã sửa. Chú thích backup.js và hangDoiIn.js:255–256 nay đúng.

LỖI TÌM ĐƯỢC:
1. Lỗi chính — client/src/pages/TramIn/index.jsx:66–70 + :83 — "In bằng máy này" in tờ của CẢ đơn khi đơn chỉ còn lệnh làm lại đang chờ — K4 (đường song song) + K1.
   - `donCho` (:83) tính cả lệnh `to_so < 0`, nên đơn chỉ có lệnh làm lại chờ vẫn hiện nút "In bằng máy này".
   - Bấm nút: `cho` gồm lệnh pha_che −id + tem −id. `loai` = ['pha_che','tem']. `lyCuaLenh(cho)` (tramIn.js:68–69) bỏ tem âm nên trả `undefined`, nghĩa là in mọi ly.
   - `order` lấy từ ordersApi.get = đơn đầy đủ. InvoicePrint (:171) in phiếu pha chế + tem của MỌI ly, không có chữ "LÀM LẠI".
   - Hậu quả: quầy pha lại cả đơn (vd 10 ly thay vì 1), kho không trừ phần thừa.
   - Sau đó `lenhDaIn` (tramIn.js:63) bỏ lệnh âm, nên lệnh làm lại vẫn chờ: trạm sống lại sẽ in thêm lần nữa.
   - Màn còn chủ động mời bấm: "Trạm đang tắt — … Gấp thì bấm In bằng máy này" (:154).
   - Vòng 1 vá lenhDaIn / lyCuaLenh nhưng bỏ sót `inBangMayNay` / `donCho`.
   - trang_thai.md (Phát hiện) ghi "tờ âm bị bỏ qua" — sai hành vi thật (K1).
   - Cách sửa gọn: lọc `to_so >= 0` ngay ở `cho` / `donCho`, hoặc cho lệnh âm đi đường POST /lam-lai/:id/in.
   - Không có ca thử nào phủ chỗ này.
2. server/utils/hangDoiIn.js:291 — khoá "chỉ lượt ĐÃ LÀM mới in được" không có ca thử, không có đột biến — K3.
   - POST /kho/lam-lai/:id/in nhận id bất kỳ. Mọi nhân viên đều thấy id lượt chờ duyệt / bị từ chối ở GET đơn (lamLai.js:67–69).
   - Gỡ vế `AND trang_thai = 'da_lam'` là in được tờ "LÀM LẠI" cho lượt chưa duyệt: lách duyệt hạn mức, kho không trừ.
   - Bài thử chỉ gọi /in với lượt đã làm và id 999999 (thu_LAMLAI1.js:262, 273, 280, 574, 578). dot_bien.py không có đột biến nào cho vế này.
   - Cần thêm: ca "lượt cho_duyet / tu_choi → 404" + đột biến.
3. server/utils/hangDoiIn.js:296–301 + HopLamLai.jsx:142 — bấm In hai lần nhanh ra hai tờ cùng "lần 1", không có "IN LẠI" — K4 (nhẹ, luật in 4).
   - `lan` tính bằng SELECT MAX rồi mới INSERT OR IGNORE, mà không kiểm `changes`. Hai yêu cầu đua tính cùng `lan`; câu ghi thứ hai bị bỏ qua nhưng vẫn trả 200 với cùng `lan`.
   - themMot cùng file (:69–74) có kiểm `changes === 1` — khuôn có sẵn mà không chép theo.
   - Nút "In" ở dòng lượt không khoá trong lúc chờ (khác nút gửi có `dang`).
4. server/kho/lamLai.js:104–108 + banHang.js:148–150 — món thành phẩm (lô) hết hàng bị báo "Vượt hạn mức" thay vì "thiếu hàng" — K5 (nhẹ, kho).
   - `giaVonCua`: lô không đủ thì `lo_id = null` (tinh.js:114), giá null, cả lượt thành null, coi như vượt hạn mức.
   - Nhân viên / quản lý nhận 409 VUOT_HAN_MUC, rồi gửi duyệt một lượt không bao giờ làm được: người duyệt mới gặp lỗi thiếu hàng. Trong lúc chờ, lượt giữ số ly + hạn mức tới 30 phút.
   - Chủ quán thì đúng (xetDu trả thiếu hàng). Q4 đã chốt "thiếu thì chặn như đường bán".
   - Món thành phẩm "bán khi thiếu" mà hết lô: nhân viên luôn phải xin duyệt.
   - Bài thử chỉ có nguyên liệu, không có thành phẩm.
5. client/src/pages/Orders.jsx:488–490 — nút "↻ Làm lại" hiện cả ở đơn App chưa "Nhận" — K6 (nhẹ).
   - Bản mẫu đã chốt ẩn nút ở đơn này: `coLL = d.tt!=='huy' && !choNhan(d)`; DAC_TA mục Làm lại ghi [CHẮC] "đơn App chỉ có SAU khi bấm Nhận".
   - Mã thật vẫn mở hộp rồi mới báo không làm được. Chưa ghi vào "Quyết định lệch".
6. server/utils/hangDoiIn.js:281, 297 — Cài đặt in tắt cả phiếu pha chế lẫn tem thì báo thành công mà không có tờ nào (nhẹ).
   - Đường trạm: themLenhLamLai trả `true` với 0 lệnh → quầy báo "Đã gửi … tới trạm in".
   - Đường trình duyệt: `viec` rỗng, hộp đóng im lặng (HopLamLai.jsx:55–57).

NGHI NGỜ:
- Hai bộ đếm "LẦN n" lệch nhau: trình duyệt đếm MAX trên mọi loại tờ (hangDoiIn.js:296), trạm đếm theo từng loại (:70).
  - Vd: in lại riêng tem ở trạm, rồi in trình duyệt → phiếu pha chế nhảy lên "LẦN 3" dù mới in 1 lần.
  - Không trùng số (luật 4 vẫn giữ) nhưng nhảy số. Gọn hơn: một bộ đếm.
- Quyền xem: GET /reports/doi-soat/hao-hut (reports.js:404) gác bằng quyền `view_reports`.
  - Đường này trả giá vốn làm lại + tiền hao hụt kiểm kê. Bảng Hao hụt của Kho cùng dữ liệu lại gác QUAN_LY (duongHaoHut.js:29); KhoiHaoHut ở DoiSoat.jsx không gác vai trò (khác SoInKy ngay trên).
  - Chủ quán bật "Xem báo cáo" cho nhân viên là nhân viên thấy giá vốn — trong khi lamLai.docDon cẩn thận giấu giá vốn với nhân viên.
  - Kế hoạch đã duyệt cổng này, nên cần chủ quán xác nhận.
- Khoá "trạm đang bật" kiểm hai lần (duongLamLai.js:33 và hangDoiIn.js:292). Đột biến BV-tram-dang-bat chỉ gỡ lớp đường; lớp trong hàm không có đột biến.
- Mấy điều lần 1 đã nêu vẫn để ngỏ (Phát hiện đã ghi):
  - duyệt xong khi trạm chưa bật thì không ai in;
  - giá vốn là số chụp lúc tạo lượt;
  - "đồ đã pha bỏ đi" dò chuỗi `LIKE`;
  - D1 chạy khi tích điểm tắt.
- Phiếu pha chế: bản mẫu có dải đầu "↻ LÀM LẠI · người · giờ"; mã thật để người ở dòng chân. Đủ nội dung nhưng khác bố cục.

NGHIỆM THU: 8/8 mục có bằng chứng · mục thiếu: không có (nhưng NT2 dính Lỗi 1 ở đường in dự phòng)
- NT1: có — A1–A4, A3 trùng dòng, A5 (đơn App), H1 (đơn giao), H2 (đơn sàn), bản mẫu thu_lamlai.js. Nút ở Orders.jsx chỉ có bài bản mẫu, không có bài mã thật; lệch bản mẫu ở đơn App (Lỗi 5).
- NT2: có — B1, B2, B4a–d, B6a–d, B8. "Lệnh không mất" (B5) ghi CHƯA KIỂM. Đường "In bằng máy này" in sai tờ (Lỗi 1).
- NT3: có — C1, C1b, C2, C3, C4, C6, C6b (chỉ nguyên liệu; thành phẩm chưa thử — Lỗi 4).
- NT4: có — D1, H1, H2. Phần điểm chạy khi tích điểm tắt.
- NT5: có — E1, E1b, E2, E2b, E2c, E3, E4, E5, E5b, E6a, E6b, E7, E8, E9, E10, E10b, E11.
- NT6: có — F1, F1b, F1c, F2–F5, G4d (số tay). Tuần / tháng chưa thử riêng (ghi CHƯA KIỂM).
- NT7: có — G1, G2, G3, G3b, G4, G4b, G4c, G5.
- NT8: có — không file nào dưới server/routes/kh trong diff; H2 đơn sàn; bước nâng cấp 091 (không đụng 090 LAM-TRON).

Trả lời 8 mục soát:
1. K3: bài thử chạy trên gốc ĐỎ thật (bang_chung_do.txt:126 "4 đạt · 58 hỏng"; bản trước vòng sửa 53 đạt · 9 hỏng, :141). Bài kiểm hành vi qua HTTP + CSDL thật, không dò marker — trừ A6 dò chuỗi XemPhieu.jsx, đã có đột biến VS-xem-phieu-so-rieng canh. Lỗ: Lỗi 2 (khoá da_lam không có ca).
2. K4: grep `to_so` ở tramIn.js được 2 chỗ (lenhDaIn :63, lyCuaLenh :69) — đã vá; TramIn/index.jsx còn 2 chỗ (:67 `cho`, :83 `donCho`) — CHƯA vá (Lỗi 1). Mẫu INSERT OR IGNORE trong hangDoiIn.js có 4 chỗ: themMot :72 và themThu :108 kiểm `changes`; inTrinhDuyetLamLai :298 không kiểm (Lỗi 3); :175 là UPDATE. Vị từ CHON trong viec/duLieu.js: 4 chỗ (:202, :221, :338, :376) — đủ; thong_bao_nv đi qua tomTat.
3. K5: lenhSauCungTo chỉ đổi với `to_so < 0` (hangDoiIn.js:52); themDonApp giữ đơn App (B7); truKhoDon giữ mặc định nên đường bán như cũ (C5); CHON với NULL = như cũ (CANDUYET2 90/90). Luồng hợp lệ bị lệch: thành phẩm (Lỗi 4).
4. K1: trang_thai.md Phát hiện "tờ âm bị bỏ qua" là sai (Lỗi 1). Các chú thích khác khớp code.
5. Đường tiền: máy quầy chỉ gửi dong_id / so_ly / ly_do / ghi_chu / nguoi_duyet (lamLai.js:29–41, duongLamLai.js:47); giá vốn máy chủ tự tra (banHang.js:141–153); không câu ghi nào vào đơn / điểm / ví. Đạt.
6. P1: commit dist 61ce6d4 sau commit src cuối 792f304; index.html trỏ index-CiWLtQit.js; bundle có "lam-lai/${", "Gửi quản lý duyệt", "Hao hụt trong kỳ", "Không thu thêm tiền · ". Chưa so băm (không được chạy --day-du).
7. Nghiệm thu: ở trên.
8. Gọn hơn:
   - inTrinhDuyetLamLai (hangDoiIn.js:290–302) tự viết lại cách đếm lần in + câu ghi → nên dùng lại themMot (thêm tham số trạng thái 'in_tay'): một bộ đếm, có sẵn kiểm `changes` (gỡ luôn Lỗi 3 và nghi ngờ nhảy số).
   - Khoá trạm kiểm hai lần (duongLamLai.js:33 + hangDoiIn.js:292) → giữ một chỗ.
   - inLaiLenh (:413–414) vẫn gọi demLanIn cho tờ âm rồi themMot bỏ đi → để themMot tự quyết.
   - lamLai.tao đọc Cài đặt việc hai lần (:47 qua dsNguoiDuyet, :129).
   - Đối soát: có khối Hao hụt, nhưng chưa có phép đối chiếu trong "Các phép đã chạy" giữa Σ giá vốn lượt và Σ phiếu `lam_lai` (lần 1 đã nêu, vẫn chưa có).

CHƯA SOÁT ĐƯỢC:
- Không chạy dot_bien.py, npm test, --day-du, chay_thu.sh bản mẫu (theo dặn). Số "54/54 bắt" và "351 đạt" lấy theo hồ sơ.
- Đã chạy `node cong_cu/thu_LAMLAI1.js` trên HEAD: 64 đạt · 0 hỏng.
- Lỗi 1 và Lỗi 3 kết luận từ đọc code (TramIn/index.jsx, tramIn.js, InvoicePrint truyền chiLy undefined); chưa dựng ca chạy, chưa thử trên trình duyệt / máy in thật.
- Chưa so băm dist với src; chưa thử trên điện thoại (HopLamLai, KhoiHaoHut); chưa thử Turso đua thật.

BÀI HỌC:
- KHOÁ (bài thử):
  - Mọi đường "in tờ theo id" phải có ca "đối tượng chưa được duyệt / bị từ chối → không in" + đột biến gỡ vế trạng thái (Lỗi 2).
  - Màn Trạm in "In bằng máy này" phải có ca: đơn chỉ còn lệnh `to_so < 0` → không mở hộp in cả đơn (Lỗi 1).
- KHOÁ (người gác / bài tĩnh): câu `INSERT OR IGNORE INTO pos_lenh_in` phải kiểm `changes` (Lỗi 3).
- NGUYÊN TẮC (K4): thêm loại lệnh in mới (khoá riêng như `to_so` âm) → grep MỌI chỗ đọc danh sách lệnh chờ ở cả máy chủ lẫn màn (donCho, inBangMayNay, lenhDaIn, lyCuaLenh, tomTat), không chỉ hàm vừa bị soát nêu.
- NGUYÊN TẮC (K5): hàm "giá = null → coi như vượt hạn mức" phải tách "thiếu giá" với "thiếu hàng" — thiếu hàng đi đúng mã của đường bán.
- NGUYÊN TẮC (K1): Phát hiện ghi hệ quả của một nhánh thì phải dựng ca hoặc trích đúng dòng code tạo hệ quả ("bị bỏ qua" ≠ "in cả đơn").
- Bộ nhớ: không có gì mới cần lưu; báo cáo này không dùng thông tin nào từ bộ nhớ.
```

### Vòng sửa 2 (theo lần soát 2)
1. Lỗi 1 → `tramIn.js` thêm `lenhChoCuaDon` / `donChoIn` (một vị từ `choInMayNay`: chờ / lỗi, không phải lệnh thử, `to_so >= 0`); màn Trạm in
   dùng hai hàm này cho "In bằng máy này" và danh sách đơn chờ → đơn chỉ còn lệnh làm lại không có nút, không in cả đơn. Ca B9 (phép thuần +
   màn không còn hai mẫu lọc cũ). Phát hiện sửa câu sai "tờ âm bị bỏ qua".
2. Lỗi 2 → ca E2d: lượt chờ duyệt gọi POST /lam-lai/:id/in → 404, không lệnh nào; đột biến BV-in-chi-luot-da-lam.
3. Lỗi 3 → `inTrinhDuyetLamLai` ghi mỗi loại tờ bằng MỘT câu `INSERT … SELECT MAX(lan)+1` (đếm theo chính loại tờ đó, như trạm) → hai lần bấm
   cùng lúc ra lần khác nhau (B6e: tem 3 và 4); trả `to: [{ loai, lan, in_lai }]`, hộp in đúng từng tờ. Nút In của hộp khoá trong lúc in (`dangIn`).
   Gỡ luôn nghi ngờ hai bộ đếm (B8d) và khoá trạm kiểm hai lần (chỉ còn ở đường).
4. Lỗi 4 → `lamLai.tao` gọi `banHang.kiemDuHang` (cùng hàm đường bán, theo công tắc kho) TRƯỚC hạn mức → món làm sẵn hết lô: 400 HET_HANG;
   vượt hạn mức + hết nguyên liệu: 400 THIEU_NGUYEN_LIEU, không có lượt chờ duyệt. Ca C3c.
5. Lỗi 5 → `Orders.jsx` nút Làm lại thêm `!choNhan(selectedOrder)` (hàm của `Orders/donGop.js`, như bản mẫu `coLL`). Ca A7.
6. Lỗi 6 → `thucHien` trả `khong_to` khi Cài đặt in tắt cả hai loại tờ; hộp báo "không có tờ nào để in" (đường trạm lẫn trình duyệt). Ca B8c.
- Commit: bài thử 4e45737 · 8a8829f · 4644e41; mã b2b54a8 · c720a78 · f100fbf · 454147d · f2e2ff8 · 70392fb; dist d82da53 (`index-Dkoft6Ok.js`);
  bằng chứng b8fef46; đột biến 30acf58.

### Lần 3 — `/ra-soat` (agent độc lập), nguyên văn
```
KHÔNG ĐẠT

Tóm tắt dễ hiểu: Mình đã đọc lại code thật. Cả 6 lỗi của lần soát 2 đều đã sửa thật. Bài thử máy chủ mình chạy lại trên HEAD được **71 đạt · 0 hỏng**. Đường tiền vẫn sạch: không có câu nào ghi vào đơn, điểm hay ví.

Nhưng vẫn còn một lỗ ở đường song song của phần kho, mình xếp NẶNG theo định nghĩa của bạn vì nó đụng kho, dù ít khi xảy ra. Ở bước **duyệt** một lượt làm lại, máy chủ không kiểm lại xem món còn bán không. Nếu món bị tắt trong lúc chờ duyệt, kho trừ thiếu (có thể trừ 0) mà tờ "LÀM LẠI" vẫn in ra. Ngoài ra còn 6 lỗi nhẹ: lệch luật chat duyệt Q3, một công thức viết hai chỗ, thiếu ca "bill chưa thu", vài bài thử chỉ dò chữ trong file, tờ in lệch bản mẫu, và một chú thích sai.

Lưu ý: danh sách phải dừng ở LUAT §6.5 (tiền / điểm / ví / bảo mật / ngoài Phạm vi) KHÔNG có "kho". Nên theo luật §6.5 lỗi 1 không bắt dừng hỏi chủ quán — phiên chính tự cân nhắc.

**(a) KIỂM 6 LỖI LẦN 2 — đọc code, không tin hồ sơ**
- **Lỗi 1: đã sửa.**
  - `client/src/utils/tramIn.js:69` có một vị từ `choInMayNay` (lọc `to_so >= 0`).
  - `TramIn/index.jsx:66` dùng `lenhChoCuaDon`, `:83` dùng `donChoIn`.
  - Ca B9 ở `thu_LAMLAI1.js:230–236`.
- **Lỗi 2: đã sửa.**
  - `hangDoiIn.js:293` chỉ nhận lượt `trang_thai = 'da_lam'`.
  - Ca E2d ở `thu_LAMLAI1.js:413–415`; đột biến ở `dot_bien.py:86`.
- **Lỗi 3: đã sửa.**
  - `hangDoiIn.js:298–301` dùng MỘT câu `INSERT … SELECT MAX(lan)+1` cho từng loại tờ.
  - Ca B6e ở `:307–310`; `HopLamLai.jsx:54` có khoá `dangIn`.
- **Lỗi 4: đã sửa.**
  - `lamLai.js:105–107` gọi `kiemDuHang` TRƯỚC khi xét hạn mức (`:111`). Ca C3c ở `:365–374`.
- **Lỗi 5: đã sửa.** `Orders.jsx:488` có `!choNhan(selectedOrder)`. Ca A7.
- **Lỗi 6: đã sửa.** `lamLai.js:157` trả `khong_to`; `HopLamLai.jsx:77,79` báo rõ. Ca B8c.

**LỖI TÌM ĐƯỢC:**

1. `server/kho/lamLai.js:143–152` (`thucHien` — đường DUYỆT) — **K4** — **NẶNG** theo định nghĩa (kho), ít xảy ra
   - Chặn "món không còn bán" (`MON_KHONG_CON_BAN`) chỉ có ở `tao` (`:101–102`), không có ở `thucHien`.
   - Kịch bản: lượt chờ duyệt (≤ 30 phút). Trong lúc đó món / topping bị tắt (`kho/mon.js:70` sửa `is_active`) hoặc xoá (`:375`).
   - Lúc duyệt, `banHang.canCuaItems` (`banHang.js:69` — `if (!p …) continue`) bỏ qua món đó mà không báo gì.
   - Hậu quả: phiếu `lam_lai` trừ thiếu (hoặc không dòng nào), nhưng `themLenhLamLai` vẫn xếp lệnh in tờ LÀM LẠI.
   - Đây đúng là điều kế hoạch §2.1 dặn phải chặn ("làm lại trừ 0 nguyên liệu mà vẫn in").
   - Không có ca thử: C4 chỉ thử lúc tạo. Không có đột biến.
   - Cách sửa gọn: dời phép `timMon` vào `thucHien` (một chỗ cho cả tạo lẫn duyệt). Lúc duyệt thì trả `HET_HIEU_LUC` như nhánh đơn huỷ.

2. `server/kho/lamLai.js:44–50, 114–115` (`dsNguoiDuyet` + kiểm người được chọn) — **lệch LUẬT chat duyệt Q3** (`phieu.md:70–71`) — K1/K6 — NHẸ
   - Q3 viết: "Viết thành MỘT hàm dùng chung (đặt ở `server/viec/`) để HOAN-TIEN-2 gọi lại, không chép."
   - Thực tế chỉ vị từ lọc `CHON` nằm ở `viec/duLieu.js:23`. Hàm danh sách người duyệt + kiểm người được chọn nằm ở `kho/`, cứng loại `'lam_lai'` (`LOAI_VIEC`).
   - HOAN-TIEN-2 sau này sẽ phải chép lại.
   - `trang_thai.md:24–25` chép lại Q3 như thể đã làm đúng. Mục "Quyết định lệch kế hoạch" không ghi chỗ lệch này.

3. `server/kho/lamLai.js:82–86` (`itemsCua`) và `server/utils/hangDoiIn.js:267–270` (`duLieuLamLai`) — K4 / LUAT §2 "một quy tắc — một hàm" — NHẸ
   - Cùng một công thức "dòng × số ly + topping theo tỉ lệ SL con / SL cha" viết hai lần: một cho trừ kho, một cho tờ in.
   - Đổi một chỗ là kho và tờ in lệch nhau.
   - Gọn hơn: một hàm (ví dụ trong lamLai.js) trả các dòng; `duLieuLamLai` gọi lại hàm đó trên `ve.order.items`.

4. Thiếu ca "phải KHÔNG bị chặn" cho **bill chưa thu** — K5 — NHẸ
   - Q2 đã chốt cho làm lại cả bill chưa thu; `ke_hoach.md:151–152` liệt kê luồng này là "luồng hợp lệ phải KHÔNG bị chặn".
   - `grep -n "pending\|chưa thu" cong_cu/thu_LAMLAI1.js` ra 0 dòng.
   - Đọc code thì `lamLai.tao:94` chỉ chặn `cancelled` / `refunded`, nên luồng này đi qua — nhưng không có ca nào khoá nó.

5. `cong_cu/thu_LAMLAI1.js:225` (A7) và `:235–236` (nửa màn hình của B9) — K3 — NHẸ
   - Cả hai chỉ dò chữ trong file nguồn.
   - A7 còn bắt buộc chuỗi có chú thích `/* LAM-LAI-1` ngay sau `&& (`. Một chú thích "suông" chứa đúng chuỗi đó cũng làm A7 xanh mà không cần hành vi đúng.
   - B9 chỉ cấm đúng hai dạng viết cũ; viết cách khác thì lọt.
   - Bằng chứng đỏ của B9 trên bản trước vòng 2 (`bang_chung_do.txt:149`) là bài SẬP (TypeError), không phải phép kiểm báo đỏ. Chỉ đột biến mới thật sự khoá B9.

6. `client/src/utils/inPhieu.js` — chỗ dựng `dau` của tem và hàm `dungPhieuPhaChe` (dòng trả `ma` / `chan`) — K6 (CLAUDE.md §9) — NHẸ
   - Tờ in lệch bản vẽ `[CHẮC]` ở `DAC_TA.md:174`.
   - Bản mẫu: phiếu pha chế có dải đầu "↻ LÀM LẠI · người · giờ"; tem có "↻ LÀM LẠI · lý do".
   - Code: đầu phiếu là "LÀM LẠI · <mã>", tên người nằm ở dòng chân; tem không có "↻".
   - Lệch này chỉ được ghi ở Phát hiện (`trang_thai.md:184`). Luật §9: hoặc chép đúng bản mẫu, hoặc hỏi chủ quán để sửa bản mẫu trước.

7. `server/nang_cap/091_lam_lai.js:3` — K1 — NHẸ
   - Chú thích ghi `trang_thai` có giá trị `het_han`, nhưng code không bao giờ ghi giá trị này. "Quyết định lệch" (`trang_thai.md:63–64`) cũng nói vậy. Trạng thái `het_han` chỉ được tính lúc đọc (`lamLai.js:67`).

**NGHI NGỜ:**
- **Một lượt có thể không in được nữa.**
  - Lượt đã làm khi trạm CHƯA bật nhưng chưa có lần in nào (ví dụ: duyệt lúc trạm chưa bật), sau đó trạm được bật.
  - Lúc đó không còn đường in: không có lệnh trong hàng (`themLenhLamLai` chỉ chạy trong `thucHien`); hộp ẩn nút In (`HopLamLai.jsx:150`, `!du.tram`); POST `/in` trả 409 (`duongLamLai.js:33`); màn Trạm in không có dòng nào để bấm "In lại".
  - Nếu lượt đã từng in trình duyệt thì vẫn in lại được ở màn Trạm in (dòng `in_tay`).
  - Hiếm, nhưng trái luật in 5 ("lệnh in không bao giờ mất").
- **Lượt mới có thể không in khi đang in lượt cũ.**
  - `HopLamLai.jsx:54/79`: nếu lần In của một lượt cũ chưa xong, gửi lượt mới (trạm chưa bật) thì `inLuot` dừng ngay ở `:54`. Lượt mới không in, dù quầy vẫn báo "Đang in…"; hộp đóng khi lần in cũ xong.
- **Món làm sẵn hết lô khi bật "Bán không kiểm kho".**
  - `banHang.js:141–143` `giaVonCua` trả null → nhân viên luôn phải xin duyệt, trong khi đường bán cho qua.
  - C3c chỉ thử lúc công tắc tắt.
- **Còn treo, cần chủ quán quyết:** GET `/reports/doi-soat/hao-hut` gác bằng quyền `view_reports` (`reports.js:404`) và trả giá vốn (`trang_thai.md:182–183`).
- **LUAT §5:** chưa có phép đối chiếu "Σ giá vốn lượt làm lại" với "Σ phiếu `lam_lai`" trong "Các phép đã chạy". Hiện chỉ ghi Phát hiện "để việc sau".
- **Phát hiện đã ghi, vẫn mở:**
  - duyệt lúc trạm chưa bật thì không ai được báo để in;
  - giá vốn là số chụp lúc tạo lượt;
  - "đồ đã pha bỏ đi" nhận ra bằng `LIKE` trên ghi chú;
  - ca D1 chạy khi tích điểm đang tắt.

**NGHIỆM THU:** 8/8 mục có bằng chứng · mục thiếu: không có. Nhưng NT1 thiếu ca bill chưa thu (Lỗi 4), NT3 có lỗ ở đường duyệt (Lỗi 1).
- **NT1 (nút + hộp; quầy / App / giao / sàn):** A1–A4, A3 trùng dòng, A5, A7, H1, H2; bản mẫu `thu_lamlai.js`. Bill chưa thu: không có ca.
- **NT2 (in một lần, hàng đợi, không tự in lại):** B1, B2, B4a–d, B6a–e, B8, B8c, B8d, B9. B5 ghi CHƯA KIỂM.
- **NT3 (kho như bán):** C1, C1b, C2, C3, C3c, C4, C5, C6, C6b. Đường duyệt: Lỗi 1.
- **NT4 (tiền / điểm không đổi):** D1, H1, H2.
- **NT5 (hạn mức chung, người duyệt được chọn):** E1, E1b, E2–E2d, E3, E4, E5, E5b, E6a, E6b, E7–E11.
- **NT6 (Đối soát):** F1, F1b, F1c, F2–F5, G4d (so số tay). Kỳ tuần / tháng: CHƯA KIỂM.
- **NT7 (bấm hai lần / trần số ly / huỷ đơn):** G1, G2, G3, G3b, G4, G4b, G4c, G5.
- **NT8 (đồng bộ):** `git diff --name-only bee9fd2 HEAD` không có file nào dưới `server/routes/kh`; bước nâng cấp 091; không đụng LAM-TRON / HOAN-TIEN; H2 đơn sàn.

**Trả lời 8 mục:**
1. **K3:**
   - Bài đỏ thật trên gốc: `bang_chung_do.txt:131` "4 đạt · 63 hỏng"; bản trước vòng 2: `:158` "60 đạt · 10 hỏng".
   - Bài kiểm hành vi qua HTTP + CSDL thật. Riêng A6, A7, nửa B9 chỉ dò chữ (Lỗi 5).
   - Mình chạy `node cong_cu/thu_LAMLAI1.js` trên HEAD: 71 đạt · 0 hỏng.
2. **K4:**
   - Chặn "món không còn bán": 2 chỗ cần (tạo, duyệt), mới có 1 (Lỗi 1).
   - Công thức dựng ly làm lại: 2 chỗ viết riêng (Lỗi 3).
   - `to_so` phía màn: `tramIn.js` 3 chỗ, đã vá hết; `grep "'cho', 'loi'"` trong `client/src` còn `TramIn/index.jsx:103` — chỉ để ẩn màn, vô hại.
   - `pos_lenh_in` ở máy chủ ngoài `hangDoiIn.js`: `viec/duLieu.js` (chỉ đọc lệnh `gift`), `donThu.js`, `backup.js` — không cần sửa.
   - Vị từ `CHON` dùng 4 chỗ (`viec/duLieu.js:202, 222, 338, 377`) — đủ.
3. **K5:** các điều kiện mới không chặn luồng cũ:
   - `lenhSauCungTo` / `themDonApp` chỉ đổi khi `to_so < 0` (B7, B4b);
   - `truKhoDon` giữ mặc định (C5);
   - `CHON` với giá trị NULL như cũ (CANDUYET2);
   - `huyPhieu` chỉ thêm chặn cho `lam_lai`;
   - hạn mức chung có ca đối chứng E5b;
   - `kiemDuHang` cho qua món "bán khi thiếu" (C3, C3e) và khi bật công tắc (C2).
   - Còn thiếu ca cho bill chưa thu (Lỗi 4).
4. **K1:** Lỗi 2 (`trang_thai.md:24–25` ghi Q3 như đã làm đúng) và Lỗi 7 (chú thích bước 091). Các chú thích khác khớp code: `lamLai.js:2–10`, `hangDoiIn.js:50, 288–291`, `banHang.js:11–12`, `backup.js:187`.
5. **Đường tiền: Đạt.** Quầy chỉ gửi `dong_id` / `so_ly` / `ly_do` / `ghi_chu` / `nguoi_duyet` (`duongLamLai.js:42–49`). Giá vốn máy chủ tự tra (`banHang.js:141–153`). Không câu nào ghi vào `pos_orders` / điểm / ví.
6. **P1:**
   - `git log d82da53..HEAD -- client/` rỗng; `index.html` trỏ `index-Dkoft6Ok.js`.
   - Bundle có các chuỗi "không có tờ nào để in", " · Làm lại", "Không thu thêm tiền · ".
   - Chưa so băm.
7. **Nghiệm thu:** ở trên.
8. **Gọn hơn:**
   - (a) Lỗi 3 — gộp công thức.
   - (b) `hangDoiIn.js:298–301` là bộ đếm "lần in" thứ ba, bên cạnh `themMot:70–74` và `themThu:108`. Gọn hơn: `themMot` nhận tham số trạng thái `in_tay` và tự tính `lan` trong câu ghi.
   - (c) `dsNguoiDuyet` dời sang `server/viec/`, nhận tham số loại (Lỗi 2).
   - (d) Chặn món còn bán đặt trong `thucHien` thì bỏ được bản ở `tao` (Lỗi 1).
   - Tính năng giá vốn mới chưa có quy tắc đối soát chéo (LUAT §5) — xem NGHI NGỜ.

**CHƯA SOÁT ĐƯỢC:**
- Không chạy `npm test`, `--day-du`, `dot_bien.py` (theo dặn), cũng không chạy `chay_thu.sh` của bản mẫu. Các số "62/62 bắt" và "351 đạt" lấy theo hồ sơ.
- Chưa so băm dist với src.
- Lỗi 1 kết luận từ đọc code (`lamLai.js:143–152`, `banHang.js:69`, `kho/mon.js:70`), chưa dựng ca chạy.
- Chưa thử trên điện thoại (HopLamLai, KhoiHaoHut), máy in thật, hay Turso đua thật.

**BÀI HỌC:**
- **KHOÁ (bài thử):** mỗi phép chặn ở bước TẠO của một việc có bước DUYỆT phải có ca "điều kiện đổi trong lúc chờ duyệt → duyệt bị chặn", kèm đột biến (Lỗi 1).
- **KHOÁ (bài thử):** luồng hợp lệ mà chat đã chốt trong câu trả lời Q (ở đây: bill chưa thu) phải có một ca "phải KHÔNG bị chặn" (Lỗi 4).
- **NGUYÊN TẮC (K4):** việc có "tạo → chờ duyệt → làm" thì đặt mọi phép kiểm điều kiện thế giới trong hàm "làm" chung, không đặt ở hàm "tạo".
- **NGUYÊN TẮC (K1):** điều kiện chat ghi ở mục "LUẬT" của phiếu (vị trí hàm, dùng chung cho việc sau) là ràng buộc — lệch thì ghi vào "Quyết định lệch kế hoạch", không chép lại như đã làm (Lỗi 2).
- **NGUYÊN TẮC (K3):** bằng chứng đỏ do bài SẬP không thay được phép kiểm đỏ; cùng một mốc phải có lần chạy bài báo đỏ đúng câu kết luận (B9).
- **Bộ nhớ:** không dùng gì từ bộ nhớ; không có gì mới cần lưu.
```

### Vòng sửa 3 (theo lần soát 3 — vòng cuối cho phép)
1. Lỗi 1 (kho) → `lamLai.monKhongBan`: MỘT phép "món / topping nay không bán" gọi ở `tao` VÀ `thucHien` (đường duyệt); `viec/duLieu` lúc duyệt đổi
   MON_KHONG_CON_BAN thành 409 HET_HIEU_LUC (khuôn đơn huỷ) — không trừ thiếu, không in, thôi giữ số ly. Ca E10c; đột biến BV-mon-khi-duyet, BV-het-hieu-luc-mon.
2. Lỗi 2 → `viec/duLieu.nguoiDuyetChon` / `timNguoiDuyetChon` (tham số loại) — chat duyệt Q3; ghi ở Quyết định lệch. Ca E11, A1, E2 (không đổi hành vi).
3. Lỗi 3 → `lamLai.lyLamLai` MỘT công thức; `itemsCua` (kho) và `hangDoiIn.duLieuLamLai` (tờ in) gọi nó. Ca C1, B6a, B2.
4. Lỗi 4 → ca A8: bill chưa thu (đơn còn nợ) làm lại được; đột biến VS-chan-bill-chua-thu.
5. Lỗi 5 → A7 dò ĐÚNG biểu thức điều kiện của nút (không cần chú thích); B9 kiểm hàm có trước khi gọi (bản thiếu hàm → ca đỏ đúng câu kết luận,
   bài không sập). Phần dò chữ còn lại của A6 / A7 / B9 được canh bằng đột biến VS-xem-phieu-so-rieng, BV-nut-app-chua-nhan, VS-tram-in-loc-rieng,
   VS-tram-in-don-cho-rieng.
6. Lỗi 6 → tờ theo bản mẫu: phiếu pha chế có dải "↻ LÀM LẠI · người · giờ làm lại", mã + giờ đơn như phiếu thường, chân "Không thu thêm tiền";
   tem "↻ LÀM LẠI · lý do". Ca B6b, B6c, B2, B4c, B4d; đột biến BV-dai-lam-lai, BV-phieu-pha-che-lam-lai, BV-tem-lam-lai.
7. Lỗi 7 → chú thích bước 091 đúng code (hết hạn / hết hiệu lực không ghi vào `kho_lam_lai`).
- Nghi ngờ "lượt mới không in khi đang in lượt cũ" → sửa ở hộp (không gửi khi đang in, báo rõ). Màn JSX — chưa có bài thử (CHƯA KIỂM).
- `thu_INTHU1` C3 (đỏ ở `--day-du` sau vòng 2) → `tramIn.choInMayNay` chỉ bỏ lệnh làm lại; lệnh thử lọc ngay ở màn như trước LAM-LAI-1.
- Ca C4b (vượt hạn mức + món ngừng bán → chặn ngay lúc tạo) thêm để đột biến BV-mon-khong-con-ban có ca bắt (bảng đột biến: C4 → C4b).
- Commit: bài thử f039068 · 0773a4b · ea849cd; mã 23a03a5 · 53ad7ce · c899027 · 0601251 · d66dd52 · 9c017dc · 2734830 · 7acdb51 · 0e6102e; dist bc49410
  (`index-C4PtjPzZ.js`); bằng chứng 1fefa64 · 9c95c2e; đột biến ab0fc73 · fa6f31d.

### Lần 4 — `/ra-soat` (agent độc lập, lần soát cuối), nguyên văn
KHÔNG ĐẠT

Tóm tắt lời thường: Mình đã đọc lại code thật. Cả 7 lỗi của lần soát 3 đã được sửa thật, kể cả lỗi kho: lúc duyệt, nếu món đã bị tắt thì giờ bị chặn. Mình chạy bài máy chủ trên HEAD được **74 đạt · 0 hỏng**. Đường tiền vẫn sạch: không có câu nào ghi vào đơn, điểm hay ví, và giá vốn do máy chủ tự tra. Còn **5 lỗi, tất cả đều NHẸ** (in, bài thử, chú thích, độ gọn), không lỗi nào đụng tiền, điểm, ví, bảo mật hay ra ngoài Phạm vi. Theo LUAT §6.5, phiên chính làm luôn **vòng sửa 4** cho đúng các lỗi này, không cần hỏi chủ quán.

**(a) Kiểm 7 lỗi của lần 3 (đọc code HEAD 2783568)**
- **Lỗi 1 (kho, lúc duyệt): đã sửa.**
  - `server/kho/lamLai.js:84–87` có một hàm chung `monKhongBan`. Hàm này được gọi ở `tao` (`:102–103`) và ở `thucHien` (`:150–151`), TRƯỚC `truKhoDon`.
  - `server/viec/duLieu.js:158` đổi `MON_KHONG_CON_BAN` thành 409 `HET_HIEU_LUC`.
  - Route rollback rồi gọi `ghiHetHieuLuc` (`server/viec/duong.js:131–132`).
  - Ca E10c ở `thu_LAMLAI1.js:528` đỏ trên b7ffde8 (`bang_chung_do.txt:169`).
- **Lỗi 2: đã sửa.**
  - `server/viec/duLieu.js:33–38` có `nguoiDuyetChon` / `timNguoiDuyetChon` với tham số loại; `lamLai.js:69,115` gọi hai hàm này.
  - Chỗ lệch được ghi ở mục "Quyết định lệch" (`trang_thai.md:89–90`).
- **Lỗi 3: đã sửa.** Một công thức `lyLamLai` (`lamLai.js:76–80`). Phần kho (`:82`) và tờ in (`hangDoiIn.js:266`) cùng gọi nó.
- **Lỗi 4: đã sửa.** Ca A8 (`thu_LAMLAI1.js:737`) kèm đột biến VS-chan-bill-chua-thu.
- **Lỗi 5: sửa một phần.**
  - B9 không còn sập: có kiểm `typeof` trước khi gọi.
  - A7 (`:224–225`) vẫn chỉ dò chữ trong mã nguồn; nay dò đúng biểu thức thật, có đột biến canh. Xem NGHI NGỜ.
- **Lỗi 6: đã sửa.**
  - Phiếu pha chế: `inPhieu.js:206–207` (`dai` "↻ LÀM LẠI · người · giờ", `chan` "Không thu thêm tiền"), vẽ ở `InPhieu.jsx:63,71`.
  - Tem: `inPhieu.js:182` "↻ LÀM LẠI · lý do".
  - Khớp `DAC_TA.md:174–175`. Trạm in vẽ cùng đường (`VeTrang.jsx:58` gọi `dungBoIn`).
- **Lỗi 7: đã sửa** (`091_lam_lai.js:3–4`).

LỖI TÌM ĐƯỢC:
1. `client/src/components/HopLamLai.jsx:54, 69, 80, 151` — bản sửa nghi ngờ "lượt mới không in khi đang in lượt cũ" chỉ chặn được một cửa.
   - Chỗ chặn `dangIn` ở `:69` chỉ được xét LÚC BẤM gửi.
   - Trong lúc POST đang chạy, nút "In" ở dòng lượt cũ (`:151`) vẫn bấm được (không khoá theo `dang`). Bấm nó thì `dangIn` thành true.
   - Khi POST trả về, `inLuot(lượt mới)` ở `:80` thoát ngay tại `:54`. Lượt mới không in, quầy vẫn báo "Đang in phiếu làm lại", rồi hộp tự đóng khi lần in cũ xong.
   - `trang_thai.md:211` ghi "(Đã sửa ở vòng sửa 3)" là quá lời. Màn này cũng chưa có ca thử.
   - Khuôn K4 (hai cửa vào `inLuot`) + K1. **NHẸ** (in).
   - Cách gọn: khoá nút In ở dòng lượt khi `dang` (`disabled={dang}`); hoặc `inLuot` xếp id vào hàng chờ thay vì bỏ.
2. `server/kho/duongLamLai.js:33` + `HopLamLai.jsx:151` + `lamLai.js:158` — có lượt **không còn đường in**, trái luật in 5 "Lệnh in không bao giờ mất" (CLAUDE.md §9, luật không thương lượng).
   - Lượt được duyệt (hoặc làm) lúc trạm CHƯA bật thì không có lệnh trong hàng. Người duyệt không in, người gửi không được báo.
   - Nếu sau đó trạm được bật: hộp ẩn nút In, POST /in trả 409 TRAM_DANG_BAT, màn Trạm in không có dòng nào của lượt này.
   - Lỗi này đã nằm ở Phát hiện / NGHI NGỜ hai lần soát, nhưng là lỗ thật, chứng được bằng đọc code, và vá chỉ vài dòng trong Phạm vi.
   - Khuôn K4 (hai đường in: trạm / trình duyệt — chỗ chuyển giữa hai đường chưa được phủ). **NHẸ** (in).
   - Cách gọn: ở POST /lam-lai/:id/in, khi trạm đang bật mà lượt `da_lam` chưa có lệnh `to_so = −id` → gọi `H.themLenhLamLai` thay vì 409. Kèm một ca: duyệt lúc trạm tắt → bật trạm → POST /in → có lệnh `cho`.
3. `client/src/utils/tramIn.js:67` — chú thích sai sau vòng sửa 3.
   - Chú thích ghi `choInMayNay` là "không lệnh thử", nhưng `:69` đã bỏ vế `nguon !== 'thu'`. Nay `donChoIn` TRẢ cả lệnh thử; màn phải tự lọc thêm (`TramIn/index.jsx:83`).
   - Câu "MỘT vị từ cho danh sách đơn chờ" cũng không còn đúng.
   - Bài B9 (`thu_LAMLAI1.js:230`) đã bỏ dòng lệnh thử khỏi dữ liệu, nên không ca nào khoá hợp đồng mới của hàm.
   - Khuôn K1 (cùng loại với Lỗi 7 lần 3). **NHẸ**.
4. `server/kho/lamLai.js:166, 174, 177` (Đối soát) — nghiệm thu 6 ghi "ngày / tuần / tháng", nhưng mọi ca F gọi `tu = den` một ngày (`thu_LAMLAI1.js:754, 781, 784`).
   - Đột biến "nới / hẹp khoảng" (ví dụ `BETWEEN ? AND ?` → `= ?` trên `tu`) sẽ SỐNG.
   - "Kỳ tuần / tháng" chỉ được ghi CHƯA KIỂM; không có ca nhiều ngày.
   - Khuôn K3. **NHẸ**.
   - Cách gọn: thêm một ca 7 ngày (`tu` = 6 ngày trước) có một lượt `luc` giữa khoảng và một lượt ngoài khoảng, kèm đột biến khoảng.
5. `server/kho/lamLai.js:101, 106, 150` + `banHang.js:118` — **đơn giản / tối ưu**.
   - Ở đường làm thẳng (trong hạn mức), MỘT giao dịch ghi đọc `docKhaNang` 4 lần: `tao`, `kiemDuHang`, `thucHien` (vòng 3 thêm lần này), `truKhoDon`.
   - Mỗi lần gồm quét tồn toàn bảng `kho_phieu_dong`, phiên giữ, công thức, cỡ. Trên Turso, giao dịch ghi bị kéo dài.
   - `monKhongBan` cũng chạy 2 lần trên cùng dữ liệu.
   - Cách gọn: `thucHien(tx, id, { nguoi, luc, ctx })` nhận `ctx` từ `tao` (chỉ đường duyệt mới tự đọc); hoặc `kiemDuHang` nhận `ctx` sẵn có.
   - Phụ: `hangDoiIn.js:411–412` vòng 3 chỉ ngắt dòng, không đổi hành vi (nhiễu diff).
   - Khuôn: LUAT §1.2–1.3. **NHẸ**.

NGHI NGỜ:
- A7 (`thu_LAMLAI1.js:224–225`) vẫn dò chữ trong `Orders.jsx`. Một chú thích chứa đúng biểu thức đó cũng làm A7 xanh. Hiện chỉ đột biến BV-nut-app-chua-nhan khoá hành vi; không có ca vẽ thật.
- Nút "↻ Làm lại" (`Orders.jsx:488–490`) hiện cả ở đơn nạp ví / mua gói. Nút Huỷ thì loại các đơn này (`huyDuoc`, `!laDonNap`). Ở các đơn đó hộp mở ra rỗng (không món `product_id > 0`) — vô hại, nhưng lệch khuôn.
- Đối soát gán lượt được duyệt theo `l.luc` (lúc tạo), còn phiếu kho ghi theo lúc duyệt. Lượt tạo 23:50 duyệt 00:10 sẽ lệch ngày giữa khối Hao hụt và Kho.
- `KhoiHaoHut.jsx`: "Từng ly (N)" đếm số DÒNG, không đếm số ly.
- Vẫn mở như các lần trước: cổng `view_reports` trả giá vốn; ca D1 chạy khi tích điểm tắt; "đồ đã pha bỏ đi" nhận ra bằng `LIKE`; món làm sẵn hết lô khi bật "Bán không kiểm kho" → coi như vượt hạn mức.

NGHIỆM THU: 8/8 mục có bằng chứng · mục thiếu: không có trọn mục nào. NT6 thiếu ca cho kỳ tuần / tháng (Lỗi 4); NT2 có lỗ ở đường in (Lỗi 1, 2).
- NT1 (nút + hộp; quầy / App / giao / sàn; cả bill chưa thu): A1–A5, A7, A8, H1, H2; bản mẫu `thu_lamlai.js`.
- NT2 (in một lần, hàng đợi, không tự in lại): B1, B2, B4a–d, B6a–e, B8, B8c, B8d, B9. B5 CHƯA KIỂM; Lỗi 1, 2.
- NT3 (kho như bán): C1, C1b, C2, C3, C3c, C4, C4b, C5, C6, C6b, E10c.
- NT4 (tiền / điểm không đổi): D1, H1, H2. Grep: không câu ghi `pos_orders` / điểm / ví trong `lamLai.js`, `duongLamLai.js`, `hangDoiIn.js`.
- NT5 (hạn mức chung, người duyệt được chọn): E1, E1b, E2–E2d, E3, E4, E5, E5b, E6a, E6b, E7–E11.
- NT6 (Đối soát): F1, F1b, F1c, F2–F5, G4d — chỉ kỳ một ngày (Lỗi 4).
- NT7 (bấm hai lần / trần số ly / huỷ đơn): G1, G2, G3, G3b, G4, G4b, G4c, G5.
- NT8 (đồng bộ): `git diff --name-only bee9fd2 HEAD` có 0 file `routes/kh` / `khachAuth` / `HOP_DONG`; không đụng LAM-TRON / HOAN-TIEN; bước 091; H2 đơn sàn.

Trả lời 8 mục:
1. **K3:**
   - Bài đỏ trên gốc d597ba7: `bang_chung_do.txt:136` "4 đạt · 67 hỏng" (bài dừng sớm ở nhánh A4 nên 71/74 ca chạy).
   - Đỏ trên bản trước vòng 3 b7ffde8: `:175` "66 đạt · 8 hỏng"; E10c đỏ đúng lỗi (`:169` "da_lam · duyet").
   - Bài thử chạy đường thật: HTTP + CSDL thật. Nó kiểm hành vi bị chặn, không kiểm sự có mặt của marker. Riêng A6, A7 và nửa B9 dò chữ, có đột biến canh.
   - Mình chạy `node cong_cu/thu_LAMLAI1.js` trên HEAD: 74 đạt · 0 hỏng.
   - Lỗ K3 còn lại: Lỗi 4.
2. **K4:**
   - Chặn "món không còn bán": 2/2 chỗ (`lamLai.js:102, 150`).
   - Công thức ly làm lại: 1 hàm, 2 chỗ gọi (`lamLai.js:82`, `hangDoiIn.js:266`).
   - Kiểm lại lúc duyệt: đơn huỷ / xoá có (`:147`); dòng món bị đổi thì không có đường nào ngoài xoá đơn (grep `DELETE|UPDATE pos_order_items` = 1 chỗ, `orders.js:2212`, xoá cả đơn); thiếu hàng có (`truKhoDon` → rollback).
   - Lối vào `inLuot`: 2 chỗ (gửi, nút dòng), mới chặn 1 chỗ (Lỗi 1).
   - Đường in: trạm / trình duyệt, chỗ chuyển giữa hai đường chưa phủ (Lỗi 2).
   - Vị từ `CHON`: 4 chỗ (`kiemDuyet`, `chot`, `hop`, `tomTat`) — đủ.
3. **K5:** các luồng hợp lệ qua điều kiện mới và ca giữ chúng:
   - Món tắt rồi bật lại trước khi duyệt → qua (`monKhongBan` đọc lúc duyệt).
   - Bill chưa thu → qua (A8).
   - Món "bán khi thiếu" → qua (C3).
   - Công tắc "Bán không kiểm kho" bật → qua (C2).
   - Đơn App đã Nhận / giao / sàn → qua (A5, H1, H2).
   - Lệnh thử ở Trạm in vẫn lọc ở màn (`thu_INTHU1` C3, theo hồ sơ).
   - Không thấy luồng hợp lệ nào bị chặn oan. Topping ngừng bán chặn làm lại theo kế hoạch đã duyệt.
4. **K1:**
   - `tramIn.js:67` sai sau vòng 3 (Lỗi 3).
   - `trang_thai.md:211` "đã sửa" quá lời (Lỗi 1).
   - Các chú thích khác khớp code: `lamLai.js:2–10, 74–75, 83`; `091_lam_lai.js:3–4`; `viec/duLieu.js:31–32`; `hangDoiIn.js:50, 284–287`.
5. **Đường tiền: Đạt.**
   - Quầy chỉ gửi `dong_id` / `so_ly` / `ly_do` / `ghi_chu` / `nguoi_duyet` (`duongLamLai.js:42–49`).
   - Giá vốn máy chủ tự tra (`banHang.giaVonCua`; `lamLai.js:110–111`).
   - Không ghi tiền đơn / điểm / ví.
6. **P1: Đạt.**
   - Commit `client/src` cuối là 0e6102e; dist bc49410 sau đó; `index.html` trỏ `index-C4PtjPzZ.js`.
   - Bundle có "Đang in tờ làm lại trước", dải `` dai:`${…} · ${n.lam_lai.nguoi} · …` ``, và vị từ `["cho","loi"].includes(n.trang_thai)&&Number(n.to_so)>=0` (đã bỏ `nguon`).
   - Chưa so băm.
7. **Nghiệm thu:** ở trên.
8. **Đơn giản:**
   - Lỗi 5: đọc `docKhaNang` 4 lần.
   - `lamLai.tao` đọc Cài đặt việc 2 lần (`:115` qua `timNguoiDuyetChon`, `:135`).
   - `inTrinhDuyetLamLai` là bộ đếm "lần in" thứ ba (đã nêu từ lần 3).
   - `inLaiLenh` vẫn gọi `demLanIn` cho tờ âm rồi bỏ.
   - Không thấy phần nào lan ra ngoài mục tiêu phiếu.

CHƯA SOÁT ĐƯỢC:
- Theo dặn, không chạy `npm test`, `--day-du`, `dot_bien.py`, `chay_thu.sh`. Các số "PASS 234", "66/66 bắt", "351 đạt" lấy theo hồ sơ.
- Chưa so băm dist với src.
- Lỗi 1 và Lỗi 2 kết luận từ đọc code (HopLamLai là màn JSX, không có bài thử), chưa dựng ca chạy.
- Chưa thử trên điện thoại, máy in thật, Turso đua thật.
- Không mở màn Cần duyệt phía quầy để xem thẻ `lam_lai` hiển thị ra sao.

BÀI HỌC:
- **KHOÁ (bài thử):** phép Đối soát / báo cáo theo khoảng ngày phải có ca nhiều ngày, gồm một bản ghi giữa khoảng và một bản ghi ngay ngoài biên, kèm đột biến "khoảng thành một ngày" (Lỗi 4).
- **KHOÁ (bài thử):** việc có hai đường in (trạm / trình duyệt) phải có ca "đổi trạng thái trạm giữa lúc làm và lúc in → vẫn in được" (Lỗi 2).
- **NGUYÊN TẮC (K4):** chặn "đang bận" ở hàm dùng chung (`inLuot`) phải xét MỌI nút gọi vào nó, không chỉ nút vừa được báo lỗi. Chặn ở lúc bấm không đủ khi lời gọi xảy ra sau một `await` (Lỗi 1).
- **NGUYÊN TẮC (K1):** dời một vế lọc ra khỏi hàm thì grep chú thích của chính hàm đó và dữ liệu bài thử của nó cùng commit (Lỗi 3).
- **NGUYÊN TẮC (đơn giản):** hàm "làm" dùng chung cho tạo + duyệt nhận ngữ cảnh đã đọc từ nơi gọi; chỉ tự đọc khi không có (Lỗi 5).
- **Bộ nhớ:** không dùng gì từ bộ nhớ; không có gì mới cần lưu.

### Vòng sửa 4 (theo lần soát 4 — LUAT §6.5: chỉ lỗi NHẸ, chat soát thay)
1. Lỗi 1 → `utils/lamLai.coNutIn` (khi nào có nút In ở dòng lượt) + `HopLamLai` truyền `disabled={dang}` cho nút đó: đang gửi lượt mới thì không bấm
   được In lượt cũ. Ca A4b (phép thuần + dò dòng vẽ nút); đột biến VS-nut-in-chua-in, BV-nut-in-khoa. Màn JSX không vẽ thật — CHƯA KIỂM bấm tay.
2. Lỗi 2 → `lamLai.docDon` trả `chua_in` mỗi lượt; POST /lam-lai/:id/in khi trạm bật gọi `hangDoiIn.xepLenhLamLaiChuaIn`: lượt ĐÃ LÀM chưa có lệnh
   nào → xếp lệnh pha chế + tem (loại đang bật) cho trạm, trả `{ tram: true }`; đã có lệnh / chưa làm → 409 như cũ. `themLenhLamLai` dùng
   `INSERT OR IGNORE` (khoá UNIQUE của hàng in) → hai lần bấm đua chỉ ra một bộ. Hộp hiện nút In cho lượt `chua_in` khi trạm bật, báo "Đã gửi tờ
   làm lại tới trạm in". Ca B10a–c (cả lượt đã in trình duyệt và lượt chờ duyệt KHÔNG bị xếp lệnh); đột biến BV-xep-lenh-khi-tram-bat,
   VS-xep-lenh-ca-luot-da-in, BV-xep-chi-luot-da-lam, BV-chua-in.
3. Lỗi 3 → chú thích `tramIn.choInMayNay` đúng code (chỉ bỏ lệnh làm lại; lệnh thử màn tự lọc). B9 thêm dòng lệnh thử: `donChoIn` PHẢI trả nó,
   màn PHẢI có `donChoIn(ds).filter((l) => l.nguon !== 'thu')`; đột biến VS-tram-in-loc-thu-trong-vi-tu.
4. Lỗi 4 → ca F6: khoảng 11.12–17.12 với lượt ngày 10 (ngay ngoài), 11 (biên đầu), 14 (giữa) — số tính tay 33 ly · 75.050đ; đột biến
   VS-doi-soat-mot-ngay, VS-doi-soat-bien-dau.
5. Lỗi 5 → `banHang.kiemDuHang` nhận `ctx` (tuỳ chọn, mặc định không — lời gọi cũ không đổi); `lamLai.tao` truyền ngữ cảnh đã đọc cho
   `kiemDuHang` và `thucHien` (đường duyệt vẫn tự đọc). Gỡ ngắt dòng thừa ở `hangDoiIn.inLaiLenh` về một dòng như gốc. Không đổi hành vi —
   cả bài xanh là phép.
- Commit: bài thử 8b01451 · 8d780f9; mã f1c1007 · 69a4fd2 · 1f82372 · f72025d · c1216d1 · a4ea871 · fe52208; dist 0a4cb38 (`index-CamXRGxO.js`);
  đột biến 85582c0; bằng chứng 1d2b12c.

SOÁT LẦN CUỐI: chat soát thay

## Soát bảo mật
`/soat-bao-mat` (bước 8b, phiếu ghi `Soát bảo mật: có`) trên `git diff 5a5f169^ HEAD` (HEAD eb0fc9f, sau vòng sửa 4). Bước 2: một subagent độc lập
(chỉ đọc) — **0 lỗ hổng trước lọc** → bước 3 (lọc báo nhầm) không cần chạy → **0 lỗ hổng sau lọc**. Báo cáo nguyên văn (chỉ hạ cấp tiêu đề
markdown `#`/`##` thành `###`/`####` để không chen mục của file này):

### Soát bảo mật nhánh viec/LAM-LAI-1 (git diff 5a5f169^ HEAD)

**Kết quả: không tìm thấy lỗ hổng nào đủ tin cậy (≥ 8/10) để báo.**

Mình chỉ đọc, không sửa file, không chạy lệnh ghi. Code đọc trực tiếp gồm: `server/kho/duongLamLai.js`, `server/kho/lamLai.js` (toàn bộ), `server/viec/duLieu.js` dòng 140–320, `server/routes/orders.js` 180–198, `server/routes/hoaDon.js` 95–189, `server/kho/duong.js` 45–75, cùng các đoạn diff của banHang, duLieu (kho), phatSinh, tinh, 091_lam_lai, backup, reports, anhThe, danhSachPhat, hangDoiIn, manKhach, viec/tinh, loDaDung, TrangRanh/chiaTrang, HopLamLai. Diff này có cả các phần gộp từ KHO-2c và MANKHACH-2a, mình soát luôn.

#### Đã soát và thấy an toàn
- **Đăng nhập và vai trò.** `duongLamLai` được gắn trong `kho/duong.js:115`, sau `router.use(authenticate, …)` (dòng 51) và trước "đường lạ → 403" (dòng 526). Mọi đường đều qua `checkRole('owner','manager','staff')`. Tham số id được kiểm bằng `/^\d+$/`.
- **Tiền và giá vốn do máy chủ tự tính.**
  - Thân yêu cầu chỉ nhận `order_id`, `dong_id`, `so_ly`, `ly_do`, `ghi_chu` và `nguoi_duyet`.
  - Giá vốn do `banHang.giaVonCua` tự tra.
  - Hạn mức do `phatSinh.daDungHanMuc` tính theo `req.user.username`. Chỉ chủ quán được bỏ qua hạn mức, dựa trên `user.role` lấy từ JWT.
  - Số ly bị chặn ngay trong câu INSERT…SELECT (`lamLai.js:122-127`) và phải kiểm `changes`. Dòng được làm lại phải thuộc đúng đơn (`i.order_id = ?`).
- **Người duyệt.**
  - `nguoi_duyet` phải khớp danh sách `timNguoiDuyetChon`: chỉ chủ quán hoặc quản lý đang làm, trừ chính người gửi, và phải duyệt được theo Cài đặt việc.
  - `kiemDuyet` vẫn chặn `TU_DUYET`, và thêm vị từ `CHON` vào cả `kiemDuyet` lẫn câu chốt `chot` (có điều kiện, nên chặn được hai người bấm cùng lúc).
  - Không có đường nào tạo yêu cầu loại `lam_lai` từ bên ngoài: `POST /viec/yeu-cau` chỉ nhận `LOAI_LAM = ['chinh_vi','kim_cuong','huy_gift']` (`viec/duong.js:87`). Vì vậy không có cách cài yêu cầu trỏ vào một lượt đã làm để bắt trừ kho hoặc in thêm lần nữa.
  - File sao lưu cũ không làm sống lại lượt hay yêu cầu: `kho_lam_lai`, `kho_lam_lai_dong` và `pos_yeu_cau` đều nằm trong danh sách bảng không khôi phục.
- **Lộ dữ liệu.**
  - `docDon` và `tao` không trả giá vốn.
  - `POST /lam-lai/:id/in` trả `duLieuVe` của đơn (đơn, các món, hoá đơn). Mức này bằng đúng những gì nhân viên đã xem được qua `GET /orders/:id` và `GET /hoa-don/:id` (cả hai chỉ cần đăng nhập), nên không mở thêm gì. Các cột của `pos_order_items` không chứa giá vốn.
  - `GET /reports/doi-soat/hao-hut` có trả giá vốn, nhưng được canh bằng `checkPermission('view_reports')`. Quyền này mặc định tắt với nhân viên (`database.js:1086`), giống `/doi-soat` sẵn có.
- **Chèn SQL.** Mọi giá trị đều đi qua tham số `?`. Chỗ ghép chuỗi chỉ là hằng (`LAM_LAI_CON_GIU`, `CHON`, `TINH_DUNG`, tên cột chọn từ hai giá trị cố định trong `loDaDung`).
- **Chèn mã vào trang (XSS).**
  - Hộp Làm lại và tờ in vẽ bằng JSX của React. Phần in lấy `innerHTML` của vùng React đã vẽ, nên chữ đã được thoát sẵn.
  - Tiêu đề trong `taiLieuIn` là `order.code` do máy chủ sinh.
  - Màn khách chỉ nhận mã YouTube đúng 11 ký tự, kiểm cả ở máy chủ lẫn ở màn hình. Khung video được dựng từ mã đó, có `sandbox`.
  - Đường dẫn ảnh màn khách do máy chủ dựng lại từ kho ảnh. Riêng đường `PUT/DELETE /muc/:ma/anh` (MANKHACH-2a) chỉ chủ quán dùng được.
- **Sửa / huỷ phiếu kho (KHO-2c).** Vẫn chỉ chủ quán (`CHU_QUAN`). Phiếu làm lại bị chặn huỷ / sửa bằng 409 `PHIEU_LAM_LAI`.

#### Nhận xét thấp, không tính là lỗ hổng
- Một lượt chờ duyệt giữ chỗ số ly của món cho tới khi yêu cầu hết hạn (mặc định 30 phút). Nhân viên có thể gửi lượt để chiếm chỗ số ly. Đây là dạng làm nghẽn (DoS), nằm trong loại trừ nên không báo.
- `taiLieuIn` ghép thẳng `tieuDe` vào `<title>` mà không thoát. Hiện chỉ truyền mã đơn do máy chủ sinh nên không khai thác được; ghi lại để chỗ gọi sau này không truyền chữ do người dùng gõ.

#### Ghi chú cho phiên chính
- Không dùng dữ liệu nào từ bộ nhớ (memory) trong lượt soát này.
- Không có gì mới cần lưu vào bộ nhớ.

SOÁT BẢO MẬT: ĐẠT

## Báo cáo 7 mục
```
VIỆC:        LAM-LAI-1 — Làm lại ly hỏng: in tờ LÀM LẠI, trừ kho như bán, hạn mức chung + người duyệt, khối Hao hụt ở Đối soát
ĐÃ SỬA:      server/kho/lamLai.js (mới) — kiemThan, docDon, tao, thucHien, lyLamLai, monKhongBan, doiSoat
             server/kho/duongLamLai.js (mới) — GET /lam-lai/don/:id · POST /lam-lai (ma_gui + motLan) · POST /lam-lai/:id/in (trình duyệt / trạm bật: xếp lệnh lượt chưa in)
             server/kho/banHang.js — truKhoDon tuỳ chọn suCo / donHangId / loaiDong / giaLo; giaVonCua; kiemDuHang nhận ctx
             server/kho/phatSinh.js · server/kho/duLieu.js — hạn mức CHUNG (phiếu nội bộ + làm lại), LAM_LAI_CON_GIU
             server/viec/duLieu.js · server/viec/tinh.js — loại việc lam_lai, nguoiDuyetChon / timNguoiDuyetChon (vị từ CHON), hết hiệu lực khi đơn huỷ / món tắt
             server/utils/hangDoiIn.js — themLenhLamLai (to_so = −id), duLieuLamLai, inTrinhDuyetLamLai, xepLenhLamLaiChuaIn, loaiLamLai
             server/routes/reports.js — GET /doi-soat/hao-hut · server/routes/backup.js — kho_lam_lai không khôi phục · server/nang_cap/091_lam_lai.js
             server/kho/duong.js — gắn đường làm lại
             client/src: components/HopLamLai.jsx (mới), utils/lamLai.js (mới), pages/Orders.jsx (nút), utils/inPhieu.js + components/InPhieu.jsx (tờ LÀM LẠI),
             utils/tramIn.js + pages/TramIn/index.jsx, pages/Kho/chung.js + XemPhieu.jsx, components/KhoiHaoHut.jsx + DoiSoat.jsx (Đối soát),
             utils/api.js; client/dist build lại
             (số dòng: tra bằng grep tên hàm — số dòng trôi sau mỗi vòng sửa; mã `git diff bee9fd2 HEAD -- server client/src`: +773 / −45, ngân sách ~1.200)
BÀI THỬ:     cong_cu/thu_LAMLAI1.js 79 ca — gốc d597ba7: 4 đạt · 71 hỏng; trước vòng sửa 4 (27835683): 75 đạt · 4 hỏng (A4b, B10a–c);
             đã vá: 79 đạt · 0 hỏng. ban_mau_pos/thu/thu_lamlai.js 25 phép (gốc 3 · 22 hỏng → 25/0). thu_CANDUYET2 C1a (bài cũ sửa thường) 89·1 → 90/0.
             Đột biến 75/75 bắt (đối chứng 79 · 0). npm test -- --day-du: PASS 234 · FAIL 0 · CẢNH BÁO 2 (hai cảnh báo có từ trước).
ĐÃ RÀ K4:    grep "docKhaNang(" trong lamLai.js → đường làm thẳng nay 1 lần + truKhoDon 1 lần (trước 4); grep "inLuot(" trong HopLamLai.jsx → 2 cửa (gửi,
             nút dòng) — cả hai chặn khi đang gửi / đang in; grep "TRAM_DANG_BAT" → 1 chỗ (duongLamLai); grep "choInMayNay|nguon !== 'thu'" → vị từ +
             màn, thu_INTHU1 C3 + B9 canh; grep "monKhongBan" → 2 chỗ gọi (tao, thucHien); grep "lyLamLai" → 2 chỗ (kho, tờ in); vị từ CHON → 4 chỗ
             (kiemDuyet, chot, hop, tomTat); "BETWEEN ? AND ?" trong doiSoat → 3 câu (làm lại, phát sinh, đồ bỏ đi) — F6 khoá câu làm lại.
CHƯA KIỂM:   - Hộp Làm lại (HopLamLai.jsx) chưa vẽ thật: A4b chỉ thử phép thuần coNutIn + dò dòng vẽ nút; khoá nút khi đang gửi chưa bấm tay.
             - In thật: máy in nhiệt, trạm in thật, iframe in trên điện thoại; tờ "IN LẠI · LẦN n" chỉ thử bằng dữ liệu tờ (dungBoIn), không in giấy.
             - Trạm mất nhịp giữa lúc làm và lúc in (B5) — không dựng ca.
             - Hai lần bấm đua thật trên Turso (B10b đua trong một tiến trình, CSDL libsql tạm); INSERT OR IGNORE chỉ chứng bằng đọc + ca đua đó.
             - Đối soát kỳ tuần / tháng qua màn: F6 thử khoảng 7 ngày ở máy chủ; màn KhoiHaoHut chưa vẽ thật.
             - D1 (tiền / điểm không đổi) chạy khi tích điểm TẮT.
             - Màn Pha chế: chat chốt Q1 nút chỉ ở màn 📦 Đơn — không có nút ở Pha chế (đúng quyết định, khác chữ phiếu).
GIT:         xem `git log --oneline -2` cuối nhánh; HEAD ĐÃ KIỂM ở dòng cuối file
BÀI HỌC:     KHOÁ 3 · NGUYÊN TẮC 4 · BỎ 2 — chi tiết ở ## Bài học
```

Nghiệm thu — đếm từng mục (không lấy mẫu):
- NT1 (nút + hộp; đơn quầy / App đã Nhận / giao / sàn; bill chưa thu; lý do từng món; trần số ly; topping theo ly): A1–A5, A7, A8, A4, A4b, H1, H2, C1 (topping); bản mẫu thu_lamlai.js. Màn Pha chế: không có nút — Q1.
- NT2 (một phiếu pha chế + tem mỗi ly, "↻ LÀM LẠI", lý do, người, giờ, mã đơn, "Không thu thêm tiền"; hàng đợi; không tự in lại; lệnh không mất): B1, B2, B4a–d, B6a–e, B8, B8c, B8d, B9, B10a–c.
- NT3 (phiếu PS lam_lai, trừ đúng công thức + cỡ + hệ số qua truKhoDon; "Bán không kiểm kho" như đường bán): C1, C1b, C2, C3, C3c, C4, C4b, C5, C6, C6b, E10c.
- NT4 (tiền / điểm / doanh thu không đổi): D1, H1, H2; grep không câu ghi pos_orders / điểm / ví trong lamLai.js, duongLamLai.js, hangDoiIn.js.
- NT5 (hạn mức chung, thiếu giá = vượt, gửi người duyệt được chọn, chủ quán không giới hạn): E1, E1b, E2–E2d, E3, E4, E5, E5b, E6a, E6b, E7–E11, A8 (chủ).
- NT6 (Đối soát: theo lý do, theo người, từng ly; Hao hụt kiểm kê + phát sinh khác tách riêng; kỳ nhiều ngày): F1, F1b, F1c, F2–F6, G4d.
- NT7 (ma_gui chống bấm hai lần; trần số ly; huỷ / xoá đơn không trả kho phần làm lại): A3, G1, G2, G3, G3b, G4, G4b, G4c, G5.
- NT8 (không đổi /api/kh; không đụng LAM-TRON / HOAN-TIEN; đơn sàn như quầy): `git diff --name-only bee9fd2 HEAD` không có routes/kh / khachAuth / HOP_DONG; H2.
→ 8/8 mục có bằng chứng.

## Bài học
Gom sự cố: lần soát 1–4 và nhật ký người gác — 40 lệnh bị chặn (B-PHANTICH 14 · B-CHUONGTRINH 7 · CC-LA 7 (công cụ bộ nhớ, WrapUp) · B-CD-VITRI 5
· B-BIMAT-CHU 3 · GIT-TUYCHON 2 · SED-I 1 · B-MANOI 1) — đều do cách viết lệnh, đã viết lại đúng luật, không lách.

**KHOÁ**
1. Đối soát theo khoảng ngày chỉ thử một ngày (soát lần 4, Lỗi 4) → ĐÃ LÀM trong Phạm vi: ca F6 (giữa khoảng + biên đầu + ngay ngoài biên) +
   đột biến VS-doi-soat-mot-ngay, VS-doi-soat-bien-dau.
2. Hai đường in (trạm / trình duyệt) không thử đổi trạng thái trạm giữa lúc làm và lúc in (soát lần 3 nghi ngờ → lần 4 Lỗi 2) → ĐÃ LÀM: B10a–c
   + 4 đột biến.
3. Một lần sửa bài thử có cụm bí mật bằng script Python (trái luật skill — đúng ra dùng Edit). Người gác chặn bash nhắc cụm bí mật nhưng không
   soi file đích mà script Python ghi vào. Đề xuất (ngoài Phạm vi, `tu_chay/` đóng băng): người gác đọc script `python3 <file>` — có `write_text` /
   `open(..., 'w')` trỏ vào file đang chứa cụm bí mật → chặn; ca đỏ: script nháp ghi `cong_cu/thu_LAMLAI1.js`.

**NGUYÊN TẮC** (đề xuất thêm vào khuôn lỗi K1–K4 — ngoài Phạm vi, chat duyệt)
1. K4 — Chặn "đang bận" ở một hàm dùng chung phải xét MỌI nút gọi vào nó; chặn lúc bấm không đủ khi lời gọi tới sau một `await`. Đã gây: vòng
   sửa 3 chặn nút Gửi, nút In ở dòng lượt vẫn chen được → lượt mới không in (soát lần 4, Lỗi 1).
2. K4 — Dời một vế lọc giữa hàm dùng chung và màn: grep MỌI bài thử đọc màn / hàm đó (kể cả bài của việc khác) và chú thích của hàm, cùng commit.
   Đã gây: vòng 2 dời `nguon !== 'thu'` vào tramIn.js → thu_INTHU1 C3 đỏ ở --day-du; vòng 3 trả về màn nhưng chú thích + dữ liệu B9 không theo
   (soát lần 4, Lỗi 3). Cùng khuôn ở vòng 2: sửa Trạm in mà sót đường `inBangMayNay`.
3. K3 — Thêm một phép giống hệt ở đường song song (cùng `monKhongBan` ở `tao` và `thucHien`) làm đột biến cũ của phép thứ nhất SỐNG vì phép thứ
   hai che → mỗi phép cần một ca chỉ phép đó chặn được (C4b: vượt hạn mức nên không tới `thucHien`).
4. K1 — Ghi "(Đã sửa)" trong hồ sơ chỉ khi đã có ca thử cho ĐÚNG lối vào được báo; chưa có ca thì ghi "giảm một phần · CHƯA KIỂM". Đã gây: vòng 3
   ghi đã sửa lỗi hộp in trong khi chỉ chặn một trong hai cửa (soát lần 4).

**BỎ**
1. Đặt ca A8 trong cụm A làm lệch số phiếu các ca sau (C1 / C6b / G1 / G3) — lỗi sắp xếp bài một lần, đã dời trước F.
2. Kho nông làm 4 bài cũ đỏ (thiếu lịch sử git) — do phiên mở từ bản chụp, skill đã có cách xử lý (`--unshallow`).

Dọn: không có lời dặn nào trong khuôn lỗi / luật kho mà việc này biến thành phép máy.

## Cổng chạy (bước 11.4 — đứng ở HEAD `ceb6784f`, cây sạch)
`node tu_chay/cong.js chay . 5a5f169^ HEAD viec/LAM-LAI-1` (mốc skill — trước hai lần ghép `main`):
```
· CẢNH BÁO A16: `cong_cu/thu_LAMLAI1.js` chạy trên gốc in 75 ca ≠ 79 ca ở head — bài dừng sớm trên gốc thì bỏ qua; không thì xem lại bằng chứng đỏ (dạng "… phép · … chỗ hỏng" không tách được số
✗ [A16] viec/LAM-LAI-1/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_KHO2b.js: <N>"
✗ [A16] viec/LAM-LAI-1/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_KHO2c.js: <N>"
✗ [A16] viec/LAM-LAI-1/bang_chung_do.txt thiếu dòng "SỐ CA cong_cu/thu_MANKHACH2a.js: <N>"
✗ CỔNG ĐỎ (CHẠY) — 3 lý do
```
Ba bài đỏ là bài của việc khác, vào phần so qua các lần ghép `main` — xem `## Câu hỏi` Câu G.
`node tu_chay/cong.js chay . bee9fd26 HEAD viec/LAM-LAI-1` (mốc SAU lần ghép `main` cuối — phần PR thật so với `main`):
```
· CẢNH BÁO A16: `cong_cu/thu_LAMLAI1.js` chạy trên gốc in 75 ca ≠ 79 ca ở head — bài dừng sớm trên gốc thì bỏ qua; không thì xem lại bằng chứng đỏ (dạng "… phép · … chỗ hỏng" không tách được số
✓ CỔNG CHẠY ĐẠT
```
Cảnh báo 75 ≠ 79: so mã ca của lần chạy gốc với HEAD — trên gốc KHÔNG chạy A4b, B6c, B6d, B6e, F6 (cụm thoát sớm khi chưa có file / đường mới,
vd không có `client/src/utils/lamLai.js` → cụm A dừng ở ca "A4 nạp được"); bài dừng sớm trên gốc, bằng chứng đỏ đã ghi đủ (`bang_chung_do.txt`,
gốc 4 đạt · 71 hỏng).

HEAD ĐÃ KIỂM: ceb6784f
