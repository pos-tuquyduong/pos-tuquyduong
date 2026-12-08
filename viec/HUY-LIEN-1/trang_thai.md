# HUY-LIEN-1 (đợt A) — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/HUY-LIEN-1`; cây sạch; `git fetch origin viec/HUY-LIEN-1` → HEAD `0bd4400` = FETCH_HEAD `0bd4400` (không kéo).
- `git log --oneline -3` lúc mở phiên:
  ```
  0bd4400 PHIEU: HUY-LIEN-1 đợt A — gõ lý do là nút Huỷ đơn sáng (tự chọn Khác)
  f17fa62 Merge pull request #194 from pos-tuquyduong/viec/WALLET-2
  5b43c06 WALLET-2: chat ban 48 — HEAD DA KIEM a92bcc6c
  ```

## Đã làm
1. **Bản mẫu trước** (chủ quán "ok A"): `ban_mau_pos/ban_mau_pos.html` — hàm `goGhiHuy(v)` cạnh `moHuyDon`; ô `#ghi-them-huy` `oninput="goGhiHuy(this.value)"`;
   chữ gợi ý ba nhánh. Chưa chọn ô nào + gõ chữ (bỏ khoảng trắng còn ≥ 1 ký tự) → `S.lyDoHuy='khac'`, vẽ lại, trả con trỏ về cuối chữ; mọi
   trường hợp khác chỉ bật / tắt nút (không vẽ lại — giữ như cũ). `huyDuoc` không đổi (một vị từ cho nút + `xacNhanHuyDon`).
   `ban_mau_pos/thu/thu_hd.js` +9 phép (gõ = chạy ĐÚNG chuỗi `oninput` đang vẽ ra, KHÔNG tự vẽ lại; phần tử giả có `focus` / `setSelectionRange`
   ghi lại lần gọi). `DAC_TA.md` +1 dòng. `bash ban_mau_pos/chay_thu.sh`: **233 đạt · 0 hỏng** (gốc 224 — số phép tăng).
   Vòng sửa 1: bỏ `if(o.focus)` (code chỉ để chiều DOM giả), thoát dấu `"` trong `value` của ô (cùng cách `:356` ô mã KM).
2. `client/src/components/HopHuyDon.jsx` — `onChange`: `setGhiThem(v); if (!ma && v.trim()) setMa('khac');` + chữ gợi ý ba nhánh.
   `du` (vị từ duy nhất) không đổi: nút `disabled={!du || dangGui}` và `huy()` `if (!du || dangGui) return;` (A2). Máy chủ không đổi.
3. `cong_cu/thu_HUYLIEN1.js` (16 ca) — dựng HopHuyDon THẬT bằng esbuild (khung hook tối giản rút từ `thu_HANCHO1.js`), `ordersApi` giả ghi lại
   thân lệnh huỷ. Đăng ký ở `kiem_tra_truoc_khi_giao.js` (sau `thu_NHANRO1.js`).
4. `client/dist` build lại.
5. Thử bản mẫu trên Chromium thật (script nháp, không trong kho): gõ "đang test" liền một mạch → `lyDoHuy=khac`, ô vẫn giữ con trỏ, chữ đủ
   "đang test", nút sáng; Backspace hết → vẫn `khac`, nút mờ.

