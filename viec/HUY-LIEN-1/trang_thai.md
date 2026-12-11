# HUY-LIEN-1 (đợt A) — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/HUY-LIEN-1`; cây sạch; `git fetch origin viec/HUY-LIEN-1` → HEAD `0bd4400` = FETCH_HEAD `0bd4400` (không kéo).
- `git log --oneline -3` lúc mở phiên:
  ```
  0bd4400 PHIEU: HUY-LIEN-1 đợt A — gõ lý do là nút Huỷ đơn sáng (tự chọn Khác)
  f17fa62 Merge pull request #194 from pos-tuquyduong/viec/WALLET-2
  5b43c06 WALLET-2: chat ban 48 — HEAD DA KIEM a92bcc6c
  ```
- Kho mở ở dạng NÔNG (`git rev-parse --is-shallow-repository` → true): npm test đỏ 3 bài đọc lịch sử git (thu_BH2 G1 `bad revision 'cbbb809..HEAD'`,
  thu_SAOLUUDEM1 B3, thu_NDAPI1 A2) — không dính việc này. Đã `git fetch -q --unshallow origin viec/HUY-LIEN-1` (chỉ tải lịch sử, không đổi file;
  ngoại lệ KHUNG-KEO-1) → hết đỏ.

## Đã làm
1. **Bản mẫu trước** (chủ quán "ok A"): `ban_mau_pos/ban_mau_pos.html` — hàm `goGhiHuy(v)` cạnh `moHuyDon`; ô `#ghi-them-huy` `oninput="goGhiHuy(this.value)"`;
   chữ gợi ý ba nhánh. Chưa chọn ô nào + gõ chữ (bỏ khoảng trắng còn ≥ 1 ký tự) → `S.lyDoHuy='khac'`, vẽ lại, lấy ô MỚI rồi trả con trỏ về cuối
   chữ; mọi trường hợp khác chỉ bật / tắt nút (không vẽ lại — giữ như cũ). `huyDuoc` không đổi (một vị từ cho nút + `xacNhanHuyDon`).
   Vòng sửa 1: bỏ `if(o.focus)` (code chỉ để chiều DOM giả); thoát dấu `"` trong `value` của ô (cùng cách ô mã KM `:356`).
   `ban_mau_pos/thu/thu_hd.js` +11 phép (13 → 24): gõ = chạy ĐÚNG chuỗi `oninput` đang vẽ ra, KHÔNG tự vẽ lại; phần tử giả như DOM thật — gán
   `innerHTML` thì mọi id bên trong là phần tử MỚI, có `focus` / `setSelectionRange` ghi lại lần gọi (vòng sửa 2). `DAC_TA.md` +1 dòng dẫn `thu/thu_hd.js`.
   `bash ban_mau_pos/chay_thu.sh`: **235 đạt · 0 hỏng** (đầu phiên, trước khi sửa: 224 · 0 — đã chạy thật lúc mở phiên; số phép chỉ tăng).
2. `client/src/components/HopHuyDon.jsx` — `onChange`: `setGhiThem(v); if (!ma && v.trim()) setMa('khac');` + chữ gợi ý ba nhánh; dòng 1 chú
   thích sửa đúng chỗ dựng (Orders.jsx — chi tiết đơn + hộp Xoá hẳn). `du` (vị từ duy nhất) không đổi: nút `disabled={!du || dangGui}` và
   `huy()` `if (!du || dangGui) return;` (A2). Máy chủ không đổi.
3. `cong_cu/thu_HUYLIEN1.js` (17 ca, 208 dòng) — dựng HopHuyDon THẬT bằng esbuild (khung hook tối giản rút từ `thu_HANCHO1.js`), `ordersApi` giả ghi lại
   thân lệnh huỷ. Đăng ký ở `kiem_tra_truoc_khi_giao.js` (sau `thu_NHANRO1.js`, chỉ THÊM một dòng).
4. `client/dist` build lại (19d58c7d). Vòng sửa 1 chỉ đổi chú thích → build lại ra dist y hệt (không có gì để commit).

## Nghiệm thu — từng mục, kèm bằng chứng
| Mục | Bằng chứng |
|---|---|
| A1 gõ khi chưa chọn → "Khác" sáng + nút sáng | thu_HUYLIEN1 H2a–H2d; thu_hd "gõ 'đang test'…", "… trả con trỏ", "… nút Huỷ đơn sáng ngay" |
| A1 ngưỡng ≥ 1 ký tự sau khi bỏ khoảng trắng | thu_HUYLIEN1 H4a–c (khoảng trắng) + H5a (đúng 1 ký tự); thu_hd "chỉ gõ khoảng trắng…" + "gõ đúng 1 ký tự…" |
| A1 đã chọn "Bấm nhầm" → chỉ ghi thêm | thu_HUYLIEN1 H3a–H3b; thu_hd "đã chọn 'Bấm nhầm'…", "huỷ → lý do 'Bấm nhầm · khách gọi lại'" |
| A1 gõ từng phím, dấu cách giữa không mất | thu_HUYLIEN1 H8 (vòng sửa 4); thu_hd "gõ ' x' … con trỏ ở cuối chữ THẬT" |
| A1 xoá chữ → giữ "Khác", nút mờ | thu_HUYLIEN1 H5a–H5c; thu_hd "xoá hết chữ…" |
| A1 chữ gợi ý | thu_HUYLIEN1 H1; thu_hd "chưa chọn lý do → gợi ý…" |
| A2 một vị từ; máy chủ không đổi | thu_HUYLIEN1 H6 (tĩnh) + H4c/H5c (gọi thẳng onClick bỏ qua disabled → không gửi); đột biến VS-NUT-VI-TU-RIENG, VS-GUI-VI-TU-RIENG; `git diff --stat 0bd4400^ HEAD -- server` rỗng; thu_HUY1.js C1–C4 (trong npm test) |
| A3 bản mẫu trước + chay_thu.sh + DAC_TA | 235 đạt · 0 hỏng (224 → 235; DAC_TA mục 7 ghi 235); commit bản mẫu 40739503 trước commit mã thật 19d58c7d; DAC_TA.md dòng HUY-LIEN-1 |
| A4 bài đỏ trên gốc + đột biến + npm test, build, --day-du, /ra-soat, cong.js | bang_chung_do.txt; đột biến 21/21 BẮT; build + npm test --day-du: mục "Kiểm"; /ra-soat: mục "Soát lần 1/2/3"; cong.js chay: mục "Cổng" (ghi ở bước cuối) |
| A5 thử tay | chủ quán — mục "Thử tay" |

## Chỗ vá → đột biến (`python3 viec/HUY-LIEN-1/dot_bien.py`)
| Chỗ vá | Đột biến |
|---|---|
| HopHuyDon onChange tự chọn | BV-TU-CHON-KHAC · VS-TU-CHON-DE-LY-DO · VS-KHONG-CAT-TRANG · VS-XOA-CHU-BO-KHAC · VS-TU-CHON-SAI-MA · VS-NGUONG-2 (vòng 2) · VS-CAT-TRANG-KHI-GO (vòng 4) |
| HopHuyDon một vị từ (A2) | VS-NUT-VI-TU-RIENG · VS-GUI-VI-TU-RIENG |
| HopHuyDon chữ gợi ý | BV-CHU-GOI-Y |
| bản mẫu goGhiHuy | BV-MAU-TU-CHON · VS-MAU-DE-LY-DO · VS-MAU-KHONG-CAT-TRANG · VS-MAU-KHONG-VE-LAI · BV-MAU-NUT-TAT · VS-MAU-NGUONG-2 (vòng 2) |
| bản mẫu trả con trỏ (vòng 1–4) | BV-MAU-CON-TRO · VS-MAU-LAY-O-TRUOC-VE · VS-MAU-CON-TRO-CAT-TRANG |
| bản mẫu thoát dấu " (vòng 1) | BV-MAU-THOAT-NGOAC |
| bản mẫu chữ gợi ý | BV-MAU-GOI-Y |

