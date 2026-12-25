# QUYEN-THEM-2 — Kế hoạch (CHỜ CHỦ QUÁN DUYỆT)

**Nói gọn:** hôm nay phiếu kho chờ duyệt hiện cho MỌI quản lý, và yêu cầu huỷ đơn giao khách chưa tài khoản không có chỗ chọn người duyệt. Mình làm cho cả
hai việc giống In lại gift card / Chỉnh ví / Huỷ gift card: người gửi chọn ĐÚNG MỘT người duyệt (mặc định chủ quán). Chỉ người đó + chủ quán thấy việc
trong Cần duyệt, được chuông / tin báo và bấm Duyệt được. Người khác gọi thẳng máy chủ thì bị chặn (403).
**Bạn cần làm:** xem ảnh `anh_mau.png`, trả lời 4 câu ở §9 (mỗi câu mình đã ghi đề xuất, bạn chỉ cần "đồng ý" hoặc sửa). Rồi bấm duyệt kế hoạch.

Mọi khẳng định dưới đây đã đọc trong lượt này (file:dòng ở HEAD 2a58ef9).

## 1. Hiện trạng (đọc code thật)

**Hai loại việc nằm ở HAI bảng khác nhau:**
- *Huỷ đơn giao khách chưa tài khoản* là dòng `pos_yeu_cau` (loại `huy_hoan_ngoai_may`). Bảng này ĐÃ có cột `nguoi_duyet_chon` và vị từ `CHON`
  (`server/viec/duLieu.js:27`). Vị từ này đã gắn ở hộp (`hop`, :426), chuông / tin (`tomTat`, :466–467), cổng trước PIN (`kiemDuyet`, :264) và câu chốt
  có điều kiện (`chot`, :295–296). Chỉ thiếu MỘT chỗ: `xinHuy` (:344–346) không ghi cột này → luôn NULL → mọi người duyệt được loại này đều thấy.
- *Phiếu kho chờ duyệt* KHÔNG phải dòng `pos_yeu_cau`. Nó là dòng `kho_phieu` có `trang_thai = 'cho_duyet'` (`server/kho/duLieu.js:166–169`, :187–189).
  Bảng `kho_phieu` CHƯA có cột người được chọn (`server/nang_cap/001_kho.js:77` và mọi bước sau: không bước nào thêm). Hộp Cần duyệt đọc qua
  `kho.dsChoDuyet` (`server/kho/duLieu.js:495–498`) → `phieuKhoCho` (`server/viec/duLieu.js:410–413`). Nút Duyệt / Từ chối đi route Kho
  `POST /kho/phieu/:id/duyet|tu-choi` (`server/kho/duong.js:337–346`). Câu khoá nằm trong `duyetPhieu` / `tuChoiPhieu` (`server/kho/duLieu.js:288–297`).

**Mọi chỗ tạo phiếu `cho_duyet` (K4 — `grep "themPhieu(\|taoPhieuXuat(\|tuDuyet" server`):**

| Cửa máy chủ | Hàm tạo | Khi nào ra `cho_duyet` | Màn gửi (client) |
|---|---|---|---|
| `POST /kho/phieu-xuat` (`kho/duong.js:285–287`) | `taoPhieuXuat` (`kho/duLieu.js:174`) | nhân viên KHÔNG có ô "xuất không cần duyệt". Quản lý / chủ quán luôn tự duyệt | `pages/Kho/PhaChe.jsx:56` |
| `POST /kho/phieu-dat` (`kho/duong.js:305–308`) | `nhapHang.taoDatHang` (`nhapHang.js:35–36`) | nhân viên · quản lý khi đơn VƯỢT hạn mức đặt hàng · quản lý khi Cài đặt việc › Phiếu kho = "Chỉ chủ quán" | `pages/Kho/DatHang.jsx:41` |
| `POST /kho/phieu-phat-sinh` (`kho/duong.js:305–308`) | `phatSinh.taoPhatSinh` (`phatSinh.js:120–121`) | nhân viên không có ô "xuất không cần duyệt" · ai cũng vậy khi nội bộ VƯỢT hạn mức · quản lý khi "Chỉ chủ quán" | `pages/Kho/PhatSinh.jsx:46`, `pages/Kho/TheNguyenLieu.jsx:190` |
| `POST /kho/phieu-nhan` · `POST /kho/nguyen-lieu` có "đang có sẵn" (`ghiNguyenLieu.js:54`) | `taoPhieuNhan` (`nhapHang.js:73`) | KHÔNG BAO GIỜ (luôn tự duyệt — E1) | — |
| Kiểm kê, phiếu bán hàng, làm lại ly, Sửa phiếu | `kiemKe.js:103,112` · `banHang.js:123` · `lamLai` · `suaPhieu` / `ep: true` | KHÔNG (luôn tự duyệt) | — |

→ Đúng **3 cửa máy chủ** và **4 màn** gửi phiếu có thể chờ duyệt.

**Phiếu kho do QUẢN LÝ tạo hôm nay** (câu phiếu hỏi): phiếu xuất luôn tự duyệt (`kho/duong.js:287`). Đơn đặt hàng tự duyệt khi trong hạn mức (`nhapHang.js:35`).
Phát sinh tự duyệt khi Cài đặt việc cho phép và không vượt hạn mức nội bộ (`phatSinh.js:120` + `nguoiCua` ở `kho/duong.js:301–304`).
→ **Giữ y như cũ**: phiếu tự duyệt thì không hỏi ai, không có hộp chọn (ca K5-2).

