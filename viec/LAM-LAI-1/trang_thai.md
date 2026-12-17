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
    `haoHut.khoangNgay` với bảng Hao hụt Kho — chỉ thử ngày + hôm qua (F1b) + ngày sai (F3). Ghi CHƯA KIỂM.
  - Đặt tên: kế hoạch H1 = `thu_HOPDONG_KH.js` xanh (chạy trong `npm test`); trong bài, H1 / H2 là đơn giao / đơn sàn (NT1 · NT8).
- Gợi ý "bỏ `l.id <> ?` ở câu ghi trần số ly" (soát lần 1, Gọn hơn): KHÔNG làm — câu ghi đó là chặn kho đã có ca + đột biến (G2 / G3,
  BV-chan-so-ly); vế trùng món nay có ca A3 + BV-dong-trung. Đổi câu ghi ngoài lỗi nêu → để chat soát quyết.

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
| `hangDoiIn.themMot` tờ làm lại đếm lần in theo chính nó | BV-in-lai-lan | B4c / B4d |
| `hangDoiIn.duLieuLamLai` chỉ ly làm lại | BV-in-chi-ly-lam-lai | B6a / B2 |
| `inPhieu` tem LÀM LẠI | BV-tem-lam-lai | B6b / B2 |
| `inPhieu` phiếu pha chế LÀM LẠI | BV-phieu-pha-che-lam-lai | B6b |
| `utils/lamLai.doiSoLy` trần ở quầy | VS-tran-so-ly-khach | A4 |
| `utils/lamLai.chonHopLe` Khác cần ghi chú | BV-khac-ghi-chu-khach | A4 |
| `reports` quyền xem báo cáo | BV-quyen-doi-soat | F3 |
| `lamLai.doiSoat` chỉ lượt đã làm | VS-doi-soat-dem-cho-duyet | F1 / F4 |
| `lamLai.doiSoat` phát sinh khác không lẫn | VS-doi-soat-lan-lam-lai | F2 |
| `lamLai.docDon` không giá vốn | BV-an-gia-von | G3b |
| `lamLai.kiemThan` mỗi món một dòng (vòng 1) | BV-dong-trung | A3 |
| `lamLai.tao` người duyệt phải trong danh sách (vòng 1) | BV-nguoi-duyet-sai | E2 |
| `lamLai.dsNguoiDuyet` theo Cài đặt việc (vòng 1) | BV-nguoi-duyet-cai-dat | E11 |
| `lamLai.tao` nhật ký đơn một dòng (vòng 1) | BV-nhat-ky-don | C7 / E2c |
| `hangDoiIn.themLenhLamLai` theo Cài đặt in (vòng 1) | BV-loai-lam-lai-tram | B8 |
| `hangDoiIn.inTrinhDuyetLamLai` theo Cài đặt in (vòng 1) | BV-loai-lam-lai-trinh-duyet | B8 |
| `hangDoiIn.inTrinhDuyetLamLai` ghi lần in (vòng 1) | BV-dem-lan-trinh-duyet | B6a / B6c |
| `duongLamLai` POST /lam-lai/:id/in trạm đang bật → 409 (vòng 1) | BV-tram-dang-bat | B8 |
| `Kho/chung.SU_CO_KHONG_SUA` (vòng 1) | BV-su-co-khong-sua | A6 |
| `Kho/XemPhieu` dùng SU_CO_KHONG_SUA (vòng 1) | VS-xem-phieu-so-rieng | A6 |