## Nghiệm thu — từng mục, kèm bằng chứng
| Mục | Bằng chứng |
|---|---|
| A1 gõ khi chưa chọn → "Khác" sáng + nút sáng | thu_HUYLIEN1 H2a–H2d; thu_hd "gõ 'đang test'…" ×2 |
| A1 đã chọn "Bấm nhầm" → chỉ ghi thêm | thu_HUYLIEN1 H3a–H3b; thu_hd "đã chọn 'Bấm nhầm'…", "huỷ → lý do 'Bấm nhầm · khách gọi lại'" |
| A1 chỉ khoảng trắng → không tự chọn | thu_HUYLIEN1 H4a–H4c; thu_hd "chỉ gõ khoảng trắng…" |
| A1 xoá chữ → giữ "Khác", nút mờ | thu_HUYLIEN1 H5a–H5c; thu_hd "xoá hết chữ…" |
| A1 chữ gợi ý | thu_HUYLIEN1 H1; thu_hd "chưa chọn lý do → gợi ý…" |
| A2 một vị từ; máy chủ không đổi | thu_HUYLIEN1 H6 (tĩnh) + H4c/H5c (gọi thẳng onClick bỏ qua disabled → không gửi); đột biến VS-NUT-VI-TU-RIENG, VS-GUI-VI-TU-RIENG; `git diff f17fa62e -- server` rỗng; thu_HUY1.js C1–C4 (trong npm test) |
| A3 bản mẫu trước + chay_thu.sh + DAC_TA | 233 đạt · 0 hỏng (224 → 233); commit bản mẫu 40739503 trước commit mã thật 19d58c7d; DAC_TA.md dòng HUY-LIEN-1 |
| A4 bài đỏ trên gốc + đột biến + npm test, build, --day-du, /ra-soat, cong.js | bang_chung_do.txt; đột biến 16/16 BẮT; build: mục "Kiểm"; npm test --day-du: mục "Kiểm"; /ra-soat: mục "Soát"; cong.js: mục "Cổng" |
| A5 thử tay | chủ quán — xem mục Thử tay |

## Chỗ vá → đột biến (`python3 viec/HUY-LIEN-1/dot_bien.py`)
| Chỗ vá | Đột biến |
|---|---|
| HopHuyDon onChange tự chọn | BV-TU-CHON-KHAC · VS-TU-CHON-DE-LY-DO · VS-KHONG-CAT-TRANG · VS-XOA-CHU-BO-KHAC · VS-TU-CHON-SAI-MA |
| HopHuyDon một vị từ (A2) | VS-NUT-VI-TU-RIENG · VS-GUI-VI-TU-RIENG |
| HopHuyDon chữ gợi ý | BV-CHU-GOI-Y |
| bản mẫu goGhiHuy | BV-MAU-TU-CHON · VS-MAU-DE-LY-DO · VS-MAU-KHONG-CAT-TRANG · VS-MAU-KHONG-VE-LAI · BV-MAU-NUT-TAT · BV-MAU-CON-TRO (vòng sửa 1) |
| bản mẫu thoát dấu " (vòng sửa 1) | BV-MAU-THOAT-NGOAC |
| bản mẫu chữ gợi ý | BV-MAU-GOI-Y |

Kết quả: ĐỐI CHỨNG thu_hd 22 · 0 XANH, thu_HUYLIEN1 16 · 0 XANH; **TỔNG: 16 đột biến · BẮT 16 · SỐNG 0 · HỎNG 0 · LẠC 0**
(lần đầu BV-MAU-TU-CHON LẠC — chuỗi thay của mình làm bài bản mẫu sập; đổi thành `if(false){ ve();` → BẮT).

## Thử tay (A5 — chủ quán, trên điện thoại)
1. Lịch sử đơn → mở một đơn thử đã thu → **Huỷ đơn**.
2. Không bấm ô lý do nào, gõ "đang test" vào ô → ô **Khác** sáng đỏ nhạt, nút **Huỷ đơn** sáng. (Bấm "Không huỷ" nếu không muốn huỷ thật.)
3. Mở lại, bấm "Bấm nhầm" rồi gõ chữ → vẫn "Bấm nhầm" sáng.

## Phát hiện
- (Bản trước ghi SAI ở đây rằng `Kho/PhatSinh.jsx` / `Kho/TheNguyenLieu.jsx` cùng khuôn — soát lần 1 chỉ ra: PhatSinh chọn sự cố ở bước 1 (`:56`),
  ô ghi chú chỉ hiện ở bước 4 (`:92`); TheNguyenLieu chọn sẵn `'hong'` (`:160`). Không có việc gì cho chủ quán quyết.)
- `cong_cu/thu_HUYLIEN1.js` chép khung chạy hook tối giản lần thứ 6 (đã có ở thu_GIAO3, thu_HANCHO1, thu_KHOSUALOAT2, thu_TOPPING2, thu_VOUCHER2) —
  nên tách một module dùng chung trong `cong_cu/gia_lap/`, việc sau. Bài 199 dòng, vượt ngân sách thử ~120.