**Thông báo:** chuông, số trên mục Việc và tin đẩy đều lấy id từ `tomTat` (`viec/duLieu.js:468` → `phieuKhoCho`). Tin đẩy lọc theo đúng `tomTat` của chủ máy
(`thong_bao_nv/duong.js:86–88`, `thong_bao_nv/tinh.js:32`). → Chỉ cần lọc ở `phieuKhoCho`, thì chuông + tin đi đúng người được chọn + chủ quán.
Đây là **đúng đường QUYEN-THEM-1 đã dùng**, không viết đường báo mới.

## 2. Ảnh hưởng (LUAT_XAY_APP §9.1 — grep tên thật)

**ĐỔI:**
- Bảng `kho_phieu`: thêm cột `nguoi_duyet_chon TEXT` (NULL = như hôm nay). Một bước nâng cấp mới, chỉ THÊM.
- `tinh.LOAI_CHON` (`viec/tinh.js:32`) thêm `phieu_kho`, `huy_hoan_ngoai_may`. Hệ quả: `GET /viec/nguoi-duyet?loai=…` trả danh sách cho hai loại này.
- `xinHuy` ghi `nguoi_duyet_chon` (qua `chonNguoiDuyet` có sẵn, `viec/duLieu.js:53`).
- Ba cửa tạo phiếu nhận thêm `nguoi_duyet` (+ cờ `hoi_nguoi_duyet` của màn mới — §4). Câu khoá duyệt / từ chối phiếu thêm vị từ CHON. Hộp + chuông lọc theo CHON.
- Mã lỗi MỚI: `CAN_CHON_NGUOI_DUYET` (409, màn mới tự mở hộp chọn — người dùng không thấy lời này). Dùng lại có sẵn: `NGUOI_DUYET_SAI` (400),
  `NGUOI_DUYET_KHAC` (403).
- Màn: hộp Huỷ đơn (nhánh gửi duyệt), 4 màn tạo phiếu, Xem phiếu, số trên tab Phiếu của Kho. Đã dựng lại `client/dist`.

**PHẢI GIỮ NGUYÊN (mỗi thứ một ca "không đổi" ở §6):**
- In lại gift / Chỉnh ví / Huỷ gift card (QUYEN-THEM-1) · Làm lại ly · Hoàn tiền (hai loại này tự ghi `nguoi_duyet_chon` theo đường riêng, không đụng).
- Phiếu tự duyệt (quản lý, chủ quán, ô "xuất không cần duyệt", phiếu nhận, kiểm kê, bán hàng, sửa phiếu): không hỏi, không đổi.
- DH vượt hạn mức chỉ chủ quán duyệt (`dhCanChuQuan`) · người tạo không tự duyệt (`TU_DUYET`) · phiếu xuất thiếu kho lúc duyệt → 409 · Cài đặt việc "Chỉ chủ quán".
- Hộp Huỷ đơn: lý do, PIN chủ quán, PIN duyệt quản lý, hoàn ngoài máy, đồ đã pha, "Đã gửi, chờ duyệt (còn n phút)", luồng tự huỷ được (`TU_HUY_DUOC`).
- Phần IN phiếu kho (KHO-IN-2 đang sửa `XemPhieu.jsx` + `utils/inPhieu.js`): không đụng dòng nào của phần in.
- Sao lưu / khôi phục: `kho_phieu` xuất nguyên bảng (`routes/backup.js:186`). Tệp sao lưu CŨ không có cột mới → khôi phục bỏ qua cột thiếu (`cot_bo_qua`,
  `routes/backup.js:675–676`) → NULL = như hôm nay. Không có bí mật trong cột mới (chỉ tên đăng nhập) → không cần `boCot`.
- `/api/kh`: không đụng.
- Tin đẩy: câu quét `SQL_PHIEU_CHO` (`thong_bao_nv/duLieu.js:44`) không đổi. Chỉ người nhận đổi (qua `tomTat`).

## 3. Dữ liệu cũ & ca biên
- **Phiếu / yêu cầu đang chờ lúc nâng cấp** (cột NULL) → **như hôm nay**: mọi quản lý được Cài đặt việc cho phép + chủ quán đều thấy và duyệt được. Không mất việc nào.
  Vị từ CHON có sẵn vế `IS NULL`.
- **Màn cũ** (máy chưa tải lại trang sau khi cập nhật) gửi phiếu không kèm người → **chủ quán** (luật "xin không chọn → mặc định chủ quán", y QUYEN-THEM-1
  `chonNguoiDuyet` :55). Phiếu vẫn tạo được, không lỗi; chỉ là chỉ chủ quán thấy.
- **Quản lý A bị khoá sau khi được chọn** → chủ quán vẫn thấy + duyệt (vế `? = 'owner'` của CHON). A khoá thì không đăng nhập được nên không duyệt được.
  Khoá rồi thì A cũng không còn trong danh sách chọn (`nguoiDuyetChon` lọc `is_active = 1`, `viec/duLieu.js:43`).
- **Người được chọn đổi quyền sau đó** (Cài đặt việc → "Chỉ chủ quán", hay bị tắt "Huỷ đơn") → cổng cũ vẫn chặn họ như hôm nay. Chủ quán vẫn duyệt.
- **DH vượt hạn mức** — chỉ chủ quán duyệt được → xem §9 câu 3.

## 4. Phương án

### 4a. Lưu người được chọn của phiếu kho
- **A (chọn):** thêm cột `kho_phieu.nguoi_duyet_chon` (cùng tên cột của `pos_yeu_cau`, nên dùng lại NGUYÊN vị từ SQL `CHON`). 1 bước nâng cấp ~15 dòng.
- B: tạo kèm một dòng `pos_yeu_cau` loại `phieu_kho` trỏ tới phiếu. Không cần cột mới, nhưng phải đóng / mở dòng đó ở mọi đường duyệt, từ chối, huỷ, sửa phiếu
  (≥ 5 chỗ). Dễ sót (K4). Bỏ.

