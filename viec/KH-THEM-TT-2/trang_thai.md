# KH-THEM-TT-2 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh `viec/KH-THEM-TT-2`, cây sạch. `git fetch origin viec/KH-THEM-TT-2` → HEAD `11b8838` · FETCH_HEAD `11b8838` (bằng nhau — không kéo).
- `git log --oneline -3`:
  ```
  11b8838 PHIEU: KH-THEM-TT-2 — hoàn một phần, tiền đền trên App (chat POS bàn 54)
  5869e66 Merge pull request #285 from pos-tuquyduong/viec/DOC-BAO-CAO-3
  b9b6cb2 DOC-BAO-CAO-3: chat soát, ghép main — HEAD ĐÃ KIỂM 10ee259a
  ```
- Có commit `PHIEU: KH-THEM-TT-2` → làm tiếp. Phiếu: CHẠY THẲNG tới hết.
- Người gác chặn `memory_list`, `git ls-remote`, `gh` → không đọc được danh sách nhánh / PR đang mở; việc song song lấy theo phiếu (DONVI-1c, chỉ chung
  `kiem_tra_truoc_khi_giao.js`).

## Ảnh hưởng (LUAT §9.1 — grep tên thật, đọc trong lượt này)
- **ĐỔI (chỉ THÊM trường):** `server/utils/donApp.js` — `tomTatDonThat` (hai câu đọc có sẵn: sổ ví, sổ hoàn), `tomDon` (thêm 2 trường), `chiTietDon` (`da_tra_sau_hoan` trừ thêm
  phần đền). Hợp đồng v74 → v75; `cong_cu/khop/bang_noi.js` (danh sách trắng: xếp 2 lá mới); 6 bài ghim số phiên bản.
- **AI ĐỌC:** `tomDon` chỉ được gọi ở `dsDon` + `chiTietDon` (cùng file); hai hàm đó chỉ được `server/routes/kh/index.js` gọi (GET /don, GET /don/:ma) → màn quầy, tờ in, báo cáo không đọc.
- **PHẢI GIỮ NGUYÊN:** `daTraSauHoan`, `soTienHoan` (trần hoàn ở quầy), `damages.js`, `server/hoan/` — không sửa. `hoan_vao_tai_khoan` (chưa huỷ → `null`, đã huỷ → số hoàn, không gồm đền),
  `hoan_ngoai[]` (không có khoản vào tài khoản), `da_tra`, 404 khi đọc đơn người khác.
- **CSDL:** không đổi cấu trúc, không ghi gì.

## Chỗ vá → đột biến (`viec/KH-THEM-TT-2/dot_bien.py`, 25 đột biến — BẮT 25 · SỐNG 0 · HỎNG 0 · LẠC 0)
| Chỗ vá | Đột biến |
|---|---|
| `tomDon` `hoan_vao_tai_khoan_mot_phan` | BV-MP · BV-MP-SO-KHONG · VS-MP-CA-DON-HUY · VS-MP-LAY-SO-VI · VS-MP-NULL |
| `tomTatDonThat` câu sổ hoàn (tách vào tài khoản / ngoài) | VS-MP-LAN-CUOI · VS-MP-MOI-CACH · VS-NGOAI-LAN-VAO-VI |
| `tomDon` `den_bu` | BV-DEN · VS-DEN-BO-DON-HUY · VS-DEN-NULL |
| `tomTatDonThat` câu sổ ví (tách hoàn / đền, chỉ ví chính khách) | VS-DEN-LAN-VAO-HOAN · VS-HOAN-LAN-VAO-DEN · VS-DEN-CA-VI-ME |
| `chiTietDon` `da_tra_sau_hoan` | BV-SAU · VS-SAU-CHI-KHI-CO-HOAN · VS-SAU-CHI-KHI-KHONG-HOAN · VS-SAU-BO-HOAN · VS-SAU-AM · VS-SAU-TRU-HAI-LAN · VS-SAU-TRU-MOT-PHAN-LAN-HAI |
| Hợp đồng v75 · bảng xếp trường | BV-HD-PHIEN-BAN · BV-HD-MAY-DOC · VS-HD-V70-CU · BV-BANG-LA |