- HopXinIn.jsx: lý do mặc định chọn sẵn ('mat_phieu') → gõ chữ là ghi thêm, nút đã sáng — đúng như phiếu, không đổi.
- Bản mẫu: `value="${S.ghiThemHuy}"` không thoát dấu `"` (có từ trước) — goGhiHuy vẽ lại ngay phím đầu nên dễ gặp hơn → đã sửa ở vòng 1.
- `CLAUDE.md` §3 và §9 ghi "186 phép của bản mẫu" — thực tế gốc đã 224 (nay 231). CLAUDE.md máy không sửa.

## Soát lần 1 (/ra-soat, agent độc lập) — chép nguyên văn

KHÔNG ĐẠT. Phần code đúng; chỗ hỏng nằm ở hồ sơ và một nhánh của bản mẫu chưa có bài thử khoá. Toàn lỗi nhẹ, không đụng tiền, điểm, ví hay bảo mật, nên làm luôn vòng sửa theo LUAT_XAY_APP §6.5.

Tôi đã tự chạy những lệnh sau, kho vẫn sạch (`git status` rỗng):
- `node cong_cu/thu_HUYLIEN1.js`: 16 đạt · 0 hỏng.
- `dot_bien.py --cay-goc 0bd4400` (bài mới chạy trên cây gốc): đỏ, 10 đạt · 6 hỏng (H1, H2b, H2c, H2d, H5a, H5b).
- `dot_bien.py` (đột biến): đối chứng xanh 16·0 và 20·0; 14 đột biến BẮT 14 · SỐNG 0 · LẠC 0.
- `bash ban_mau_pos/chay_thu.sh`: 231 đạt · 0 hỏng.
- Build lại client ra thư mục nháp: ra đúng `index-CkPzxW_y.js`, trùng bản dist đã commit.
- `git diff --stat f17fa62e HEAD -- server`: rỗng.