### 4b. Khi nào hỏi người duyệt ở màn tạo phiếu
Màn KHÔNG biết trước phiếu có phải chờ duyệt không. Điều đó tuỳ vai trò, ô quyền, hạn mức đặt hàng / nội bộ — các luật này chỉ máy chủ giữ.
- **A (chọn) — máy chủ hỏi:** màn mới gửi kèm `hoi_nguoi_duyet: 1`. Phiếu sẽ CHỜ duyệt mà chưa có `nguoi_duyet` → máy chủ trả 409 `CAN_CHON_NGUOI_DUYET` và huỷ
  giao dịch (không tạo gì). Màn mở **hộp "Gửi ai duyệt" có sẵn** (`HopGuiDuyet`, loại `phieu_kho`), rồi gửi lại đúng thân đó kèm `nguoi_duyet`.
  Chỉ một người duyệt được (vd Cài đặt "Chỉ chủ quán") → hộp tự gửi, không hiện (có sẵn, `HopGuiDuyet.jsx:19–20`).
  Phiếu tự duyệt → không bao giờ hỏi. Mỗi việc một luật: luật "có phải chờ duyệt" vẫn chỉ ở máy chủ.
- B — màn luôn vẽ ô "Gửi ai duyệt" trên form tạo phiếu: ít hơn ~10 dòng máy chủ. Nhưng quản lý tạo phiếu xuất (luôn tự duyệt) cũng thấy ô chọn — dễ hiểu lầm.
  Muốn ẩn đúng lúc thì phải chép luật hạn mức / ô quyền xuống màn (hai nơi một luật). Bỏ.
- C — tạo xong mới cho đổi người duyệt: tin đẩy `pk:<id>` đã gửi cho chủ quán lúc tạo, đổi sau thì người được chọn không được báo. Bỏ.
- **Chỗ gắn ở máy chủ (theo soát kế hoạch):** KHÔNG sửa từng hàm tạo. Gắn MỘT chỗ ở `kemDienBien` (`server/kho/duong.js:284`) — hàm đã bọc
  cả 4 cửa tạo phiếu (:285 và vòng :305–308) và KHÔNG bọc `/sua` (:376). Tạo xong: đọc `loai, trang_thai`; là `cho_duyet` → chọn người (qua
  `chonNguoiDuyet` có sẵn) → `UPDATE kho_phieu SET nguoi_duyet_chon`; có cờ hỏi mà chưa chọn → `{ loi: 409 }` → `ghiPhieu` rollback cả phiếu
  (`kho/duong.js:236–239`). DH vượt hạn mức → chỉ chủ quán (xuất thêm `dhCanChuQuan`). Bỏ được: sửa `themPhieu` / `taoPhieuXuat`, `nhapHang.js`,
  `phatSinh.js`, `nguoiCua`, và vòng `require` kho/duLieu ↔ viec/duLieu (`kho/duong.js:44` đã `require('../viec/duLieu')`). Rủi ro: cửa tạo phiếu
  mới sau này không qua `kemDienBien` thì sót — y như cách cũ; có ca thử cho từng cửa hiện có.

### 4c. Người khác "không thấy" hay "thấy mà không bấm được"
QUYEN-THEM-1 chọn **không thấy** (hộp lọc `CHON` ngay trong câu đọc, `viec/duLieu.js:426`). → Phiếu kho cũng vậy: lọc trong câu đọc `dsChoDuyet`.
Trang **Kho › Phiếu** là sổ phiếu (ai cũng xem như hôm nay), không phải hộp Cần duyệt. Ở đó phiếu vẫn hiện, nhưng người không được chọn không có nút
Duyệt / Từ chối. Họ thấy chữ "Chờ <tên> duyệt" (y kiểu chữ "Chờ chủ quán duyệt" có sẵn, `XemPhieu.jsx:266`). Số trên tab Phiếu chỉ đếm phiếu mình duyệt được.

### 4d. Hộp Huỷ đơn
- **A (chọn):** ô chọn NẰM TRONG hộp (dùng `useNguoiDuyet` + `oChonNguoiDuyet` có sẵn ở `components/chonNguoiDuyet.jsx`, như hộp xin in gift card).
  Chỉ hiện ở nhánh "gửi duyệt" khi chưa có yêu cầu chờ. Một người → một dòng chữ, không ô chọn (có sẵn).
- B: mở thêm hộp `HopGuiDuyet` đè lên hộp Huỷ đơn — hai lớp hộp trên điện thoại. Bỏ.

## 5. Việc sẽ làm — file & ước lượng dòng