Tên đột biến (54): BV-ma-gui · BV-chong-trung · BV-ly-do · VS-ghi-chu-khoang-trang · BV-dong-topping · BV-don-huy-khi-tao · BV-app-chua-nhan ·
BV-mon-khong-con-ban · BV-chan-so-ly · VS-so-ly-tru-nham · BV-he-so-co · BV-topping · BV-phieu-gan-don · VS-huy-don-tra-kho · VS-bo-qua-kho-van-tru ·
BV-ghi-bo-qua-kho · BV-chan-huy-phieu-lam-lai · BV-han-muc-chung · BV-han-muc-chung-phieu · VS-han-muc-nhan-hon · VS-thieu-gia-qua · BV-chu-lam-lai ·
BV-het-han-tra-so-ly · BV-het-hieu-luc-tra-so-ly · BV-kiem-duyet-chon · BV-hop-chon · BV-tom-tat-chon · BV-duyet-lam-viec · BV-duyet-het-hieu-luc ·
BV-tu-choi-luot · BV-tram-lenh-lam-lai · VS-to-so-lenh-sau · BV-don-app-to-so · BV-tram-to-lam-lai · BV-in-lai-lan · BV-in-chi-ly-lam-lai ·
BV-tem-lam-lai · BV-phieu-pha-che-lam-lai · VS-tran-so-ly-khach · BV-khac-ghi-chu-khach · BV-quyen-doi-soat · VS-doi-soat-dem-cho-duyet ·
VS-doi-soat-lan-lam-lai · BV-an-gia-von · BV-dong-trung · BV-nguoi-duyet-sai · BV-nguoi-duyet-cai-dat · BV-nhat-ky-don · BV-loai-lam-lai-tram ·
BV-loai-lam-lai-trinh-duyet · BV-dem-lan-trinh-duyet · BV-tram-dang-bat · BV-su-co-khong-sua · VS-xem-phieu-so-rieng

## Câu hỏi
Năm câu Q1–Q5 ở `ke_hoach.md` §8 — chat đã trả lời (`033ec28`). Lượt làm tiếp chưa có câu hỏi mới.

## Phát hiện
- Phạm vi ghi `client/src/pages/Don/**` — thư mục không có; màn Đơn thật là `client/src/pages/Orders.jsx` (trong Phạm vi) + `pages/Orders/**` (ngoài, kế hoạch không cần).
- Màn Trạm in (`client/src/pages/TramIn/index.jsx` 88, ngoài Phạm vi) sẽ hiện lệnh làm lại là "Pha chế" / "Tem", không có nhãn "Làm lại".
  → Chat đã thêm file này vào Phạm vi (`033ec28`); đã thêm nhãn " · Làm lại" (commit `917d083`).
- (Đã sửa ở vòng sửa 1 — Lỗi 2) Màn in trình duyệt không ghi "IN LẠI · LẦN n": nay máy chủ đếm lần in (POST /lam-lai/:id/in, B6a / B6c).
- Lượt chờ duyệt mà đơn bị huỷ ở quầy: yêu cầu vẫn nằm ở Cần duyệt tới khi có người bấm (duyệt → 409 HET_HIEU_LUC, E10) hoặc hết hạn;
  `dongYeuCauHuy` của orders.js chỉ đóng yêu cầu HUỶ. Không trừ kho, không in — chỉ là thẻ thừa trong hộp duyệt.
- Từ soát lần 1 (NGHI NGỜ) — ngoài mục tiêu phiếu hoặc cần chủ quán quyết, KHÔNG sửa:
  - Duyệt xong khi trạm CHƯA bật: không tự in, người xin không được báo; tờ chỉ ra khi có người mở lại hộp Làm lại và bấm In.
  - Trạm đã cài nhưng hỏng: lệnh làm lại không có đường "In bằng máy này" ở màn Trạm in (tờ âm bị bỏ qua), hộp không có nút In khi trạm bật
    (POST /in trả 409 TRAM_DANG_BAT) → lệnh chờ tới khi trạm chạy lại. Đề xuất việc sau: in dự phòng cho tờ làm lại.
  - Giá vốn ở Đối soát là số chụp lúc tạo lượt; lượt được duyệt sau khi giá nhập / lô đổi sẽ lệch nhẹ với phiếu kho.
  - "Đồ đã pha bỏ đi" (khối Hao hụt) lọc theo ngày tạo phiếu bán (ngày bán, không phải ngày huỷ) và nhận ra bằng ghi chú `LIKE` — dễ gãy.
  - Khôi phục sao lưu: `kho_phieu` khôi phục được, `kho_lam_lai` thì không (chủ ý, chặn làm sống lại lượt chờ duyệt) → lượt có thể trỏ tới
    phiếu không còn sau khi khôi phục file cũ.
  - D1 (tiền / điểm không đổi) chạy khi tích điểm TẮT; đọc code: không câu ghi nào vào đơn / điểm / ví.
  - Lượt hết hiệu lực vì đơn bị huỷ hiện nhãn "Hết hạn".
  - GET đơn làm lại trả tên đăng nhập chủ quán / quản lý cho nhân viên (để chọn người duyệt) — không có mật khẩu, không giá.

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