```
ĐẠT / KHÔNG ĐẠT:  KHÔNG ĐẠT

LỖI TÌM ĐƯỢC:
1. viec/HUY-LIEN-1/trang_thai.md:57–58 và ke_hoach.md:41 — Phát hiện SAI. Hồ sơ ghi PhatSinh.jsx:92–95 và
   TheNguyenLieu.jsx:212–216 "cùng khuôn: gõ ghi chú khi chưa chọn sự cố không tự chọn Khác". Code thật không có
   trạng thái đó. PhatSinh chọn sự cố ở bước 1 (PhatSinh.jsx:56, nút gọi chonSuCo), ô ghi chú chỉ hiện ở bước 4
   (:92). TheNguyenLieu chọn sẵn su_co 'hong' (TheNguyenLieu.jsx:160, :172). Hồ sơ đưa cho chủ quán một việc không
   tồn tại để quyết. — K1 (giống chữ khi grep ≠ cùng khuôn lỗi).
2. viec/HUY-LIEN-1/trang_thai.md:36 — A4 ghi "phần còn lại ghi bên dưới" nhưng bên dưới không có dòng nào về
   kết quả npm test, --day-du hay build (grep "npm test|day-du" chỉ ra :34 và :36). Hồ sơ hứa mà không có
   bằng chứng; cũng chưa có mục CHƯA KIỂM. — K1 / K6.
3. ban_mau_pos/ban_mau_pos.html:530 — nhánh trả con trỏ (`o.focus(); o.setSelectionRange(...)`) không phép nào
   khoá. Phần tử giả ở thu_hd.js:3 không có hàm focus, nên `if(o.focus)` luôn bỏ qua nhánh này. Đột biến gỡ hai
   lệnh đó chắc chắn SỐNG (suy từ code, tôi chưa chạy đột biến này). trang_thai.md:23–24 chỉ dựa vào "script nháp,
   không trong kho" mà vẫn trình bày như đã kiểm. Đây đúng là thứ phương án B ở ke_hoach.md:11 loại vì "mất con
   trỏ". Phải ghi CHƯA KIỂM, hoặc cho phần tử giả có focus/setSelectionRange ghi lại lần gọi rồi thêm phép. — K3.
4. client/src/components/HopHuyDon.jsx:1 — chú thích "dùng ở chi tiết Lịch sử đơn và thẻ Đơn App" đã cũ. Component
   chỉ được dựng ở Orders.jsx:842 (mở từ :732 và :185); ThanhDonApp.jsx không có lệnh huỷ. ke_hoach.md:40 đã nhận
   ra điều này, vậy mà vẫn sửa khối đầu file (thêm dòng 3) mà không sửa dòng 1. — K1 (TU-CHAY-6: chú thích cũng
   là khẳng định).
5. ban_mau_pos/ban_mau_pos.html:536 — `value="${S.ghiThemHuy}"` không thoát dấu ", trong khi cùng file đã có cách
   thoát ở :356 (`.replace(/"/g,'&quot;')`). Lỗi có từ trước, nhưng goGhiHuy (:530) vẽ lại ngay ở phím đầu tiên,
   nên giờ dễ gặp hơn: dán chữ có dấu " khi chưa chọn ô nào thì mất phần chữ sau dấu đó. Chỉ ảnh hưởng bản mẫu;
   trang_thai.md:60 đã ghi Phát hiện. Nhẹ. — K4 (cùng file có cách đúng mà không dùng).

NGHI NGỜ:
- HopHuyDon.jsx:25 — tải danh sách lý do lỗi thì dsLyDo = [], không có ô nào. Gõ chữ vẫn chọn ngầm ma='khac'
  (:62), nút Huỷ sáng, gửi đi máy chủ nhận (orders.js:1787). Trước bản vá thì không huỷ được. Luồng mới này chưa
  được liệt kê ở K5 (ke_hoach.md:45–46), chưa có ca thử, và chữ gợi ý "chọn ô trên" lại trỏ tới ô không có.
  Có lẽ chấp nhận được, nhưng chưa ai xét tới.
- Bản mẫu :530 — ve() vẽ lại cả ô nhập ngay giữa lúc bàn phím điện thoại đang ghép chữ Việt, có thể làm hỏng
  phím đầu. Chỉ ở bản mẫu; React giữ nguyên phần tử input vì cấu trúc không đổi.
- thu_HUYLIEN1.js:172 (H6) dò đúng một chuỗi viết sẵn, đổi định dạng là đỏ oan (K2). Hành vi đã được H4c, H5c
  và hai đột biến VS-*-VI-TU-RIENG khoá, nên rủi ro thấp.

NGHIỆM THU:  3/4 mục máy có bằng chứng (A5 là thử tay của chủ quán, không tính) · mục thiếu: A4 (một phần)
- A1 CÓ — thu_HUYLIEN1 H1, H2a–d, H3a–b, H4a–c, H5a–c (:126–166) và thu_hd.js 7 phép mới (:52–63); tôi chạy
  đều xanh, trên gốc đỏ.
- A2 CÓ — một vị từ `du` (HopHuyDon.jsx:28) dùng ở :32 và :69; H6, H4c, H5c (gọi thẳng onClick, bỏ qua
  disabled); đột biến VS-NUT-VI-TU-RIENG và VS-GUI-VI-TU-RIENG đều BẮT; máy chủ không đổi (diff server rỗng;
  thu_HUY1.js:141 C3 vẫn canh "Khác" phải có chữ).
- A3 CÓ — sửa bản mẫu trước (commit 40739503 trước 19d58c7d); chay_thu.sh 231·0 (thu_hd chỉ thêm 7 phép, không
  bớt phép nào → 224 → 231); DAC_TA.md:62–63.
- A4 THIẾU một phần:
  - Có: đỏ trên gốc, đột biến từng vế 14/14, build dist khớp (tôi build lại thấy trùng tên băm).
  - Thiếu: kết quả npm test và --day-du chưa ghi trong trang_thai.md (lỗi 2).
  - Chờ: /ra-soat và cong.js chay.
- A5 — chủ quán thử tay (trang_thai.md:51–54 đã ghi 3 thao tác).

Các mục soát còn lại:
- Đường song song (K4): mã thật chỉ dựng HopHuyDon một chỗ (Orders.jsx:842); bản mẫu có 2 chỗ gọi cùng hàm
  khungHuyDon (:747, :879). HopXinIn chọn sẵn lý do (HopXinIn.jsx:13), PhatSinh và TheNguyenLieu không cùng khuôn
  (xem lỗi 1). Không còn đường song song nào chưa xử lý trong Phạm vi.
- Đường tiền: không đổi. Server tự đọc lý do (orders.js:1783–1789); màn chỉ gửi mã lý do và chữ, không gửi số tiền.
- P1: src và dist cùng commit 19d58c7d; build lại ra index-CkPzxW_y.js, trùng dist.
- Đơn giản:
  (a) thu_HUYLIEN1.js:26–109 chép khung chạy hook lần thứ 6 (đã có ở thu_GIAO3, HANCHO1, KHOSUALOAT2, TOPPING2,
      VOUCHER2). Bài dài 199 dòng, vượt ngân sách ~120. Nên ghi Phát hiện để tách một module dùng chung cho
      cong_cu/, việc sau.
  (b) ban_mau_pos.html:530 có `if(o.focus)` chỉ để chiều DOM giả. Gọn hơn: thêm focus/setSelectionRange vào phần
      tử giả ở thu_hd.js:3 (ghi lại lần gọi), bỏ điều kiện, và khoá luôn nhánh con trỏ (sửa luôn lỗi 3).
  Phần code JSX (2 dòng) gọn, đúng chỗ.

CHƯA SOÁT ĐƯỢC:
- npm test và --day-du đầy đủ: theo dặn không chạy; chỉ làm lại phần so dist bằng build ra thư mục nháp.
- Hành vi trên trình duyệt và điện thoại thật (con trỏ, bàn phím tiếng Việt).
- Số 224 của gốc chay_thu.sh: không chạy lại được trên cây gốc vì người gác chặn cd vào thư mục nháp; chỉ suy ra
  từ diff thu_hd (+7 phép, không bớt).

BÀI HỌC:
- NGUYÊN TẮC (K1/K4): Phát hiện "cùng khuôn" ở file ngoài Phạm vi phải kèm file:dòng chứng minh trạng thái lỗi
  CÓ THỂ xảy ra (giá trị mặc định, thứ tự các bước), không chỉ grep thấy giống chữ.
- KHOÁ: phần tử giả của bài bản mẫu có focus/setSelectionRange ghi lại lần gọi; cấm điều kiện kiểu `if(o.focus)`
  trong bản mẫu (code chỉ tồn tại để bài thử chạy được thì nhánh thật không ai kiểm).
- KHOÁ: trang_thai.md phải có dòng kết quả npm test và --day-du, cùng mục CHƯA KIỂM, trước khi báo xong.
```


### Vòng sửa 1 — xử lý từng lỗi
1. Phát hiện SAI (PhatSinh / TheNguyenLieu) → đã kiểm lại (`PhatSinh.jsx:56`, `:92`; `TheNguyenLieu.jsx:160`) đúng như người soát nói; sửa mục Phát hiện + ke_hoach.
2. A4 thiếu kết quả npm test / --day-du + chưa có CHƯA KIỂM → ghi ở mục "Kiểm" và báo cáo 7 mục.
3. Nhánh trả con trỏ không phép nào khoá → bỏ `if(o.focus)` ở bản mẫu; phần tử giả thu_hd.js:3 có `focus` / `setSelectionRange` ghi lại lần gọi; phép mới
   "… vẽ lại xong trả con trỏ về ô, cuối chữ" (đỏ trên gốc); đột biến BV-MAU-CON-TRO BẮT.
4. Chú thích HopHuyDon.jsx:1 cũ → sửa ("dựng một chỗ ở Orders.jsx, mở từ chi tiết đơn và từ hộp Xoá hẳn"). Build: dist không đổi (chú thích bị bỏ).
5. `value` không thoát `"` → thoát như `:356`; phép mới "chữ có dấu \" vẽ lại …" (đỏ trên gốc); đột biến BV-MAU-THOAT-NGOAC BẮT.
- NGHI NGỜ 1 (danh sách lý do tải lỗi): ghi vào ke_hoach K5 là luồng mới chấp nhận. NGHI NGỜ 2 (bàn phím ghép chữ Việt lúc vẽ lại): chỉ bản mẫu,
  ghi CHƯA KIỂM. NGHI NGỜ 3 (H6 dò chuỗi): hành vi đã khoá bằng H4c / H5c + 2 đột biến — giữ.
- Đơn giản (a) khung chép lần 6 → Phát hiện; (b) đã làm (lỗi 3).