| # | File | Sửa gì | ~dòng |
|---|---|---|---|
| 1 | `ban_mau_pos/ban_mau_pos.html` + `ban_mau_pos/thu/thu_hd.js` + `ban_mau_pos/DAC_TA.md` | LÀM TRƯỚC (sau khi bạn trả lời §9 câu 1): nhánh gửi duyệt + ô "Gửi ai duyệt" + ca thử | 30 + 15 |
| 2 | `server/nang_cap/1NN_chon_duyet_phieu.js` | `themCot('kho_phieu', 'nguoi_duyet_chon TEXT')` (kho thiếu bảng → bỏ qua, như 103) | 15 |
| 3 | `server/viec/tinh.js` | `LOAI_CHON` + 2 loại · dời chuỗi `CHON` vào đây (thuần, không đọc CSDL) để Kho dùng chung mà không vòng `require` (`viec/duLieu.js:12` đã `require('../kho/duLieu')`) | 4 |
| 4 | `server/viec/duLieu.js` | `CHON` lấy từ `tinh` · `xinHuy` gọi `chonNguoiDuyet` + ghi cột · `phieuKhoCho` truyền người xem cho `dsChoDuyet` · xuất `chonNguoiDuyet` | 8 |
| 5 | `server/viec/duong.js` | `GET /nguoi-duyet?loai=huy_hoan_ngoai_may`: người KHÔNG có quyền "Huỷ đơn" → `[]` (soát bảo mật: không lộ ai có quyền cho vai không mở được hộp Huỷ) | 3 |
| 6 | `server/kho/duLieu.js` | `duyetPhieu` / `tuChoiPhieu` thêm CHON vào CÂU KHOÁ + kiểm sớm trước phép thiếu kho · `viSaoKhongDoi` → 403 `NGUOI_DUYET_KHAC` · `dsChoDuyet` lọc CHON · xuất `dhCanChuQuan` | 18 |
| 7 | `server/kho/duong.js` | `kemDienBien` gắn người duyệt cho phiếu vừa tạo mà `cho_duyet` (MỘT chỗ cho 4 cửa — §4b) · `/tu-choi` truyền vai trò | 14 |
| 8 | `server/utils/giaoHang.js:485` | (nếu §9 câu 2 đồng ý) lời lỗi máy chủ còn bảo bấm "Gửi chủ quán duyệt" → "Gửi duyệt" | 1 |
| 9 | `client/src/components/chonNguoiDuyet.jsx` | `useNguoiDuyet(null)` → không tải (để hộp Huỷ đơn chỉ tải khi cần) | 1 |
| 10 | `client/src/components/HopHuyDon.jsx` | ô chọn trong nhánh gửi duyệt + gửi `nguoi_duyet` + chữ (§9 câu 2) | 10 |
| 11 | `client/src/pages/Kho/guiPhieu.jsx` (MỚI) | `useGuiPhieu()` — gửi kèm `hoi_nguoi_duyet`, nhận 409 → `HopGuiDuyet` loại `phieu_kho` → gửi lại. MỘT chỗ cho 4 màn · `duyetDuocPhieu(p, user)` — MỘT vị từ cho nút ở Xem phiếu và số trên tab | 30 |
| 12 | `pages/Kho/PhaChe.jsx` · `DatHang.jsx` · `PhatSinh.jsx` · `TheNguyenLieu.jsx` | đổi `api.post(...)` sang `guiPhieu(...)` + vẽ hộp | 4×4 |
| 13 | `pages/Kho/XemPhieu.jsx` (chỉ khối nút Duyệt, `:265–271` — KHÔNG đụng phần in) · `pages/Kho/index.jsx:96` | điều kiện nút + chữ "Chờ <tên> duyệt" · số tab | 5 |
| 14 | `client/dist/**` | build | — |
| 15 | `cong_cu/thu_QUYENTHEM2.js` (MỚI) | bài thử HTTP thật (khuôn `thu_QUYENTHEM1.js`) — §6 | ~350 |
| 16 | bài cũ (LUAT 6.7–6.8) | `thu_QUYENTHEM1.js:647` danh sách trắng `LOAI_CHON` (vẫn so BẰNG) · bài Kho cũ có ca "nhân viên tạo → QUẢN LÝ duyệt" qua HTTP (`thu_KHO2a/2b/2c`, `thu_KHOGON1/2`, `thu_VIECDUYET1` — 53 chỗ gọi `/phieu/:id/duyet\|tu-choi`): thân tạo thêm `nguoi_duyet: '<quản lý đó>'`. Số chỗ thật đo sau khi vá. Ghi `SỐ CA` | 15–30 |
| 17 | `viec/QUYEN-THEM-2/dot_bien.py` | đột biến §7 | ~90 |

**Mã chạy thật ≈ 115 dòng** (máy chủ ~65, màn ~50). Bài thử + đột biến ≈ 470. Tổng ≈ 600 → sát ngưỡng phiếu. Mình **đề xuất KHÔNG tách**: phần mã thật
nhỏ; hai loại dùng chung `LOAI_CHON` / `chonNguoiDuyet` / CHON, tách ra thì hai PR cùng sửa một chỗ.

## 6. Ca thử (`cong_cu/thu_QUYENTHEM2.js`) — ánh xạ 1-1 nghiệm thu + bảng tình huống

Vai thử: chủ quán `chu` · quản lý `ha` (được chọn) · quản lý `minh` (không được chọn) · nhân viên `lan` · nhân viên `nv2` · quản lý `khoa` (đã khoá).

**N1 — "Máy chủ: 2 loại vào LOAI_CHON"**
- N1a `LOAI_CHON` có ĐÚNG 5 loại (so bằng). N1b `GET /viec/nguoi-duyet?loai=phieu_kho` (vai `lan`) → chủ quán đứng đầu + `ha` + `minh`, không có `lan`, `khoa`, `nv2`.
- N1c `…?loai=huy_hoan_ngoai_may` khi Cài đặt "Quản lý hoặc chủ quán" → chủ quán + quản lý có quyền Huỷ đơn. Quản lý bị tắt "Huỷ đơn" → KHÔNG có.
- N1d vai KHÔNG có quyền Huỷ đơn gọi `…?loai=huy_hoan_ngoai_may` → `[]` (soát bảo mật).

**N2 — "xin không chọn → mặc định chủ quán"** (mỗi cửa một ca — K4: gom về hàm chung thì mỗi CHỖ GỌI là chỗ vá riêng)
- N2a PX · N2b DH · N2c PS (từ màn Phát sinh) · N2d PS (từ thẻ nguyên liệu — cùng cửa, thân khác): `lan` tạo không `nguoi_duyet`, không cờ hỏi →
  cột = chủ quán; `ha` + `minh` gọi duyệt → 403 `NGUOI_DUYET_KHAC`; chủ quán duyệt → 200.