Kết quả: ĐỐI CHỨNG thu_hd 24 · 0 XANH, thu_HUYLIEN1 17 · 0 XANH; **TỔNG: 21 đột biến · BẮT 21 · SỐNG 0 · HỎNG 0 · LẠC 0**
(lần đầu BV-MAU-TU-CHON LẠC — chuỗi thay của mình làm bài bản mẫu sập; đổi thành `if(false){ ve();` → BẮT).

## Kiểm
- `(cd client && npm run build)` → ✓ built (19d58c7d: dist mới `index-CkPzxW_y.js`; vòng sửa 1 / 2 build lại ra dist y hệt — soát lần 2 so `cmp` trùng từng byte).
- `npm test -- --day-du` (kho nông) → PASS 207 · FAIL 3 (thu_BH2 G1, thu_SAOLUUDEM1 B3, thu_NDAPI1 A2 — `bad revision`, thiếu lịch sử git; xem "Đối chiếu").
- `npm test -- --day-du` sau khi tải đủ lịch sử, HEAD 529bbbbc → **PASS 210 · FAIL 0 · CẢNH BÁO 1**.
- `npm test -- --day-du` HEAD 66a1aaac (vòng sửa 1) → **PASS 210 · FAIL 0 · CẢNH BÁO 1**.
- `npm test -- --day-du` HEAD c604d6ae (vòng sửa 2) → **PASS 210 · FAIL 0 · CẢNH BÁO 1**.
- `npm test -- --day-du` HEAD 14d8596e (vòng sửa 4, lần kiểm cuối) → **PASS 210 · FAIL 0 · CẢNH BÁO 1**.
- `bash ban_mau_pos/chay_thu.sh` → TỔNG 235 đạt · 0 hỏng. `python3 viec/HUY-LIEN-1/dot_bien.py` → 21 BẮT / 21 (vòng sửa 4).

## Thử tay (A5 — chủ quán, trên điện thoại)
1. Lịch sử đơn → mở một đơn thử đã thu → **Huỷ đơn**.
2. Không bấm ô lý do nào, gõ "đang test" vào ô → ô **Khác** sáng đỏ nhạt, nút **Huỷ đơn** sáng. (Bấm "Không huỷ" nếu không muốn huỷ thật.)
3. Mở lại, bấm "Bấm nhầm" rồi gõ chữ → vẫn "Bấm nhầm" sáng.

## CHƯA KIỂM
- Điện thoại thật / bàn phím tiếng Việt (Telex ghép "dd" → "đ"): mã thật dùng React — cây không đổi cấu trúc nên giữ nguyên ô nhập, nhưng chưa ai
  gõ thử trên điện thoại. Bản mẫu vẽ lại cả ô ở phím đầu → có thể làm hỏng phím đang ghép (chỉ bản mẫu). Chủ quán thử ở A5.
- React thật: bài thử dùng bộ chạy hook tối giản, không phải React. Thử bản mẫu trên Chromium (script nháp, KHÔNG phải phép, không chạy lại được)
  thấy gõ liền một mạch giữ con trỏ; HopHuyDon thật chưa chạy trong trình duyệt.
- Tải danh sách lý do lỗi (`dsLyDo = []`): gõ chữ vẫn chọn ngầm "khac", huỷ được với lý do tự ghi — luồng mới, chấp nhận (ke_hoach K5), không có ca.

## Phát hiện
- (Bản trước ghi SAI ở đây rằng `Kho/PhatSinh.jsx` / `Kho/TheNguyenLieu.jsx` cùng khuôn — soát lần 1 chỉ ra: PhatSinh chọn sự cố ở bước 1 (`:56`),
  ô ghi chú chỉ hiện ở bước 4 (`:92`); TheNguyenLieu chọn sẵn `'hong'` (`:160`). Không có việc gì cho chủ quán quyết.)
- `cong_cu/thu_HUYLIEN1.js` chép khung chạy hook tối giản lần thứ 6 (đã có ở thu_GIAO3, thu_HANCHO1, thu_KHOSUALOAT2, thu_TOPPING2, thu_VOUCHER2) —
  nên tách một module dùng chung trong `cong_cu/gia_lap/`, việc sau. Bài 199 dòng, vượt ngân sách thử ~120.
- HopXinIn.jsx: lý do mặc định chọn sẵn ('mat_phieu', `:13`) → gõ chữ là ghi thêm, nút đã sáng — đúng như phiếu, không đổi.
- Bản mẫu `ban_mau_pos.html:847` ô tìm đơn Lịch sử `value="${S.tim}"` không thoát dấu `"` (cùng khuôn lỗi đã sửa ở ô lý do; grep `value="${` ra 7
  chỗ: `:356`, `:621`, `:650` đã thoát, `:536` nay đã thoát, `:771`/`:773` là số / id). Có từ trước, ngoài mục tiêu phiếu — không sửa.
- `CLAUDE.md` §3 và §9 ghi "186 phép của bản mẫu" — thực tế đầu phiên đã 224 (nay 235). CLAUDE.md máy không sửa.
- Cổng A6 đòi Phạm vi ghi ĐÚNG TÊN file bản mẫu (xem `## Câu hỏi`).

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
  ghi CHƯA KIỂM (mục ghi thật ở vòng sửa 2). NGHI NGỜ 3 (H6 dò chuỗi): hành vi đã khoá bằng H4c / H5c + 2 đột biến — giữ.
- Đơn giản (a) khung chép lần 6 → Phát hiện; (b) đã làm (lỗi 3).

## Soát lần 2 (/ra-soat, agent độc lập) — chép nguyên văn

KHÔNG ĐẠT (chỉ còn lỗi nhẹ: không đụng tiền, điểm, ví hay bảo mật, nên theo LUAT_XAY_APP §6.5 làm được vòng sửa tiếp)

Tóm lại: code thật (HopHuyDon.jsx) đúng, gọn và đã được khoá bằng bài thử đỏ trên gốc. Phần còn thiếu nằm ở bài thử bản mẫu (2 đột biến tôi tự dựng vẫn SỐNG) và ở hồ sơ: còn số cũ, và có câu nói "đã ghi" nhưng file không có.