- N2e Huỷ đơn: `lan` xin không `nguoi_duyet` → cột = chủ quán; `ha` (Cài đặt cho quản lý) duyệt → 403; chủ quán → 200 (đơn huỷ, sổ hoàn có dòng).
- N2f Màn mới (`hoi_nguoi_duyet: 1`, không `nguoi_duyet`) mà phiếu sẽ chờ duyệt → 409 `CAN_CHON_NGUOI_DUYET`, **không có phiếu nào được tạo**
  (đếm `kho_phieu`, `kho_phieu_dong`, diễn biến), `ma_gui` chưa bị giữ → gửi lại cùng `ma_gui` + `nguoi_duyet: 'ha'` → 200, cột = `ha`.

**N3 — "chọn người không đủ quyền → 400, không tạo yêu cầu"** (bảng tình huống dòng 2) — cho phiếu (3 cửa) và huỷ đơn
- `nguoi_duyet` = `nv2` (nhân viên) · `khoa` (đã khoá) · `khong_co` (không tồn tại) · `lan` (chính mình) → 400 `NGUOI_DUYET_SAI`. Đếm `kho_phieu` /
  `pos_yeu_cau` KHÔNG tăng.
- Cài đặt Phiếu kho "Chỉ chủ quán" mà chọn `ha` → 400 (`nguoiDuyetChon` không liệt kê quản lý).
- N3b DH VƯỢT hạn mức (§9 câu 3): `lan` tạo kèm `nguoi_duyet: 'ha'` → 400, không phiếu · kèm `hoi_nguoi_duyet: 1` → KHÔNG 409, tạo được, cột = chủ quán.

**N4 — "người khác duyệt → 403"** (bảng tình huống dòng 1)
- N4a Phiếu gửi `ha`: `minh` gọi thẳng `POST /kho/phieu/:id/duyet` → 403 `NGUOI_DUYET_KHAC`, phiếu vẫn `cho_duyet`, kho không đổi (đếm lô / dòng xuất).
- N4b cùng phiếu, `minh` gọi `/tu-choi` → 403, phiếu vẫn chờ.
- N4c `minh`: `GET /viec/hop` không có phiếu · `GET /viec/tom-tat` `phieu_ids` không có id (→ không chuông, không tin đẩy).
- N4d `ha`: thấy trong hộp (`duoc_duyet: true`), `tom-tat` có id, duyệt → 200 (kho ghi lô).
- N4e Huỷ đơn gửi `ha`: `minh` `POST /viec/yeu-cau/:id/duyet` (PIN duyệt đúng) → 403, đơn KHÔNG huỷ · `/tu-choi` → 403 · hộp / tóm tắt của `minh` không có.
- N4f Huỷ đơn gửi `ha`: `ha` duyệt (PIN duyệt) → đơn huỷ, sổ hoàn đúng số.
- N4g Tin đẩy: `nhanDuoc` của máy `minh` với sự kiện `pk:<id>` → false; máy `ha`, máy chủ quán → true (gọi thẳng hàm quét với `tomTat` thật).

**N5 — "đột biến từng vế bắt được"** → §7 (người được chọn / chủ quán / người khác / không chọn / NULL cũ).

**K5 — luồng hợp lệ phải KHÔNG bị chặn / KHÔNG đổi**
- K5-1 Chủ quán duyệt + từ chối phiếu gửi `ha` → 200 · duyệt huỷ đơn gửi `ha` → 200.
- K5-2 Quản lý tạo PX / DH trong hạn mức / PS (Cài đặt cho quản lý) **kèm `hoi_nguoi_duyet: 1`** → 200, `da_duyet`, KHÔNG 409, cột NULL.
  Nhân viên có ô "xuất không cần duyệt" tạo PX / PS kèm cờ hỏi → 200, `da_duyet`. Chủ quán tạo cả 3 loại → tự duyệt. Phiếu nhận → tự duyệt.
- K5-3 Phiếu / yêu cầu CŨ (chèn thẳng, cột NULL): `ha`, `minh` đều thấy trong hộp + duyệt được như hôm nay (bảng tình huống dòng 4).
- K5-4 Quản lý `khoa` được chọn rồi bị khoá → chủ quán vẫn thấy trong hộp + duyệt được — làm cho CẢ phiếu kho LẪN yêu cầu huỷ đơn (bảng tình huống dòng 3).
- K5-4b PX gửi `ha` mà kho đã hết lúc duyệt: `minh` → 403 `NGUOI_DUYET_KHAC` (không lộ chuyện thiếu kho) · `ha` → 409 thiếu kho như cũ.
- K5-4c Khôi phục tệp sao lưu CŨ (bảng `kho_phieu` không có cột mới) qua đường khôi phục có sẵn → phiếu chờ có cột NULL, quản lý duyệt được. Nếu dựng
  tệp sao lưu trong bài thử quá nặng → ghi CHƯA KIỂM, không đếm là phép.
- K5-5 In gift / Chỉnh ví / Huỷ gift card: bài `thu_QUYENTHEM1.js` xanh nguyên (chỉ sửa dòng 647) + một ca nhỏ ở bài mới: xin Chỉnh ví gửi `ha`, `minh` 403.
- K5-6 DH vượt hạn mức: `ha` 403 `CAN_CHU_QUAN` như cũ, chủ quán duyệt được (theo §9 câu 3).
- K5-7 Người tạo không tự duyệt phiếu của mình → 403 `TU_DUYET` như cũ, kể cả khi người tạo là quản lý được chọn của chính phiếu khác.
- K5-8 Huỷ đơn: người tự huỷ được (chủ quán PIN · quản lý PIN duyệt) → huỷ thẳng, KHÔNG tạo yêu cầu (bài `thu_HUYLIEN2.js` xanh nguyên).
  Lý do / hoàn ngoài máy / đồ đã pha sai → đúng mã lỗi cũ.
- K5-9 Sửa phiếu (chủ quán) phiếu PX đang chờ gửi `ha` → phiếu mới tự duyệt, phiếu cũ huỷ (không hỏi).

**Hai người cùng bấm** (đường duyệt — K3 tiền / kho): `ha` và chủ quán cùng duyệt một phiếu → đúng một lần ghi kho, người sau 409 `PHIEU_DA_XU_LY`.
`minh` và `ha` cùng bấm → `minh` 403 (vị từ trong CÂU KHOÁ, không chỉ ở bước đọc trước).

**Màn (đọc tĩnh JSX — thao tác tay ghi ở `trang_thai.md`):** `HopHuyDon` gửi `nguoi_duyet` và vẽ `oChonNguoiDuyet` chỉ ở nhánh gửi duyệt · 4 màn đi qua
`guiPhieu` (không còn `api.post('/kho/phieu-xuat|phieu-dat|phieu-phat-sinh'` trần) · nút Duyệt ở `XemPhieu` có điều kiện `duyetDuocPhieu` · build `dist` khớp `src`.

**Đỏ trên gốc:** chạy `thu_QUYENTHEM2.js` trên code chưa vá (2a58ef9) → đỏ (ghi `bang_chung_do.txt` + `SỐ CA`). Bài cũ sửa (mục 16) cũng chạy
bản mới trên gốc → đỏ (LUAT 6.8–6.9).

**Bản mẫu:** `bash ban_mau_pos/chay_thu.sh` ≥ 186 đạt · 0 hỏng (số phép tăng thêm các ca mới).

## 7. Đột biến (`dot_bien.py`) — mỗi vế một đột biến, có đối chứng
- `BV-PK-CHON-DUYET` gỡ CHON khỏi câu khoá `duyetPhieu` (giữ kiểm sớm) → N4a + "cùng bấm" bắt (K4: câu khoá là chỗ thật).
- `BV-PK-CHON-TUCHOI` gỡ CHON khỏi câu khoá `tuChoiPhieu` → N4b.
- `VS-CHON-CHU` bỏ vế chủ quán (`? = 'owner'`) → K5-1, K5-4.
- `VS-CHON-NGUOI` bỏ vế người được chọn → N4d, N4f.
- `VS-CHON-NULL` bỏ vế `IS NULL` → K5-3.
- `BV-PK-MACDINH` không chọn → để NULL thay vì chủ quán → N2a–d.
- `BV-PK-KIEM` ghi thẳng `nguoi_duyet` thân gửi, không qua `chonNguoiDuyet` → N3.
- `BV-PK-GAN` `kemDienBien` bỏ gắn người duyệt → N2a–d (mỗi cửa một ca vẫn giữ: chứng minh cả 4 cửa đi qua `kemDienBien`).
- `VS-PK-HOI-LUON` hỏi cả khi phiếu tự duyệt → K5-2.
- `BV-PK-HOI` bỏ nhánh hỏi (có cờ vẫn lặng lẽ gán chủ quán) → N2f.
- `BV-PK-HOP` `dsChoDuyet` bỏ lọc → N4c.
- `VS-PK-DH-CHU` DH vượt hạn mức nhận quản lý → N3b (ca LÚC TẠO, không chỉ lúc duyệt — `dhCanChuQuan` lúc duyệt sẽ che đột biến này).
- `BV-HUY-CHON` `xinHuy` không ghi cột → N4e. `BV-HUY-KIEM` `xinHuy` không kiểm người chọn → N3 (huỷ).
- `BV-LOAI-CHON` `LOAI_CHON` thiếu 2 loại → N1a–c. `BV-NGUOIDUYET-QUYEN` bỏ chặn quyền Huỷ đơn ở `GET /nguoi-duyet` → N1d.
- `BV-UI-HUY` hộp Huỷ không gửi `nguoi_duyet` · `BV-UI-PK` một màn dùng lại `api.post` trần · `BV-UI-NUT` bỏ điều kiện `duyetDuocPhieu` → ca đọc tĩnh.

## 8. Việc song song (LUAT §9.3)
- **KHO-IN-2** sửa `XemPhieu.jsx` (phần in) → mình chỉ sửa khối nút Duyệt (`:265–271`). Có thể đụng nhau khi ghép — ghi để chat xếp thứ tự gộp.
- **Số bước nâng cấp:** main có tới `103_quyen_them.js` (`102` trống). Mình CHƯA rà được các nhánh `viec/*` đang mở: người gác chặn `git ls-remote` và `gh`.
  Lúc làm, mình chọn số kế tiếp chưa có trên main, ghi Phát hiện để chat kiểm trùng khi gộp.
- TIEN-THUA-2, CT-1b, SUA-TIEN-1, MANKHACH-3, BAN-SAO-1: không đụng màn bán hàng / màn khách. `HopHuyDon.jsx` là hộp của Lịch sử đơn (Orders) — chat
  kiểm giúp có việc nào đang sửa file này không.

## 9. Câu hỏi cho chủ quán (mỗi câu có đề xuất — bạn chỉ cần "đồng ý" hoặc sửa)