Các lệnh tôi đã tự chạy (sau đó `git status` vẫn rỗng):
- `node cong_cu/thu_HUYLIEN1.js`: 16 đạt · 0 hỏng.
- `node ban_mau_pos/thu/thu_hd.js`: 22 đạt · 0 hỏng.
- `bash ban_mau_pos/chay_thu.sh`: TỔNG 233 đạt · 0 hỏng.
- `dot_bien.py`: đối chứng xanh (22·0 và 16·0); 16 đột biến, BẮT 16 · SỐNG 0 · HỎNG 0 · LẠC 0.
- `--cay-goc 0bd4400`, bài thu_HUYLIEN1: 10 đạt · 6 hỏng (H1, H2b, H2c, H2d, H5a, H5b).
- `--cay-goc 0bd4400`, bài thu_hd: 16 đạt · 6 hỏng (gồm 2 phép mới của vòng sửa 1: con trỏ, thoát dấu ").
- Build client bằng vite ra thư mục nháp: ra `index-CkPzxW_y.js` và `index.html` trùng từng byte với `client/dist` (`cmp`). Chuỗi gợi ý mới có trong bundle. Không có "Download the React DevTools".
- `git diff --stat 0bd4400^ HEAD -- server`: rỗng.

```
LỖI TÌM ĐƯỢC:
1. ban_mau_pos/thu/thu_hd.js:58 — phép "… vẽ lại xong trả con trỏ về ô, cuối chữ (gõ tiếp không mất phím)" chưa
   khoá được điều mà tên phép hứa. Phần tử giả `el` (thu_hd.js:3) giữ lại MỘT đối tượng cho mỗi id qua mọi lần ve().
   Tôi dựng đột biến lấy ô TRƯỚC khi vẽ lại
   (`const o=document.getElementById('ghi-them-huy'); S.lyDoHuy='khac'; ve();` ở ban_mau_pos.html:530) → thu_hd
   vẫn 22 đạt · 0 hỏng, tức SỐNG. Trên DOM thật, lệnh focus khi đó rơi vào ô đã bị gỡ khỏi trang, con trỏ mất.
   Lỗi 3 của lần soát 1 mới được khoá một nửa: đột biến XOÁ nhánh thì bị bắt, đột biến ĐẢO THỨ TỰ thì không.
   Cách sửa: `el` bỏ các id có trong innerHTML vừa gán mỗi lần ve() (phần tử mới sau mỗi lần vẽ), thêm đột biến
   "lấy ô trước ve()". Nếu không làm thì ghi CHƯA KIỂM. — K3 (tên phép nói một đằng, máy kiểm một nẻo).
2. ban_mau_pos/thu/thu_hd.js:54–56 — ngưỡng "≥ 1 ký tự" (phiếu A1) chưa được khoá ở bản mẫu. Bài chỉ thử '   '
   (0 ký tự) và 'đang test' (9 ký tự). Đột biến `v.trim().length>1` ở ban_mau_pos.html:530 → 22 đạt · 0 hỏng,
   SỐNG (tôi đã chạy). Bên JSX cùng đột biến thì bị bắt, nhưng chỉ tình cờ, qua H5a/H5b (go('a'),
   thu_HUYLIEN1.js:159). Cần một ca gõ 1 ký tự ở bản mẫu. — K3 (ngưỡng: ca ngay trên + ngay dưới).
3. viec/HUY-LIEN-1/trang_thai.md:160 và :166 — "ghi ở mục 'Kiểm'", "ghi CHƯA KIỂM", và :37 trỏ tới các mục
   "Kiểm", "Soát", "Cổng". Trong file KHÔNG có mục nào trong số đó (grep "^## " chỉ ra 7 mục: Đối chiếu, Đã làm,
   Nghiệm thu, Chỗ vá, Thử tay, Phát hiện, Soát lần 1). Lỗi 2 của lần soát 1 vì vậy chưa được sửa THẬT. Riêng
   npm test / --day-du thì phiên chính báo sẽ ghi sau. Còn câu "ghi CHƯA KIỂM" về bàn phím ghép chữ Việt là lời
   khẳng định ĐÃ làm trong khi file chưa có. — K1.
4. viec/HUY-LIEN-1/trang_thai.md:65 — "gốc đã 224 (nay 231)": số cũ, nay là 233 (:17, :36 đã đúng).
   ke_hoach.md:12–13 "+7 phép … → 231" (thật +9 → 233); :31 "≥ 230"; :33–36 chỉ liệt kê 8 đột biến (thật 16);
   :43 số dòng `:743` / `:875` (nay `:747` / `:879`). — K1 (sau mỗi vòng sửa phải cập nhật lại MỌI số).
5. ban_mau_pos/ban_mau_pos.html:847 — `value="${S.tim}"` (ô tìm đơn ở Lịch sử) không thoát dấu ". Đây đúng khuôn
   lỗi 5 vừa sửa ở :536 (cách đúng có ở :356, :621, :650). grep `value="${` cả file ra 7 chỗ: 4 chỗ chữ đã thoát
   hoặc nay đã thoát; 2 chỗ là số / id (:771, :773), không cần; còn :847 chưa xử lý và cũng chưa ghi Phát hiện.
   Có từ trước và nằm ngoài mục tiêu phiếu, nên ít nhất phải có một dòng Phát hiện. — K4.
6. ban_mau_pos/DAC_TA.md:62–63 — dòng mới gắn `[CHẮC]` nhưng không dẫn `(thu/thu_hd.js)` như dòng HUY-1 ngay dưới
   (:64–65). ke_hoach.md:13 còn ghi "chữ, không có phép máy", trong khi thu_hd đã có 9 phép. Nhẹ. — K1.

NGHI NGỜ:
- ban_mau_pos.html:530: ve() vẽ lại cả ô đúng phím đầu, lúc bàn phím Telex trên điện thoại đang ghép chữ (vd
  "dd" → "đ"). Có thể ra "dd". Chỉ ở bản mẫu; React giữ nguyên ô (HopHuyDon.jsx:60–62, cấu trúc cây không đổi).
  Chưa ai thử trên điện thoại. Phải nằm trong CHƯA KIỂM (xem lỗi 3).
- thu_HUYLIEN1.js:23: danh sách LY_DO viết cứng trong bài, chép từ orders.js:1781. Máy chủ đổi mã 'khac' thì bài
  vẫn xanh. Rủi ro thấp vì thu_HUY1.js:129 C0 khoá danh sách máy chủ.
- trang_thai.md:24–25: phần "Thử Chromium thật" chạy bằng script nháp, không có trong kho, không chạy lại được.
  Bằng chứng đó không tính là phép.

NGHIỆM THU:    3/4 mục máy có đủ bằng chứng (A5 là thử tay của chủ quán, không tính) · mục thiếu: A4 (một phần)
- A1 CÓ — chạy thật HopHuyDon.jsx:62 (`if (!ma && v.trim()) setMa('khac')`). thu_HUYLIEN1 H1 (:126), H2a–d
  (:134–137), H3a–b (:145–146), H4a–c (:153–155), H5a–c (:164–166) xanh trên HEAD, 6 ca đỏ trên gốc. thu_hd :52–67.
- A2 CÓ — một vị từ `du` (HopHuyDon.jsx:28), dùng ở :32 (`if (!du || dangGui) return`) và :69
  (`disabled={!du || dangGui}`). H6 (:172–176), H4c/H5c gọi thẳng onClick. Đột biến VS-NUT-VI-TU-RIENG và
  VS-GUI-VI-TU-RIENG đều BẮT. Diff server rỗng; thu_HUY1.js:141 C3 và :146 C4 vẫn canh "Khác" phải có chữ.
- A3 CÓ (kèm lỗi 2) — commit bản mẫu 40739503 có trước commit mã thật 19d58c7d (git log). chay_thu 233·0 ≥ 224
  (thu_hd 13 → 22 phép; không bài bản mẫu nào khác đổi). DAC_TA.md:62–63.
- A4 MỘT PHẦN — có: đỏ trên gốc (tôi chạy lại, khớp bang_chung_do.txt:57–74), đột biến 16/16, build dist trùng
  từng byte, `SỐ CA cong_cu/thu_HUYLIEN1.js: 16` khớp 16 ca. Thiếu: kết quả npm test + --day-du trên HEAD và mục
  CHƯA KIỂM chưa có trong trang_thai.md (lỗi 3). Chờ: cong.js chay; /ra-soat đang chạy (lần này).
- A5 — chủ quán thử tay; trang_thai.md:53–56 đã ghi 3 thao tác.

Các mục soát còn lại:
- K3, bài thật: thu_HUYLIEN1 dựng HopHuyDon.jsx THẬT bằng esbuild (:51–58), gọi đúng onChange / onClick của cây
  vừa vẽ (:105–106). Không dò marker, nên marker suông không làm bài xanh được. Ngưỡng có cả 0 ký tự (H4) và
  1 ký tự (H5). Ổn.
- K4, mã thật: grep "'khac'" trong client/src ra 6 file. HopHuyDon được dựng đúng một chỗ: Orders.jsx:842, mở từ
  :732 (chi tiết đơn) và :185/:788/:796 (hộp Xoá hẳn). HopXinIn có lý do chọn sẵn (:13). PhatSinh.jsx:56/:92 và
  TheNguyenLieu.jsx:160 không có trạng thái "chưa chọn mà gõ" (đã kiểm lại, Phát hiện vòng 1 nay đúng). Bản mẫu:
  khungHuyDon ở :747 và :879, cùng hàm; Huỷ bill (:724–726) không có ô ghi. Mã thật không còn đường song song nào.
- K5, các luồng hợp lệ: chọn lý do không gõ (H7b) · chọn rồi gõ (H3) · bấm Khác rồi gõ (H7a) · gõ rồi mới bấm lý do
  khác (đổi được, chữ thành ghi thêm; chưa có ca nhưng không bị chặn) · gõ trước khi danh sách lý do tải xong · tải
  lý do lỗi (ke_hoach.md:48–49 đã chấp nhận) · đơn giao đang pha CHON_DO_DA_PHA (:42, không đổi) · thân cũ
  { reason } của màn Giao hàng (orders.js:1784–1786, không đổi). Bản vá chỉ MỞ thêm đường, không chặn luồng nào.
- Đường tiền: không đổi. Màn chỉ gửi { ly_do_ma, ghi_them } (HopHuyDon.jsx:35). Máy chủ tự đọc lại qua
  docLyDoHuy (orders.js:1783–1789), không có số tiền nào từ client.
- P1: src (66a1aaac, chỉ đổi chú thích) và dist khớp, đã kiểm bằng cmp. P2: bundle production.
- Phạm vi: 13 file đổi đều nằm trong Phạm vi phiếu. kiem_tra_truoc_khi_giao.js chỉ THÊM một dòng chayBaiThat (:967).
- Chú thích HopHuyDon.jsx:1 nay đúng (Orders.jsx:842, :185). Lỗi 4 của lần soát 1 đã sửa thật.
- Lỗi 5 của lần soát 1 (thoát dấu ") đã sửa thật ở :536, có phép mới đỏ trên gốc và đột biến BV-MAU-THOAT-NGOAC
  BẮT. Lưu ý: phép này đỏ trên gốc vì gốc không vẽ lại, không phải vì thiếu thoát; chỉ đột biến mới chứng minh
  được phần thoát.
- Đơn giản: phần JSX (2 dòng, HopHuyDon.jsx:61–62) gọn, đúng chỗ. Bài thử 199 dòng (vượt ngân sách ~120) vì chép
  khung chạy hook lần thứ 6 — đã ghi Phát hiện (trang_thai.md:61–62). Không có gì lan ra ngoài mục tiêu phiếu.

CHƯA SOÁT ĐƯỢC:
- npm test / --day-du trên HEAD: theo dặn không chạy; cong.js chay: chờ.
- Hành vi trên trình duyệt / điện thoại thật: con trỏ sau khi vẽ lại ở bản mẫu, bàn phím ghép chữ Việt, và React
  thật thay cho bộ chạy hook tối giản của bài.
- Số 224 của chay_thu.sh trên cây gốc: chỉ suy ra (233 − 9 phép mới của thu_hd), không chạy lại trên cây gốc.

BÀI HỌC:
- KHOÁ: phần tử giả trong bài bản mẫu phải ra phần tử MỚI sau mỗi lần ve() (bỏ bộ nhớ id khi innerHTML đổi), để
  phép "trả con trỏ / focus" bắt được kiểu lấy phần tử trước khi vẽ lại. Lấy luôn làm khung chung cho thu/*.js.
- NGUYÊN TẮC (K3): phép mang tên một HÀNH VI ("gõ tiếp không mất phím") phải có đột biến ĐẢO THỨ TỰ, không chỉ đột
  biến XOÁ. Ngưỡng ghi trong phiếu ("≥ 1 ký tự") phải có ca đúng ngưỡng ở CẢ HAI bài (mã thật và bản mẫu). Bên JSX
  lần này bắt được chỉ là tình cờ.
- NGUYÊN TẮC (K1): sau vòng sửa, mọi câu "đã ghi X ở mục Y" phải grep thấy mục Y; số liệu (phép, đột biến, số dòng)
  trong ke_hoach.md và trang_thai.md phải cập nhật hết, không chỉ dòng gần nhất.
- KHOÁ (đề xuất cho cổng): trang_thai.md phải có mục kết quả npm test / --day-du và mục CHƯA KIỂM thì mới báo
  xong (lần soát 1 đã đề xuất; lần này vẫn thiếu).
```

### Vòng sửa 2 — xử lý từng lỗi
1. Phần tử giả giữ một đối tượng qua mọi lần vẽ → thu_hd.js:3–6 phần tử giả như DOM thật (gán `innerHTML` thì mọi id bên trong là phần tử MỚI);
   phép con trỏ đọc ô SAU khi vẽ lại. Đột biến VS-MAU-LAY-O-TRUOC-VE (lấy ô trước `ve()`) → BẮT.
2. Ngưỡng ≥ 1 ký tự ở bản mẫu → phép mới "gõ đúng 1 ký tự …" (đỏ trên gốc); đột biến VS-MAU-NGUONG-2 BẮT. Bên JSX: H5a đổi tên nói rõ "gõ đúng 1 ký
   tự" + đột biến VS-NGUONG-2 BẮT (không còn "tình cờ").
3. Mục "Kiểm" và "CHƯA KIỂM" nay có thật trong file (grep `^## `). (Bản này từng ghi cả "Cổng" — SAI lúc đó, soát lần 3 bắt; mục Cổng ghi ở bước cuối.)
4. Số cũ: trang_thai và ke_hoach cập nhật (234 phép, 19 đột biến, số dòng bản mẫu `:747` / `:879`).
5. `:847` ô tìm đơn → dòng Phát hiện.
6. DAC_TA.md dòng HUY-LIEN-1 dẫn `(thu/thu_hd.js)`; ke_hoach bỏ câu "không có phép máy".
- NGHI NGỜ LY_DO viết cứng: giữ (thu_HUY1.js C0 khoá danh sách máy chủ). NGHI NGỜ Chromium script nháp: ghi rõ trong CHƯA KIỂM là không phải phép.
- CHƯA SOÁT "224 chỉ suy ra": 224 là kết quả chạy THẬT `bash ban_mau_pos/chay_thu.sh` lúc mở phiên, trước mọi sửa (ghi ở "Đã làm" 1).

## Soát lần 3 (/ra-soat, agent độc lập — lần cuối) — chép nguyên văn

KHÔNG ĐẠT. Code đúng, nhưng còn 5 lỗi nhẹ. Không lỗi nào đụng tiền, điểm, ví hay bảo mật, và không lỗi nào ngoài Phạm vi. Vì vậy theo LUAT_XAY_APP §6.5, phiên chính làm luôn vòng sửa 4. Phần code thật (HopHuyDon.jsx:62) đúng, gọn, và đã build vào dist. Chỗ còn hở: hai đột biến tôi tự dựng vẫn SỐNG (bài thử chưa thử gõ từng phím), cộng ba câu cũ hoặc sai trong hồ sơ.

Lệnh tôi đã tự chạy (sau đó `git status` vẫn rỗng, HEAD c604d6ae):
- `node cong_cu/thu_HUYLIEN1.js`: 16 đạt · 0 hỏng.
- `bash ban_mau_pos/chay_thu.sh`: TỔNG 234 đạt · 0 hỏng.
- `dot_bien.py`: đối chứng xanh (23·0 và 16·0); 19 đột biến, BẮT 19 · SỐNG 0 · HỎNG 0 · LẠC 0.
- `--cay-goc 0bd4400`, bài thu_HUYLIEN1: 10 đạt · 6 hỏng (H1, H2b–d, H5a–b). Bài thu_hd: 16 đạt · 7 hỏng. Cả hai khớp từng dòng với bang_chung_do.txt:5–23.
- Build client bằng vite ra thư mục nháp: ra đúng `index-CkPzxW_y.js` và `index.html`, `cmp` trùng từng byte với `client/dist`. Chữ gợi ý mới có trong bundle.
- `git diff --stat 0bd4400^ HEAD -- server`: rỗng.

```
ĐẠT / KHÔNG ĐẠT:  KHÔNG ĐẠT

LỖI TÌM ĐƯỢC:
1. client/src/components/HopHuyDon.jsx:62 và cong_cu/thu_HUYLIEN1.js:105 — bài thử chưa khoá việc "gõ từng phím".
   Hàm go() đưa CẢ chuỗi vào một lần onChange, nên chuỗi không bao giờ có khoảng trắng ở cuối.
   Tôi dựng đột biến `setGhiThem(v)` → `setGhiThem(v.trim())` ở :62 (đúng dòng bản vá viết lại): thu_HUYLIEN1 vẫn 16 đạt · 0 hỏng, tức SỐNG.
   Trên máy thật, đột biến này nuốt mọi dấu cách lúc gõ: gõ "đang " ra "đang", nên không gõ được lý do có hai chữ.
   Không bài nào khác phủ chỗ này: thu_DONHOP1 chỉ dò chuỗi, thu_HUONGDANPHA1 thay HopHuyDon bằng bản giả.
   Cách sửa: thêm một ca gõ từng phím ("đ", "đa", …, "đang t"), kiểm chữ gửi đi bằng "đang t", và thêm đột biến tương ứng.
   — K3 (luồng hợp lệ "gõ lý do nhiều chữ" không có ca nào khoá) — NHẸ.
2. ban_mau_pos/ban_mau_pos.html:530 và ban_mau_pos/thu/thu_hd.js:61 — phép trả con trỏ chỉ thử chuỗi "đang test", không có khoảng trắng ở đầu hay cuối.
   Đột biến `o.setSelectionRange(v.trim().length,v.trim().length)` → thu_hd vẫn 23 đạt · 0 hỏng, tức SỐNG.
   Trên trình duyệt: gõ " a" (dấu cách trước) thì con trỏ dừng ở vị trí 1, phím sau chen vào trước chữ "a".
   Tên phép hứa "gõ tiếp không mất phím" nhưng máy chưa kiểm đúng như vậy.
   Cách sửa: cho ca gõ " x" (đúng ngưỡng, có khoảng trắng đầu) kiểm `chon` = [2,2].
   — K3 (ngưỡng / chuỗi cần ca nằm "giữa") — NHẸ, chỉ ở bản mẫu.
3. ban_mau_pos/DAC_TA.md:125 — mục 7 "KIỂM BẢN MẪU CÒN NGUYÊN" vẫn ghi `phải: TỔNG: 224 đạt · 0 hỏng`, trong khi thật nay là 234.
   Việc trước có lệ sửa đúng dòng này (DON-GOP-1 c636ff0f: "190 → 224"). Việc này thêm 10 phép mà không sửa.
   — K4 (đổi một con số thì grep cả hồ sơ tìm mọi câu trích số cũ) — NHẸ.
4. viec/HUY-LIEN-1/trang_thai.md:302 — "Mục 'Kiểm', 'CHƯA KIỂM', 'Cổng' nay có thật trong file (grep `^## `)". SAI với mục "Cổng".
   grep `^## ` chỉ ra 9 mục; có "Kiểm" (:57) và "CHƯA KIỂM" (:69) nhưng không có "Cổng".
   :40 cũng trỏ tới `cong.js: mục "Cổng"`. :85 trỏ tới `## Câu hỏi` (đã biết, phiên chính sẽ ghi).
   Đây là lần thứ hai câu "đã ghi X ở mục Y" mà mục Y không có (giống lỗi 3 của lần soát 2).
   Sửa: đổi thành "Cổng: chờ" cho tới khi chạy, đừng viết "có thật".
   — K1 — NHẸ.
5. viec/HUY-LIEN-1/ke_hoach.md — còn hai câu cũ:
   - :46 "Huỷ bill … bản mẫu `:718–724`" là số dòng của cây gốc. Nay là :722–728, trong khi :45 cùng đoạn đã đổi sang số mới (:747 / :879).
   - :54 "thử ~150 dòng … vượt ~120 của phiếu ~30 dòng". Thật: thu_HUYLIEN1.js 199 dòng (wc -l) + thu_hd +32, tức vượt khoảng 110 dòng. trang_thai.md:80 đã ghi 199.
   — K1 (sau vòng sửa phải cập nhật lại MỌI số) — NHẸ.

NGHI NGỜ:
- thu_HUYLIEN1.js:159–164: H5a gộp hai phép vào một ca (ngưỡng 1 ký tự, rồi xoá chữ vẫn giữ "Khác"). VS-NGUONG-2 và VS-XOA-CHU-BO-KHAC đều đỏ ở H5a với
  cùng dấu hiệu `[]`, nên nhìn ca đỏ không biết vế nào hỏng. Cả hai đột biến vẫn bị BẮT, rủi ro thấp.
- ban_mau_pos.html:536: chỉ thoát dấu ", chưa thoát `&`. Chữ như "a &lt; b" vẽ lại sẽ đổi chữ, và v.length lệch độ dài thật của ô. Khuôn này có ở mọi
  ô value="${…}" của bản mẫu (:356, :621, :650). Dữ liệu giả, rất hiếm gặp.
- npm test / --day-du trên HEAD vòng sửa 2: mục "Kiểm" (trang_thai.md:59–61) mới có kết quả ở 529bbbbc và 66a1aaac. Vòng 2 đổi
  cong_cu/thu_HUYLIEN1.js (bài này nằm trong npm test, kiem_tra_truoc_khi_giao.js:967). Phiên chính đang chạy, ghi khi xong.

NGHIỆM THU:    3/4 mục máy có đủ bằng chứng (A5 là thử tay của chủ quán, không tính) · mục thiếu: A4 (một phần — npm test --day-du trên HEAD đang chạy, cong.js chay chờ)
- A1 CÓ — HopHuyDon.jsx:61–62 (gợi ý ba nhánh; `if (!ma && v.trim()) setMa('khac')`). thu_HUYLIEN1 H1, H2a–d, H3a–b, H4a–c, H5a–c xanh trên HEAD,
  6 ca đỏ trên gốc. Bản mẫu: goGhiHuy :528–531; thu_hd :55–72, 7 phép đỏ trên gốc. (Lỗ: lỗi 1 và 2.)
- A2 CÓ — một vị từ `du` (HopHuyDon.jsx:28), dùng ở :32 (`if (!du || dangGui) return;`) và :69 (`disabled={!du || dangGui}`). H6, cùng H4c/H5c gọi thẳng
  onClick. Đột biến VS-NUT-VI-TU-RIENG và VS-GUI-VI-TU-RIENG đều BẮT. Máy chủ không đổi (diff server rỗng; orders.js:1787 vẫn đòi "khac" có chữ;
  thu_HUY1.js:141 C3, :146 C4).
- A3 CÓ — commit bản mẫu 40739503 có trước commit mã thật 19d58c7d. chay_thu 234·0, thu_hd từ 13 lên 23 phép (gốc 13, đếm `^k(`). DAC_TA.md:62–63 có
  dòng mới dẫn thu/thu_hd.js. (Còn :125 ghi số cũ — lỗi 3.)
- A4 MỘT PHẦN — Có: đỏ trên gốc (tôi chạy lại, khớp bang_chung_do.txt); 19 đột biến, BẮT 19; build dist trùng từng byte; `SỐ CA cong_cu/thu_HUYLIEN1.js: 16`
  khớp 16 ca. Đang chạy / chờ: npm test --day-du trên HEAD, cong.js chay.
- A5 — chủ quán thử tay; trang_thai.md:64–67 đã ghi 3 thao tác.

CÁC MỤC SOÁT:
1. K3 — Cả hai bài dựng hành vi THẬT, không dò marker:
   - thu_HUYLIEN1 bundle HopHuyDon.jsx bằng esbuild (:51–58) và gọi đúng onChange / onClick của cây vừa vẽ (:105–106).
   - thu_hd chạy ĐÚNG chuỗi oninput đang vẽ ra (:50). Phần tử giả nay là phần tử mới sau mỗi lần vẽ (:4–6), nên VS-MAU-LAY-O-TRUOC-VE bị BẮT.
   Chỉ thêm marker suông thì bài không xanh được. Ngưỡng có ca 0 ký tự ('   ') và ca đúng 1 ký tự ('x' / 'a') ở CẢ HAI bài. Lỗi 1 và 2 của lần soát 2 đã sửa THẬT.
   Còn lỗ: lỗi 1 và 2 ở trên.
2. K4 — grep `'khac'` trong client/src ra 6 file:
   - HopXinIn có lý do chọn sẵn (:10–19).
   - PhatSinh :92/:95 và TheNguyenLieu :212/:216 không có trạng thái "chưa chọn mà gõ".
   - HoSoKhach, ChuongTrinh, ChonNguyenLieu là chuyện khác.
   grep `HopHuyDon` trong client/src: dựng đúng MỘT chỗ (Orders.jsx:842). grep `ly_do_ma` trong client/src: chỉ HopHuyDon gửi lệnh huỷ.
   Bản mẫu: khungHuyDon ở :747 (thẻ App, màn ban) và :879 (ngan, màn ls), không bao giờ vẽ cùng lúc (ngan() trả '' khi S.man !== 'ls').
   Huỷ bill (:722–728) không có ô ghi.
   grep `value="${` ra 7 chỗ: :847 chưa thoát, đã ghi Phát hiện (trang_thai.md:82). Mã thật không còn đường song song nào.
   Hồ sơ còn chỗ chưa xử lý: lỗi 3 (DAC_TA:125).
3. K5 — Các luồng đi qua điều kiện mới (`!ma && v.trim()`):
   - chọn lý do, không gõ (H7b);
   - chọn rồi gõ (H3);
   - bấm "Khác" rồi gõ (H7a);
   - gõ rồi mới bấm lý do khác (đổi được, chữ thành ghi thêm; chưa có ca nhưng không bị chặn);
   - gõ trước khi danh sách lý do tải xong;
   - tải lý do lỗi (ke_hoach.md:50–51 đã chấp nhận);
   - CHON_DO_DA_PHA (HopHuyDon.jsx:42, không đổi);
   - thân cũ { reason } (orders.js:1784–1786, không đổi);
   - gõ nhiều chữ từng phím: không bị chặn, nhưng KHÔNG có ca khoá (lỗi 1).
   Bản vá chỉ MỞ thêm đường, không chặn oan luồng nào.
4. K1 — lỗi 4 và 5. Các số còn lại đều khớp với lần tôi chạy: 234; 19/19; 16 ca; 23 phép; 13 → 23; bảng đột biến trang_thai.md:46–52 có 9 JSX + 10 bản mẫu;
   số dòng gốc ở ke_hoach.md:3–5 khớp `git show 0bd4400:`.
5. Đường tiền — không đổi. Màn chỉ gửi { ly_do_ma, ghi_them } (HopHuyDon.jsx:35), không có số tiền. Máy chủ tự đọc lại lý do (docLyDoHuy, orders.js:1783–1789)
   và tự tính khoản hoàn.
6. P1 — src chỉ đổi ở 19d58c7d và 66a1aaac (66a1aaac chỉ đổi chú thích); vòng 2 không đụng client/. Build lại ở HEAD ra dist trùng từng byte.
7. Nghiệm thu — xem trên.
8. Đơn giản — JSX đổi 2 dòng, bản mẫu 4 dòng: gọn, đúng chỗ, không lan ra ngoài phiếu. Bài thử 199 dòng vì chép khung chạy hook lần thứ 6 (đã ghi Phát hiện,
   trang_thai.md:79–80). dot_bien.py 181 dòng theo khuôn XOA-MON-1. Phạm vi: 13 file đều thuộc Phạm vi; kiem_tra_truoc_khi_giao.js chỉ THÊM 1 dòng (:967).

CHƯA SOÁT ĐƯỢC:
- npm test / --day-du trên HEAD: theo dặn không chạy. cong.js chay: chờ.
- Trình duyệt / điện thoại thật: con trỏ sau khi vẽ lại ở bản mẫu, bàn phím Telex ghép chữ, React thật thay cho bộ chạy hook tối giản (đã có trong CHƯA KIỂM,
  trang_thai.md:69–74).
- Chưa chạy chay_thu.sh trên cây gốc. Số 224 chỉ suy ra (thu_hd gốc 13 phép, đếm `^k(`, và không bài bản mẫu nào khác đổi), khớp với hồ sơ.

BÀI HỌC:
- KHOÁ (K3): bài thử ô nhập (client lẫn bản mẫu) phải có ca GÕ TỪNG PHÍM chuỗi có dấu cách GIỮA, và một chuỗi có khoảng trắng ở ĐẦU. Gõ cả chuỗi một lần
  thì không bắt được kiểu `setX(v.trim())` hay con trỏ tính bằng độ dài đã cắt trắng (2 đột biến SỐNG ở lần soát này). Nên đưa vào khung chạy hook dùng chung khi tách
  module cong_cu/gia_lap/.
- NGUYÊN TẮC (K1, lần thứ 2 trong cùng việc): câu "mục Y nay có thật" phải dán kèm dòng grep `^## ` vừa chạy. Mục chưa tới lượt (Cổng, Câu hỏi, Soát lần 3)
  ghi "chờ", không trỏ tới như đã có.
- NGUYÊN TẮC (K4): đổi số phép của bản mẫu thì grep `đạt · 0 hỏng` trong ban_mau_pos/DAC_TA.md (mục 7) — đó là con số chuẩn mà người sau đem ra so.
```

### Vòng sửa 4 (LUAT_XAY_APP §6.5 — hết 3 vòng soát, lần cuối chỉ lỗi NHẸ: không tiền / điểm / ví / bảo mật / ngoài Phạm vi / file Cấm)
Chỉ đúng 5 lỗi lần soát 3 nêu + ca thử + đột biến:
1. Gõ từng phím → thu_HUYLIEN1 H8: chữ mới = chữ ô ĐANG hiện + một phím ("đang t"), kiểm ô giữ "đang t" và thân gửi. Đột biến VS-CAT-TRANG-KHI-GO
   (`setGhiThem(v.trim())`) → BẮT ở H8. (Bản H8 đầu tiên đưa sẵn cả chuỗi mỗi phím → đột biến SỐNG; sửa cho cộng vào chữ đang hiện → BẮT.) H8 đỏ trên gốc.
2. Con trỏ với khoảng trắng đầu → thu_hd ca `go(' x')` kiểm `chon` = [2,2]. Đột biến VS-MAU-CON-TRO-CAT-TRANG → BẮT. Đỏ trên gốc.
3. `ban_mau_pos/DAC_TA.md` mục 7: "TỔNG: 235 đạt · 0 hỏng (…; HUY-LIEN-1: 224 → 235)".
4. trang_thai: bỏ câu "mục Cổng có thật"; A4 ghi "cong.js chay: mục Cổng (ghi ở bước cuối)".
5. ke_hoach: Huỷ bill `:722–728`; ngân sách thử ghi số thật (208 dòng + thu_hd).
- NGHI NGỜ (H5a gộp hai vế; thoát `&` ở mọi ô bản mẫu): không thuộc 5 lỗi phải sửa — giữ, ghi ở đây. `&` ở bản mẫu là dữ liệu giả.
Kết quả: thu_HUYLIEN1 17 · 0; chay_thu.sh 235 · 0; đột biến 21 · BẮT 21; bằng chứng đỏ chạy lại (bang_chung_do.txt, SỐ CA 17).

SOÁT LẦN CUỐI: chat soát thay

## Cổng
`node tu_chay/cong.js chay . f17fa62e HEAD viec/HUY-LIEN-1` (f17fa62e = 0bd4400^), HEAD 14d8596e, cây sạch:

✓ CỔNG CHẠY ĐẠT

Phần tĩnh `node tu_chay/cong.js tinh . 0bd4400^ HEAD viec/HUY-LIEN-1` (cùng HEAD) — nguyên văn từng dòng ✗:
```
✗ [A6] file luật `ban_mau_pos/DAC_TA.md` phải ghi ĐÚNG TÊN trong Phạm vi (glob chung không mở được file luật)
✗ [A6] file luật `ban_mau_pos/ban_mau_pos.html` phải ghi ĐÚNG TÊN trong Phạm vi (glob chung không mở được file luật)
✗ [A6] file luật `ban_mau_pos/thu/thu_hd.js` phải ghi ĐÚNG TÊN trong Phạm vi (glob chung không mở được file luật)
✗ [A19] viec/HUY-LIEN-1/trang_thai.md thiếu dòng "HEAD ĐÃ KIỂM: <SHA>" — ghi SAU lần kiểm cuối, sau mọi sửa của bước 11 (skill bước 11.4)
```
A19 hết khi có dòng `HEAD ĐÃ KIỂM` ở cuối file này. A6 cần sửa phiếu — xem `## Câu hỏi`.

## Câu hỏi
1. **Phạm vi phiếu (cổng A6).** Phiếu ghi `ban_mau_pos/**`, nhưng cấu hình cổng (`tu_chay/cau_hinh.json` dòng `file_luat`) coi cả `ban_mau_pos/**` là "file
   luật" — cổng đòi Phạm vi ghi ĐÚNG TÊN từng file. Việc này sửa đúng 3 file bản mẫu (phiếu A3 bắt buộc sửa bản mẫu trước; chủ quán đã "ok A"):
   `ban_mau_pos/ban_mau_pos.html`, `ban_mau_pos/thu/thu_hd.js`, `ban_mau_pos/DAC_TA.md`. Máy không được sửa phiếu.
   **Đề xuất:** chat thay dòng `- ban_mau_pos/**` trong `## Phạm vi` của `viec/HUY-LIEN-1/phieu.md` bằng ba dòng tên đúng ở trên, commit lên nhánh, rồi chạy lại
   `node tu_chay/cong.js tinh . 0bd4400^ HEAD viec/HUY-LIEN-1` — mong đợi hết 3 dòng A6. (Không cần `## Bài thử đỏ` / `## Bài thử cũ sửa`: bài của cổng
   `cong_cu/thu_HUYLIEN1.js` là bài MỚI, đỏ trên gốc — bang_chung_do.txt; `ban_mau_pos/thu/thu_hd.js` không phải bài của cổng (`thu_muc_bai_thu` chỉ
   `cong_cu/`) và cũng đỏ trên gốc.)

## Bài học
Sự cố của việc (gom ở bước 11.1):
- Kho mở ở dạng nông → npm test đỏ 3 bài đọc lịch sử git, mất một lượt chạy ~10 phút mới biết.
- Phát hiện "cùng khuôn" sai ở 2 màn Kho (chỉ grep giống chữ) — soát lần 1 bắt.
- Hồ sơ trỏ tới mục chưa có ("Kiểm", "CHƯA KIỂM", "Cổng") và giữ số cũ sau vòng sửa — soát lần 2 VÀ lần 3 bắt (hai lần trong cùng việc).
- Bài bản mẫu: phần tử DOM giả giữ một đối tượng qua mọi lần vẽ → đột biến "lấy ô trước khi vẽ lại" SỐNG (soát lần 2).
- Bài ô nhập gõ cả chuỗi một lần → đột biến `setGhiThem(v.trim())` SỐNG; bản sửa đầu (đưa sẵn chuỗi mỗi phím) vẫn SỐNG (soát lần 3 + tự đột biến).
- DAC_TA mục 7 (số chuẩn chay_thu.sh 224) quên sửa — soát lần 3 bắt.
- Phiếu ghi Phạm vi bằng glob cho file luật → cổng A6 đỏ, phải hỏi.
- Người gác chặn (phiên chính): B-PHANTICH ×2 (heredoc python ghép lệnh) · G0-NGOAI ×1 (gõ sai đường dẫn nháp) · B-CHUONGTRINH ×1 (`until` trong Monitor) ·
  GIT-LENH ×1 (`git rev-list`) · B-MANOI ×1 (script nháp ghi hồ sơ nhắc tên file được bảo vệ → ghi bằng công cụ Edit). Đã làm theo hướng dẫn từng lần.
- Đột biến BV-MAU-TU-CHON lần đầu LẠC (chuỗi thay của mình phá cú pháp).

Xếp ngăn:
- **KHOÁ (đã làm, trong Phạm vi):** `ban_mau_pos/thu/thu_hd.js:3–6` phần tử giả như DOM thật (gán innerHTML → id bên trong là phần tử mới) — ca đỏ trên
  gốc + VS-MAU-LAY-O-TRUOC-VE BẮT. `cong_cu/thu_HUYLIEN1.js` H8 gõ từng phím (chữ mới = chữ ô đang hiện + một phím) — đỏ trên gốc + VS-CAT-TRANG-KHI-GO BẮT.
- **KHOÁ (đề xuất, ngoài Phạm vi):**
  (a) hook mở phiên trong `tu_chay/`: kho nông (`git rev-parse --is-shallow-repository` = true) → tự tải đủ lịch sử hoặc báo ngay; ca đỏ: kho nông +
      `cong_cu/thu_BH2.js` đỏ `bad revision`.
  (b) `cong_cu/gia_lap/` khung chạy màn dùng chung (thay 6 bản chép: thu_GIAO3, HANCHO1, KHOSUALOAT2, TOPPING2, VOUCHER2, HUYLIEN1) có sẵn hàm gõ từng
      phím; ca đỏ: đột biến `setX(v.trim())` ở một ô nhập.
  (c) cổng: trang_thai.md phải có `## Kiểm` và `## CHƯA KIỂM` (không rỗng) trước khi báo xong; ca đỏ: trang_thai thiếu một trong hai.
  (d) `ban_mau_pos/chay_thu.sh` so dòng TỔNG với số trong `DAC_TA.md` mục 7, lệch là đỏ; ca đỏ: thêm một phép mà không sửa DAC_TA.
  (e) chat soạn phiếu: chạy cổng `tinh` trên commit PHIEU trước khi giao — Phạm vi có glob trùng file luật mà phiếu sẽ sửa → báo ngay; ca đỏ: phiếu này.
- **NGUYÊN TẮC (đề xuất cho KHUON_LOI.md, ngoài Phạm vi — gộp vào mục "Chặn" có sẵn, không mở mục mới vì file đã dài):**
  - K1 — "Câu 'đã ghi X ở mục Y' phải grep thấy mục Y; mục chưa tới lượt ghi 'chờ'. Sau MỖI vòng sửa grep lại mọi số trong ke_hoach + trang_thai + DAC_TA."
    Đã gây: HUY-LIEN-1 soát lần 2 và 3 (mục "Kiểm", "Cổng" chưa có; 224/231/234 lệch).
  - K4 — "Phát hiện 'cùng khuôn' ngoài Phạm vi phải kèm file:dòng chứng minh trạng thái lỗi xảy ra được (mặc định, thứ tự bước), không chỉ giống chữ."
    Đã gây: HUY-LIEN-1 ghi PhatSinh / TheNguyenLieu cùng khuôn — thật ra chọn sự cố trước / chọn sẵn.
  - K3 — "Bài ô nhập: gõ TỪNG PHÍM cộng vào chữ đang hiện, có dấu cách giữa và khoảng trắng đầu; phép mang tên hành vi ('không mất con trỏ') cần đột biến ĐẢO
    THỨ TỰ, không chỉ XOÁ." Đã gây: HUY-LIEN-1 ba đột biến SỐNG qua soát lần 2–3.
- **BỎ:** chặn của người gác (lỗi gõ lệnh của mình, mỗi loại một lần, hướng dẫn rõ) · đột biến LẠC do chuỗi thay sai cú pháp (đối chứng + LẠC đã bắt ngay).
- **Dọn:** CLAUDE.md §3/§9 ghi "186 phép của bản mẫu" đã cũ (đầu phiên 224, nay 235) — đề xuất trỏ tới `DAC_TA.md` mục 7 thay vì ghi số cứng.

## Báo cáo 7 mục
```
VIỆC:        HUY-LIEN-1 (đợt A) — Hộp Huỷ đơn: gõ lý do khi chưa chọn ô nào → tự chọn "Khác", nút Huỷ đơn sáng
ĐÃ SỬA:      ban_mau_pos/ban_mau_pos.html:527–531 — goGhiHuy (tự chọn Khác, vẽ lại, con trỏ về cuối chữ); :536 gợi ý ba nhánh, thoát dấu ", oninput mới
             client/src/components/HopHuyDon.jsx:61–62 — onChange tự chọn 'khac' khi chưa chọn + gợi ý ba nhánh; :1 chú thích đúng chỗ dựng
             client/dist — build lại (index-CkPzxW_y.js)
             ban_mau_pos/DAC_TA.md:62–63 dòng HUY-LIEN-1, :125 số chuẩn 235 · ban_mau_pos/thu/thu_hd.js +11 phép
             cong_cu/thu_HUYLIEN1.js (mới, 17 ca) · kiem_tra_truoc_khi_giao.js +1 dòng đăng ký
BÀI THỬ:     chạy trên bản chưa vá (cây 0bd4400) → ĐỎ: thu_HUYLIEN1 H1, H2b–d, H5a–b, H8 (10 · 7); thu_hd 8 phép (16 · 8).
             Sau khi vá → XANH: thu_HUYLIEN1 17 · 0; chay_thu.sh 235 · 0; đột biến 21 · BẮT 21; npm test --day-du PASS 210 · FAIL 0; cong.js chay ĐẠT
ĐÃ RÀ K4:    grep "HopHuyDon" client/src → 1 chỗ dựng (Orders.jsx:842; mở từ :732 và :185) — một chỗ sửa là đủ;
             grep "khungHuyDon" bản mẫu → 2 chỗ gọi cùng hàm (:747, :879); grep "'khac'" client/src → 6 file, chỉ HopHuyDon cùng khuôn
             (HopXinIn chọn sẵn; PhatSinh / TheNguyenLieu không có trạng thái "chưa chọn mà gõ"); grep 'value="${' bản mẫu → 7 chỗ, :536 đã
             thoát, :847 (ô tìm đơn) ghi Phát hiện
CHƯA KIỂM:   điện thoại thật + bàn phím tiếng Việt (Telex ghép chữ) — chủ quán thử A5; React thật (bài dùng bộ chạy hook tối giản; HopHuyDon chưa chạy
             trong trình duyệt); thử Chromium bản mẫu chỉ là script nháp, không phải phép; luồng "tải danh sách lý do lỗi" chấp nhận, không có ca.
             Cổng TĨNH còn đỏ A6 (Phạm vi phiếu — chờ chủ quán, ## Câu hỏi).
GIT:         14d8596e HUY-LIEN-1: vòng sửa 4 — hồ sơ (soát lần 3 nguyên văn, 21 đột biến, SỐ CA 17, SOÁT LẦN CUỐI: chat soát thay)
             382c053d HUY-LIEN-1: vòng sửa 4 — H8 gõ từng phím (dấu cách giữa không mất), bản mẫu ca " x" con trỏ cuối chữ thật, DAC_TA mục 7: 235
BÀI HỌC:     KHOÁ 7 (2 đã làm + 5 đề xuất) · NGUYÊN TẮC 3 (đề xuất) · BỎ 2 — chi tiết ở ## Bài học
```

HEAD ĐÃ KIỂM: 14d8596e

## Chat POS bàn 49 — ghép main 8121bc8c + gộp
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: 8e0e0b1e