1. **Bản mẫu chưa có nhánh "gửi duyệt huỷ".** Phiếu bảo sửa bản mẫu trước. Nhưng bản mẫu hôm nay KHÔNG có nhánh "Huỷ — đã hoàn tiền ngoài máy / Gửi chủ quán duyệt"
   (HUY-LIEN-2 làm ở mã thật mà chưa đưa vào bản mẫu). Không có chỗ nào để gắn ô chọn người.
   **Đề xuất:** thêm vào bản mẫu MỘT đơn giao khách chưa tài khoản (nhân viên xem). Nhánh gửi duyệt chép đúng hành vi mã thật đang chạy (lý do, chọn cách đã
   hoàn, "Đã gửi, chờ duyệt (còn n phút)"), cộng ô "Gửi ai duyệt" mới. Kèm ca thử ở `thu/thu_hd.js`. Phần chép không đổi hành vi nào của quầy — chỉ làm bản vẽ
   khớp mã thật.
2. **Chữ "chủ quán" trong hộp Huỷ đơn.** Nay người duyệt có thể là quản lý, nên ba chỗ chữ sẽ sai. Đó là: dòng giải thích "…— chủ quán duyệt huỷ … bấm "Gửi chủ quán duyệt"",
   nút "Gửi chủ quán duyệt", và thông báo "Đã gửi chủ quán duyệt huỷ đơn …".
   **Đề xuất (như ảnh ②):** "…— cần người duyệt huỷ. Chọn cách đã hoàn cho khách, chọn người duyệt rồi bấm "Gửi duyệt"…" · nút **"Gửi duyệt"** ·
   thông báo "Đã gửi <tên> duyệt huỷ đơn …". Mọi chữ khác giữ nguyên.
3. **Đơn đặt hàng VƯỢT hạn mức** — luật cũ: chỉ chủ quán duyệt.
   **Đề xuất:** loại phiếu này không hỏi ai, gửi thẳng chủ quán. Gửi kèm tên một quản lý → 400 "Đơn vượt hạn mức — chỉ chủ quán duyệt". Hạn mức đổi
   SAU lúc gửi thì luật cũ quyết lúc duyệt như hôm nay (chủ quán luôn duyệt được).

4. **Quản lý KHÔNG được chọn vẫn tự huỷ thẳng được** (soát kế hoạch phát hiện). Khi Cài đặt việc › Huỷ đơn giao khách chưa tài khoản = "Quản lý
   hoặc chủ quán", mọi quản lý tự huỷ đơn bằng PIN duyệt của mình (`giaoHang.js:451–452`). Vậy nhân viên gửi Hà duyệt, nhưng Minh mở đơn vẫn tự huỷ được;
   yêu cầu chờ khi đó tự đóng (`viec/duLieu.js:376`). QUYEN-THEM-1 cũng để Chỉnh ví làm thẳng như vậy.
   **Đề xuất:** giữ như hôm nay. Người được Cài đặt cho tự làm thì vẫn tự làm. "Đích danh" chỉ quyết AI THẤY và AI DUYỆT yêu cầu nhân viên gửi.
   Muốn chặn hẳn thì đặt Cài đặt việc loại này về "Chỉ chủ quán" (mặc định hôm nay).
   Phiếu kho không có đường vòng này: không có cửa nào cho quản lý khác "tự làm" một phiếu chờ (chỉ chủ quán huỷ / sửa).

## 10. Thử tay trên điện thoại (sau khi làm)
1. Đăng nhập nhân viên → Kho › Pha chế → ghi phiếu xuất → hộp "Gửi ai duyệt" → chọn một quản lý → Gửi. Đăng nhập quản lý KHÁC: mục Việc không có phiếu,
   Kho › Phiếu mở phiếu thấy "Chờ <tên> duyệt", không có nút Duyệt. Quản lý được chọn: chuông kêu, duyệt được.
2. Nhân viên → Lịch sử đơn → đơn giao khách chưa tài khoản → Huỷ → chọn lý do + cách đã hoàn → ô "Gửi ai duyệt" → Gửi duyệt → người được chọn thấy trong Cần duyệt.
3. Chủ quán: thấy và duyệt được cả hai việc dù gửi cho quản lý.

## 11. Lượt 3 — chủ quán chốt 26.12 (F2A PIN duyệt phiếu kho · F2B thẻ "… nhờ … duyệt")
Đọc code lượt này: cửa duyệt phiếu kho máy chủ DUY NHẤT `server/kho/duong.js` `POST /phieu/:id/duyet` → `kho/duLieu.js` `duyetPhieu` (grep
`duyetPhieu\|SET trang_thai = 'da_duyet'` trong `server/`: chỉ chỗ này đổi phiếu chờ → đã duyệt; tạo phiếu tự duyệt ghi thẳng `da_duyet` lúc INSERT, không qua cửa duyệt).
Hai nút gọi cửa đó: `pages/Viec/HopDuyet.jsx` (thẻ Cần duyệt) và `pages/Kho/XemPhieu.jsx` (trong phiếu). Hàm PIN có sẵn: `utils/xacNhanDuyet.js`
`xacNhanNguoiDuyet` (chủ quán `pin` → PIN chủ quán; quản lý `pin_duyet` → PIN duyệt, bộ đếm `giuLuot` 5 lần / 15 phút); hộp `components/HoiPin.jsx`
(`matKhau` = PIN duyệt, CAN_DAT_PIN_DUYET → tự chuyển sang "Đặt PIN duyệt" ngay trong ô — đúng "chỉ rõ chỗ đặt"; chủ quán chưa có PIN → lời "đặt ở Cài đặt → Hạng thành viên").

**F2A máy chủ** — A: kiểm PIN trong `duyetPhieu` (trong giao dịch) — sai: bộ đếm phải ghi NGOÀI giao dịch (`xacNhanDuyet.js` dặn), rollback mất lượt đếm.
B (chọn): middleware `pinDuyet` trên route, khuôn `/viec/yeu-cau/:id/duyet`: `kiemTruocDuyet` (đọc, ngoài giao dịch — sai quyền / đã xử lý / người tạo / gửi người
khác / ĐH vượt hạn mức báo TRƯỚC, không tốn lượt gõ) → `xacNhanNguoiDuyet` → giao dịch cũ (duyetPhieu kiểm lại). `kiemTruocDuyet` dùng LẠI `viSaoKhongDoi`,
`guiNguoiKhac` và phép ĐH tách thành `chanDhVuot` (duyetPhieu gọi cùng hàm) — không viết vị từ thứ hai. ~20 dòng / 2 file. Từ chối, tạo phiếu: không đổi.
**F2A màn** — A: chép hộp PIN vào hai màn. B (chọn): một thành phần `pages/Kho/HoiPinDuyet.jsx` bọc `HoiPin` (tiêu đề "Duyệt phiếu PS-… — gõ PIN …",
gửi `{ pin }` / `{ pin_duyet }`), hai nút mở nó. ~25 dòng / 3 file.
**F2B** — A: màn tự tra tên (không có danh sách người cho mọi vai). B (chọn): `/viec/hop` trả kèm `ten_gui`, `ten_chon` (tên hiển thị, rỗng → tên đăng nhập) cho
phiếu kho + yêu cầu huỷ đơn có người được chọn; màn: hàm thuần `dongNho(x, nguoi)` → "Lan nhờ bạn duyệt" / "Lan nhờ Quản lý Hà duyệt" / null (dữ liệu cũ không
chọn ai → dòng cũ "lan tạo / xin lúc …" giữ nguyên). ~15 dòng / 3 file.

**Ca thử** (bài MỚI `cong_cu/thu_QUYENTHEM2_pin.js` — `thu_QUYENTHEM2.js` đã ~490 dòng; tách theo việc):
- F1 ha (được chọn) duyệt không PIN → 400, phiếu chờ, tồn không đổi · F2 sai PIN → 400 PIN_DUYET_SAI, như trên · F3 đúng PIN → 200, đã duyệt, tồn trừ.
- F4 chủ quán không PIN / sai PIN → từ chối, phiếu chờ · F5 chủ quán đúng PIN chủ quán → 200 · F5b chủ quán gửi `pin_duyet` thay `pin` → từ chối.
- F6 quản lý chưa đặt PIN duyệt → 403 CAN_DAT_PIN_DUYET (lời chỉ cách đặt), phiếu chờ · F7 sai 5 lần → lần 6 (kể cả đúng) 429 QUA_NHIEU_LAN.
- F8 kiểm TRƯỚC PIN: minh (không được chọn) + PIN sai nhiều lần → luôn 403 NGUOI_DUYET_KHAC, rồi minh duyệt phiếu gửi minh bằng PIN đúng → 200 (không tốn lượt).
- F9 phiếu đã duyệt / người tạo tự bấm / ĐH vượt hạn mức (quản lý) — không PIN → 409 / 403 TU_DUYET / 403 CAN_CHU_QUAN (trước PIN).
- F10 hai người cùng bấm (ha + chủ quán, PIN đúng) → đúng MỘT lần ghi đã duyệt, tồn trừ một lần.
- K5: phiếu tự duyệt lúc tạo (quản lý PS / PX) không bị hỏi PIN · từ chối không PIN → 200 · phiếu cũ (`nguoi_duyet_chon` NULL) duyệt được có PIN, không PIN → 400.
- B1 `/viec/hop` (ha): phiếu + yêu cầu huỷ gửi ha có `ten_gui` "Lan", `ten_chon` "Quản lý Hà" · B2 người gửi không tên hiển thị (NULL / rỗng) → tên đăng nhập ·
  B3 phiếu cũ không chọn → không có `ten_gui`.
- UI1 `dongNho`: gửi mình → "Lan nhờ bạn duyệt" · chủ quán xem gửi Hà → "Lan nhờ Quản lý Hà duyệt" · không chọn → null.
- UI2 `HoiPinDuyet` (dựng thật): quản lý → HoiPin `matKhau`, gửi `/kho/phieu/7/duyet` `{ pin_duyet }`; chủ quán → `{ pin }`; lỗi khác PIN → loiKhac.
- UI3 HopDuyet + XemPhieu: nút Duyệt mở HoiPinDuyet (không gọi `/duyet` trần) · HopDuyet vẽ `dongNho`.
- Bài cũ gọi cửa duyệt phiếu kho phải gửi PIN (KHO2a, KHO2b, KHO2c, KHOGON1, KHOGON2, LAMLAI1, VIECDUYET1, QUYENTHEM2): hành vi đổi theo chủ quán duyệt → bài
  sửa thường (LUAT §6.8); bài nào bản mới vẫn xanh trên gốc thì thêm MỘT ca đỏ "duyệt không PIN → bị từ chối" (§6.9).
**Đột biến**: BV-PIN-ROUTE (gỡ middleware) · VS-PIN-BO-QUA (bỏ qua kết quả PIN) · VS-PIN-SAU-GHI (PIN kiểm sau giao dịch) · BV-PIN-TRUOC (bỏ kiemTruocDuyet → F8) ·
VS-PIN-CHU-TRUONG (chủ quán đọc `pin_duyet`) · BV-UI-HOP-PIN, BV-UI-XEM-PIN (nút gọi thẳng) · VS-UI-PIN-TRUONG (gửi sai trường) · BV-TEN-GUI, VS-TEN-RONG, VS-NHO-BAN.
