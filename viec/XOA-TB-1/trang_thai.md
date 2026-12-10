# XOA-TB-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (10.12.2026)
- Nhánh: viec/XOA-TB-1 · cây sạch · fetch được.
- HEAD 4e47147 · FETCH_HEAD 4e47147 → bằng nhau, không kéo.
- `git log --oneline -3`:
  - 4e47147 PHIEU: XOA-TB-1 — xoá tài khoản xoá máy nhận thông báo + báo trước quà đổi điểm chờ nhận
  - af67ebd Merge pull request #203 from pos-tuquyduong/viec/CHU-KHACH-1
  - ea1f8f3 PHIEU: CHU-KHACH-1 — chat bàn 49 ghép main 57c0a7d5, HEAD ĐÃ KIỂM 448e20ca

## Bước 2–3 — đọc + kế hoạch
- Phiếu: "kế hoạch NGẮN rồi LÀM TIẾP, không dừng chờ duyệt". Kế hoạch: `viec/XOA-TB-1/ke_hoach.md`.
- Agent phụ soát kế hoạch (chỉ đọc) — đã theo: (1) ca "tb_thiet_bi không khôi phục bằng file" ĐÃ CÓ ở `thu_THONGBAO1.js` T30 (`:654-665`) → bỏ ca R +
  đột biến BV-KHONG-KHOI-PHUC-MAY (kế hoạch ghi "chưa bài nào khoá" là SAI — grep chỉ tìm tên hằng); (2) "DELETE trước câu chặn" TRONG giao dịch là
  đột biến tương đương (rollback trả lại) → đột biến đặt NGOÀI giao dịch, trước `beginTransaction`; (3) B2c gọi thẳng cho cả TK_GIA_DINH (thêm B2e);
  (4) VS-DEM-TRUOC-HOAN dựng tất định (gọi tinhTrang TRƯỚC soDuVi); (5) sót đường `registrations.js` → ghi Phát hiện.

## Bước 4–5 — bài thử trước, rồi code
- `cong_cu/thu_XOATB1.js` (mới, 16 ca) đỏ trên gốc 6 ca (B1b, B3a, B2d, Q1, Q2, Q3); `thu_HOPDONG_KH.js` thêm ca v46 đỏ trên gốc (187/1).
- `thu_XOATK1.js` X1a (danh sách trắng ĐÚNG 8 trường) thêm `qua_hien_vat_cho_nhan` — LUAT §6.7; bản mới đỏ trên gốc (dựng `server/` của 4e47147 trong nháp, 110/1).
- Bằng chứng: `viec/XOA-TB-1/bang_chung_do.txt`.

## Chỗ vá → đột biến (`viec/XOA-TB-1/dot_bien.py`, 12/12 BẮT — cập nhật sau vòng sửa 3)
| Chỗ vá | Đột biến | Ca bắt |
|---|---|---|
| `xoaTaiKhoan` DELETE tb_thiet_bi theo khach_id | BV-XOA-MAY · VS-XOA-MAY-TAT-CA | B1b · B1c |
| xoá máy KHÔNG chặn khách không có máy (K5, vòng sửa 3) | VS-CHAN-KHI-KHONG-MAY | K5a (cả Q3) |
| DELETE sau câu chặn, trong giao dịch | VS-XOA-MAY-NGOAI-GD-TRUOC-CHAN · VS-XOA-MAY-SAU-COMMIT (vòng sửa 2) | B2c · B4 |
| bản chép `_sao_luu_<NNN>_tb_thiet_bi` (`bangChepCua`) | BV-BAN-CHEP-MAY | B3a |
| trường `qua_hien_vat_cho_nhan` | BV-TRUONG-MOI | Q1 |
| MỘT vị từ `DK_QUA_CHO_NHAN` (đếm) | VS-DEM-BO-HOAN · VS-DEM-BO-LOAI | Q2 |
| vị từ đếm theo ĐÚNG khách (vòng sửa 1) | VS-DEM-KHACH-KHAC | Q2 (Q5 khoá phiếu khách khác không bị huỷ) |
| đếm SAU `layDiemKhach` (hoàn phiếu quá hạn khi đọc) | VS-DEM-TRUOC-HOAN | Q2 |
| câu huỷ cùng vị từ (số huỷ = số đếm) | VS-HUY-KHAC-VI-TU | Q3 |

Tên đột biến (12): BV-XOA-MAY, VS-XOA-MAY-TAT-CA, VS-CHAN-KHI-KHONG-MAY, VS-XOA-MAY-NGOAI-GD-TRUOC-CHAN, VS-XOA-MAY-SAU-COMMIT, BV-BAN-CHEP-MAY, BV-TRUONG-MOI,
VS-DEM-BO-HOAN, VS-DEM-KHACH-KHAC, VS-DEM-BO-LOAI, VS-DEM-TRUOC-HOAN, VS-HUY-KHAC-VI-TU.

## Phát hiện (ngoài Phạm vi — không sửa)
- `server/routes/registrations.js:37` `CAU_XOA_KHACH_TRANG` xoá hẳn dòng `pos_customers` (khách đăng ký nhầm, chưa giao dịch); `DAU_VET_KHACH` (`:23-36`)
  không có `tb_thiet_bi` → khách đó từng đăng ký máy thì máy mồ côi (khach_id trỏ dòng đã xoá; id AUTOINCREMENT không cấp lại nên không gửi nhầm người).
  Đề xuất: thêm `['tb_thiet_bi', …]` theo id hoặc xoá máy cùng câu — việc sau.
- Đua hiếm: `POST /thiet-bi` đã qua xác thực TRƯỚC khi lệnh xoá tài khoản commit có thể ghi máy SAU đó (token 401 từ lần gọi kế). `thietBi.js` Cấm sửa →
  ghi CHƯA KIỂM. Cách bịt (việc sau): câu INSERT của thietBi.js kèm điều kiện `EXISTS (SELECT 1 FROM pos_customers WHERE id = ? AND phone NOT LIKE 'XOA-%')`.
- `viec/XOA-TK-1/dot_bien.py` VS-PHIEU-DA-NHAN / VS-PHIEU-DA-HOAN neo đúng chuỗi câu chọn phiếu cũ — nay là hằng `DK_QUA_CHO_NHAN` → hai neo đó hết
  khớp (bộ của việc đã gộp; `viec/HOC-2b/kiem_neo.py` chỉ quét 6 bộ, không có XOA-TK-1). Đột biến cùng nghĩa nay ở bộ XOA-TB-1 (VS-DEM-*, VS-HUY-KHAC-VI-TU).

## Soát độc lập — vòng 1 (agent /ra-soat, HEAD 85e06d7, nguyên văn phần kết luận)
```
KHÔNG ĐẠT. Code vá đúng, nhưng bài thử còn một lỗ (K3) cần một vòng sửa nhẹ. Không có lỗi tiền, điểm, ví hay bảo mật trong code.
LỖI TÌM ĐƯỢC (tóm tắt):
- cong_cu/thu_XOATB1.js:167-178 — không có ca "phiếu khách khác không đếm"; đột biến đếm-mọi-khách SỐNG (đã chạy, 16/0) — K3.
- viec/XOA-TB-1/ke_hoach.md §0 / §2 dòng B4 / §3 — câu "chưa bài nào khoá" sai, ca B4 và 4 tên đột biến không tồn tại, chưa sửa theo trang_thai — K1/K4.
- server/routes/kh/index.js:497-498 — chú thích chưa nhắc phiếu quà chờ nhận — K1 (nhẹ).
NGHI NGỜ: nguyên khối giao dịch chỉ khoá phía "trước chặn"; câu hợp đồng v46 về phiếu quá hạn hơi tuyệt đối; voucher_chua_dung có thể đua với bước hoàn
(ngoài phiếu, chưa đọc xetVoucherConDung).
NGHIỆM THU: 5/5 mục có bằng chứng phần bài thử · mục thiếu: không. Riêng K2 có bằng chứng nhưng còn lỗ K3 (lỗi 1). Phần còn lại của K4 là npm test,
--day-du, /ra-soat, /soat-bao-mat, cong.js chay: chưa tới bước.
CHƯA SOÁT ĐƯỢC: thu_HOPDONG_KH.js trên hợp đồng v45 gốc; npm test, --day-du, cong.js; Turso thật; xetVoucherConDung; đua POST /thiet-bi cùng lúc xoá.
BÀI HỌC:
- KHOÁ: mọi trường "đếm của khách" mới phải có ca "dữ liệu cùng loại của khách KHÁC có mặt trong kho" và đột biến bỏ vế customer_phone.
- NGUYÊN TẮC (KHUON_LOI K3): ca số đếm mà đọc TRƯỚC khi gieo dữ liệu thì không bắt được lỗi lọc — đọc sau khi đã có dữ liệu nhiễu.
- NGUYÊN TẮC (K1/K4): agent soát kế hoạch chỉ ra câu sai thì sửa luôn trong ke_hoach.md, không chỉ ghi ở trang_thai.
```

## Vòng sửa 1 (theo soát vòng 1) — commit 80b6d32
- Lỗi 1: ca Q5 (phiếu chờ nhận của SĐT khác gieo TRƯỚC khi đọc xem trước của Q; không đếm, không huỷ) + đột biến VS-DEM-KHACH-KHAC (BẮT ✗ Q2, đếm 3).
  Q5 đỏ trên gốc; bài 17/0 trên HEAD; đột biến 10/10.
- Lỗi 2: `ke_hoach.md` §0, §2 (B2, B4, Q), §3 sửa khớp thật.
- Lỗi 3: chú thích `server/routes/kh/index.js` nhắc phiếu quà chờ nhận.
- Nghi ngờ 1: lúc vòng sửa 1 ghi CHƯA KIỂM — soát lần 2 chỉ ra dựng được đột biến tất định → vòng sửa 2 đã khoá bằng ca B4 + VS-XOA-MAY-SAU-COMMIT.
- Nghi ngờ 2 (câu hợp đồng v46 "phiếu quá hạn được hoàn ngay lúc đọc"): đúng khi bước hoàn chạy được; hoàn hỏng (chỉ ghi log) thì phiếu đó vẫn được
  đếm VÀ vẫn bị huỷ → số đếm vẫn bằng số huỷ. Sửa câu hợp đồng cho khỏi tuyệt đối (dưới).
- Nghi ngờ 3 (voucher_chua_dung đọc song song với hoàn): trường cũ, ngoài phiếu → Phát hiện, không sửa.

## Soát bảo mật
Agent độc lập chỉ đọc (lời nhắc /security-review + Tiền lệ của kho), diff `4e47147^..HEAD -- server`, HEAD 81b061ce. Lỗ trước lọc: 0 · sau lọc: 0
(không có lỗ nào → không cần bước lọc). Báo cáo nguyên văn:

```
Không tìm thấy lỗ hổng nào.

Phạm vi đã đọc: `git diff 4e47147^ HEAD -- server` (server/routes/kh/index.js, server/utils/xoaTaiKhoan.js) và các chỗ dùng `tb_thiet_bi` (grep trong
server/). Các file khác (HOP_DONG_API_KH.md, cong_cu/thu_*.js, viec/XOA-TB-1/*) là tài liệu hoặc bài thử, nên không thuộc diện soát.

Từng thay đổi đã xét:
- server/routes/kh/index.js:499-508, GET /toi/truoc-khi-xoa: trường mới qua_hien_vat_cho_nhan lấy từ xoaTK.tinhTrang(req.khach), tức là SĐT và id đều
  lấy từ token khách, không lấy từ tham số hay thân yêu cầu. Trường này chỉ là số phiếu quà của chính khách đó, không lộ dữ liệu khách khác. Lỗi vẫn đi
  qua loiMayChu. Việc gọi tinhTrang sau layDiemKhach thay vì chạy song song chỉ đổi thứ tự đọc, không ảnh hưởng bảo mật.
- server/utils/xoaTaiKhoan.js, hằng DK_QUA_CHO_NHAN: điều kiện chỉ dùng tham số ? và được dùng chung cho câu đếm (tinhTrang) và câu huỷ (boGiaTri).
  Tham số truyền vào là kh.phone (lấy từ token) hoặc k như trước. Không có chỗ chèn SQL.
- server/utils/xoaTaiKhoan.js:243-246, DELETE FROM ${ten} WHERE khach_id = ?:
  - Tên bảng ghép thẳng vào câu SQL nhưng chỉ có thể là hằng 'tb_thiet_bi' hoặc tên đọc từ sqlite_master (bản chép _sao_luu_NNN_tb_thiet_bi do bước
    nâng cấp tạo), nên người dùng không điều khiển được.
  - khach_id lấy từ kh.id của token.
  - Lệnh xoá nằm sau câu chặn (changes !== 1 thì rollback và trả về sớm) và trong cùng giao dịch. Vì vậy không có đường xoá máy nhận thông báo của
    khách khác, và không xoá khi bị chặn.
- bangChepCua: đây chỉ là việc tách đoạn đọc danh sách bản chép thành hàm riêng, câu SQL và cách lọc giữ nguyên như bản cũ trong anDanh.

Không có trường hợp nào thuộc các tiền lệ của kho:
- không có webhook mới;
- không nhận số tiền hay điểm từ máy khách;
- không có cửa mới đọc hoặc sửa dữ liệu của người khác qua tham số;
- không có mã ngắn mới;
- không lộ khoá hay token: câu trả lời không chứa dia_chi, p256dh hay auth.
```

SOÁT BẢO MẬT: ĐẠT

## Soát độc lập — vòng 2 (agent /ra-soat, HEAD efb21cce, trích nguyên các mục chính)
```
KHÔNG ĐẠT (chỉ lỗi NHẸ, hồ sơ — code + bài thử đúng)
LỖI TÌM ĐƯỢC:
- viec/XOA-TB-1/trang_thai.md:23-35 — NHẸ — K1/K3 (luật bổ sung 11.11: "sau mỗi vòng sửa cập nhật lại MỌI số trong báo cáo"). Tiêu đề bảng vẫn ghi
  "9/9 BẮT", bảng "Chỗ vá → đột biến" chưa có dòng VS-DEM-KHACH-KHAC → Q2/Q5, danh sách "Tên đột biến" (:34-35) vẫn 9 tên.
NGHI NGỜ:
1. Vế "SAU câu chặn" của K1 đã khoá; vế "trong CÙNG giao dịch" thì chưa. Đột biến "DELETE bằng kết nối chung SAU tx.commit()" sẽ SỐNG. ... K3 chỉ cho
   ghi CHƯA KIỂM khi không dựng được đột biến đỏ tất định, mà đột biến này dựng được (trigger RAISE).
2. xoaTaiKhoan.js:244-246 — DELETE trên bản chép _sao_luu_*_tb_thiet_bi không kiểm cột có thật hay không, khác khuôn cotCua của anDanh. Hôm nay an toàn
   (047 tạo khach_id NOT NULL; chưa bước nào chép tb_thiet_bi). Rủi ro thấp.
3. Khách có SĐT không hợp lệ (dữ liệu cũ chỉnh tay): anDanh return sớm → boGiaTri không huỷ phiếu nào, nhưng tinhTrang vẫn đếm → số báo trước ≠ số huỷ.
   Không ca nào khoá lý do đưa DELETE ra ngoài anDanh. Rất hiếm — chỉ ghi Phát hiện.
4. Đua POST /thiet-bi (đã ghi Phát hiện). 5. Neo viec/XOA-TK-1/dot_bien.py VS-PHIEU-DA-NHAN / VS-PHIEU-DA-HOAN khớp 0 lần (đã ghi Phát hiện).
NGHIỆM THU: 5/5 mục có bằng chứng · mục thiếu: không. (npm test, --day-du, cong.js chay: chưa tới bước)
CHƯA SOÁT ĐƯỢC: npm test, --day-du, cong.js chay; Turso thật / Render; thu_HOPDONG_KH.js trên v45 gốc; đua POST /thiet-bi; đua giao quà ở quầy giữa
lúc xem trước và lúc xoá (bản chất màn xem trước).
BÀI HỌC:
- KHOÁ: bộ đột biến tự in bảng "chỗ vá → đột biến → ca" từ DOT_BIEN, và có phép kiểm so số tên đột biến trong trang_thai với dot_bien.py.
- NGUYÊN TẮC (K3): "trong CÙNG giao dịch" có hai vế — trước câu chặn (ca chặn → rollback) và sau (ca "bước sau ném lỗi → rollback", trigger RAISE).
- NGUYÊN TẮC (K1): lý do kiến trúc ghi trong kế hoạch cũng là khẳng định — cần một ca khoá, hoặc ghi rõ là chưa khoá.
```

## Vòng sửa 2 (theo soát vòng 2) — commit 8e225ff1 + hồ sơ
- Lỗi (hồ sơ): bảng "Chỗ vá → đột biến", tiêu đề, danh sách tên cập nhật đủ 11; `ke_hoach.md` thêm B4 + VS-XOA-MAY-SAU-COMMIT.
- Nghi ngờ 1: ca B4 (trigger `BEFORE DELETE ON tb_thiet_bi` RAISE → xoaTaiKhoan ném; khách GIỮ SĐT, không nhật ký, máy còn) — đỏ trên gốc (gốc xoá thành
  công: phone XOA-6, nhật ký 1); đột biến VS-XOA-MAY-SAU-COMMIT BẮT ✗ B4. Bài 18/0, đột biến 11/11.
- Nghi ngờ 2, 3 → Phát hiện (dưới), không sửa: chỉ đụng dữ liệu không có trên production hôm nay.

## Phát hiện (bổ sung sau soát vòng 1–2)
- `GET /toi/truoc-khi-xoa`: `voucher_chua_dung` (`layVoucherKhach`) vẫn đọc SONG SONG với `layDiemKhach` (bên hoàn voucher-quà quá hạn) — cùng khuôn đua đã
  sửa cho `qua_hien_vat_cho_nhan`; trường cũ, ngoài phiếu, chưa đọc `xetVoucherConDung` để biết có đua thật không.
- `xoaTaiKhoan.js` câu xoá máy trên bản chép không kiểm cột (`cotCua`) — hôm nay mọi bản chép tb_thiet_bi (nếu có) đều có `khach_id` (047 NOT NULL).
- Khách có SĐT không hợp lệ (file cũ chỉnh tay): `anDanh` return sớm → phiếu không đổi sang K → `boGiaTri` không huỷ, nhưng xem trước vẫn đếm (số báo ≠
  số huỷ). Máy vẫn bị xoá (DELETE theo id, nằm ở xoaTaiKhoan — chưa có ca khoá vị trí này).

## Soát độc lập — vòng 3 (agent /ra-soat, HEAD b020dbb0, trích nguyên các mục chính)
```
KHÔNG ĐẠT (chỉ còn lỗi NHẸ: hồ sơ và bộ đột biến. Code vá và bài thử đúng, không lỗi nào đụng tiền, điểm, ví hay bảo mật. Theo LUAT §6.5, đây là lần
soát cuối chỉ còn lỗi NHẸ, nên phiên chính làm luôn vòng sửa 4.)
LỖI TÌM ĐƯỢC:
1. viec/XOA-TB-1/ke_hoach.md:8-16 — §0 trích số dòng của hai file đang sửa theo bản GỐC 4e47147 nhưng không ghi là gốc, và chưa kiểm lại ở commit
   cuối — K1 (TU-CHAY-6) — NHẸ.
2. viec/XOA-TB-1/trang_thai.md:39 — ghi "DAU_VET_KHACH (:22-35)", thực tế registrations.js:23-36 — K1 — NHẸ.
3. viec/XOA-TB-1/dot_bien.py:22-46 và ke_hoach.md §5 — luồng "không bị chặn" (K5a, B1) chưa có đột biến nào (K3 TU-CHAY-5). Đã dựng thử "ném lỗi khi
   DELETE tb_thiet_bi không xoá dòng nào" → BẮT ✗ Q3, ✗ K5a. Chỉ thiếu đăng ký vào dot_bien.py (VS-CHAN-KHI-KHONG-MAY) — K3/K5 — NHẸ.
NGHI NGỜ: câu hợp đồng v46 "số luôn bằng số bị huỷ" chỉ đúng tại lúc đọc; bang_chung_do.txt:76 npm test không ghi HEAD và cảnh báo là gì; DELETE bản
chép không kiểm cột (đã Phát hiện); đua POST /thiet-bi (đã Phát hiện).
NGHIỆM THU: 5/5 mục có bằng chứng · mục thiếu: không. (chưa tới bước: --day-du, cong.js chay)
CHƯA SOÁT ĐƯỢC: npm test / --day-du / cong.js chay; Turso thật trên Render; đua với POST /thiet-bi và giaoQua ở quầy; nội dung dòng CẢNH BÁO npm test.
BÀI HỌC:
- KHOÁ: dot_bien.py phải có ít nhất một đột biến cho mỗi luồng "không bị chặn" ở §5 của ke_hoach.md; có thể thêm phép cổng: mỗi ca K5 trong kế
  hoạch phải xuất hiện làm mẫu trong DOT_BIEN.
- NGUYÊN TẮC (K1): mục "Code đã đọc" của kế hoạch ghi rõ mã commit gốc của số dòng, hoặc cập nhật ở commit cuối.
- NGUYÊN TẮC (K1): câu hợp đồng về một số đếm xem trước nói rõ "tại lúc đọc", không viết "luôn".
```

## Vòng sửa 3 — chat soát thay (LUAT_XAY_APP §6.5: hết 3 lần soát, lần cuối chỉ còn lỗi NHẸ) — commit 94d8f8a6
- Lỗi 1: tiêu đề §0 `ke_hoach.md` ghi "số dòng theo GỐC 4e47147".
- Lỗi 2: `registrations.js:23-36`.
- Lỗi 3: đột biến VS-CHAN-KHI-KHONG-MAY (BẮT ✗ K5a, HTTP 500) — bộ đột biến 12/12; bảng + danh sách tên cập nhật.
- Nghi ngờ (hợp đồng): câu v46 nay ghi "ảnh TẠI LÚC ĐỌC = số sẽ bị huỷ nếu xoá ngay lúc đó"; `thu_HOPDONG_KH.js` 188/0.
- Không gọi agent soát nữa.
SOÁT LẦN CUỐI: chat soát thay

## Bước 6 — kiểm
- `npm test` (kho đã `git fetch --unshallow`): PASS 214 · FAIL 0 · CẢNH BÁO 1 (HEAD efb21cce). Lần đầu trên kho NÔNG: 3–4 bài đọc lịch sử git cũ (thu_BH2 G1
  "bad revision cbbb809", thu_SAOLUUDEM1 B3, thu_NDAPI1 A2) đỏ "không đo được" — không do việc này; tải đủ lịch sử thì xanh.
- `npm test -- --day-du`: PASS 218 · FAIL 0 · CẢNH BÁO 1 (chạy trong khoảng HEAD b020dbb0 → 94d8f8a6; sau đó chỉ đổi viec/ + câu chữ hợp đồng, thu_HOPDONG_KH 188/0).
- Không đụng `client/src/` → không build.
- Tự rà: code thêm ~21 dòng server (ngân sách ~40); không code chết; `bangChepCua` dùng 2 chỗ; `DK_QUA_CHO_NHAN` dùng 2 chỗ.

## Nghiệm thu — đếm từng mục
- K1 xoá MỌI máy, cùng giao dịch, sau câu chặn, cả bản chép; chặn → máy còn: B1a/B1b/B1c, B3a/B3b, B2a/B2b (qua cửa), B2c/B2e (câu ghi có chặn, gọi thẳng),
  B2d, B4 (câu xoá máy hỏng → cả lần xoá rollback) — `cong_cu/thu_XOATB1.js`; đột biến BV-XOA-MAY, VS-XOA-MAY-TAT-CA, VS-XOA-MAY-NGOAI-GD-TRUOC-CHAN,
  VS-XOA-MAY-SAU-COMMIT, BV-BAN-CHEP-MAY. `chayLaiAnDanh`: tb_thiet_bi trong BANG_KHONG_KHOI_PHUC (`backup.js:224`), đã khoá ở `thu_THONGBAO1.js` T30 (138/0).
- K2 `qua_hien_vat_cho_nhan` số nguyên, một vị từ, so bằng số huỷ: Q1 (0), Q2 (2 — loại trừ đã nhận / đã hoàn / voucher / quá hạn hoàn khi đọc), Q3 (số huỷ
  = trường, so_voucher 2), Q4 (trường cũ còn), Q5 (phiếu khách khác) — đột biến BV-TRUONG-MOI, VS-DEM-BO-HOAN, VS-DEM-KHACH-KHAC, VS-DEM-BO-LOAI,
  VS-DEM-TRUOC-HOAN, VS-HUY-KHAC-VI-TU. `thu_XOATK1.js` X1a danh sách trắng 9 trường (111/0).
- K3 hợp đồng: PHIEN_BAN 46 (TẠM), dòng bảng + khối máy đọc, "Ghi chú v46" (trường + máy nhận thông báo), câu Ghi chú v38, nhật ký v46 — ca v46 của
  `thu_HOPDONG_KH.js` đỏ trên gốc (187/1), xanh HEAD (188/0).
- K4 bài thử đỏ trên gốc (10/8), đột biến 12/12, `npm test` + `--day-du` xanh, /ra-soat 3 lần (lần cuối chỉ lỗi NHẸ → chat soát thay), /soat-bao-mat
  ĐẠT, `cong.js chay` — dòng dưới.
- K5 không chặn oan: K5a (khách không máy, không phiếu → 200) + đột biến VS-CHAN-KHI-KHONG-MAY; B1a (có máy, không phiếu → 200).

## Bài học (bước 11)
Sự cố của việc này: (a) kế hoạch ghi "chưa bài nào khoá tb_thiet_bi không khôi phục" — sai, T30 đã có (grep chỉ tên hằng); (b) soát 1: số đếm thiếu ca
"dữ liệu của khách khác" (đột biến đếm-mọi-khách sống); (c) soát 2: hồ sơ lệch số đột biến sau vòng sửa; "cùng giao dịch" chỉ khoá vế trước câu chặn;
(d) soát 3: luồng K5 chưa có đột biến; số dòng kế hoạch theo gốc không ghi rõ; (e) người gác chặn 9 lệnh (B-PHANTICH ×4: chạy script kèm `| sed`, `;`, hai
lệnh nối; B-BIMAT-CHU ×2: chạy bài có cụm bí mật trước khi commit, và một lệnh ghi hồ sơ có chữ đó; SED-I; B-CD-VITRI; GIT-TUYCHON `git -C`) — đều do viết
lệnh ghép, sửa bằng lệnh đơn; (f) `npm test` đỏ 3 bài vì kho nông.
- KHOÁ (ngoài Phạm vi — đề xuất): `tu_chay/cong.js` thêm phép: số tên trong `DOT_BIEN` của `viec/<MÃ>/dot_bien.py` = số tên liệt kê ở `trang_thai.md`
  ("Tên đột biến (N)") — ca đỏ: trang_thai ghi 9 tên khi dot_bien có 10 (soát 2 của việc này). Lý do: hai lần soát liền bắt hồ sơ lệch số.
- KHOÁ (ngoài Phạm vi — đề xuất): `kiem_tra_truoc_khi_giao.js` / `tu_chay/cong.js` thấy kho nông (`git rev-parse --is-shallow-repository` = true) thì báo
  rõ "kho nông — chạy git fetch --unshallow" thay vì để 3 bài báo "bad revision" — ca đỏ: kho nông của phiên này.
- NGUYÊN TẮC (KHUON_LOI K3, ngoài Phạm vi — đề xuất GỘP vào dòng K3 sẵn có): "Số đếm / danh sách theo khách: ca phải có dữ liệu CÙNG LOẠI của khách KHÁC
  gieo TRƯỚC lúc đọc + đột biến bỏ vế khách (XOA-TB-1 Q5). 'Trong cùng giao dịch' có hai vế: trước câu chặn (ca chặn → rollback) và sau (trigger RAISE làm
  bước sau ném → không mất gì) (XOA-TB-1 B4)."
- NGUYÊN TẮC (K1, ngoài Phạm vi — đề xuất gộp vào dòng TU-CHAY-6 sẵn có): "Agent soát kế hoạch chỉ ra câu sai → sửa NGAY trong ke_hoach.md; số dòng trong
  'Code đã đọc' ghi rõ mã commit gốc."
- BỎ: người gác chặn lệnh ghép — luật đã rõ trong skill (lệnh chạy script đứng một mình), lỗi thao tác, không cần luật mới.
- Dọn: không thấy lời dặn nào trong KHUON_LOI.md / CLAUDE.md có phép kiểm làm thay mới trong việc này. KHUON_LOI.md 119/120 dòng — hai NGUYÊN TẮC trên phải
  GỘP vào K3 / K1 sẵn có (không thêm dòng).
- Dòng CẢNH BÁO 1 của npm test: `! route GET có lệnh ghi (1) — packages.js:196` — file không thuộc việc này (có sẵn trước, việc này không đụng packages.js).

## Cổng (bước 11.4) — HEAD af8c9f67, cây sạch
`node tu_chay/cong.js chay . 4e47147^ HEAD viec/XOA-TB-1`
✓ CỔNG CHẠY ĐẠT

## Báo cáo (CLAUDE.md §7)
```
VIỆC:        XOA-TB-1 — xoá tài khoản xoá luôn máy nhận thông báo + báo trước "quà đổi điểm chờ nhận"
ĐÃ SỬA:      server/utils/xoaTaiKhoan.js xoaTaiKhoan — sau anDanh (sau câu chặn, trong giao dịch) DELETE tb_thiet_bi + mọi bản chép
               _sao_luu_<NNN>_tb_thiet_bi theo khach_id; hàm bangChepCua (anDanh dùng lại); hằng DK_QUA_CHO_NHAN — một vị từ cho đếm (tinhTrang.quaCho)
               và câu huỷ (boGiaTri)
             server/routes/kh/index.js GET /toi/truoc-khi-xoa — tinhTrang gọi SAU layDiemKhach (phiếu quá hạn đã hoàn khi đọc), trả qua_hien_vat_cho_nhan
             HOP_DONG_API_KH.md — PHIEN_BAN 46 (TẠM), bảng + khối máy đọc, Ghi chú v46, câu Ghi chú v38, nhật ký v46
             cong_cu/thu_XOATB1.js (mới, 18 ca) · thu_HOPDONG_KH.js (ca v46) · thu_XOATK1.js (X1a danh sách trắng 9 trường)
BÀI THỬ:     chạy trên bản chưa vá → ĐỎ ở thu_XOATB1 B1b, B3a, B2d, B4, Q1, Q2, Q3, Q5 (10/8); thu_HOPDONG_KH v46 (187/1); thu_XOATK1 X1a (110/1)
             sau khi vá → XANH 18/0, 188/0, 111/0; thu_THONGBAO1 138/0; đột biến 12/12 BẮT; npm test 214/0, --day-du 218/0; cổng ĐẠT
ĐÃ RÀ K4:    grep "tb_thiet_bi" trong server/ → 7 dòng / 5 file (thietBi.js đăng ký + gỡ, thongBao.js gửi + gỡ máy hỏng, backup.js sao lưu + không
             khôi phục, 047 tạo bảng, xoaTaiKhoan.js chỗ vá) — chỉ đường xoá tài khoản thiếu, đã vá; grep "chua_nhan" xoaTaiKhoan.js → 2 chỗ (hằng + khoá
             chống đua theo id); grep "DELETE FROM pos_customers" → registrations.js:37 (ngoài Phạm vi → Phát hiện)
CHƯA KIỂM:   Turso thật trên Render (chỉ thử libsql file); đua POST /thiet-bi đã qua xác thực trước khi lệnh xoá commit → máy mồ côi (thietBi.js Cấm sửa,
             không dựng được ca tất định); đua quầy trao quà giữa lúc xem trước và lúc xoá (bản chất màn xem trước); App KH chưa hiện dòng mới
             (việc của chat App KH); hợp đồng v46 là số TẠM
GIT:         af8c9f67 XOA-TB-1: kiem, nghiem thu, bai hoc
             43dc7c3e XOA-TB-1: ghi soat lan 3 + vong sua 3 (chat soat thay)
BÀI HỌC:     KHOÁ 2 · NGUYÊN TẮC 2 · BỎ 1 — chi tiết ở ## Bài học của trang_thai.md (bước 11 /lam-viec)
```
HEAD ĐÃ KIỂM: af8c9f67

## Chat POS bàn 50 — ghép main af67ebd7 + gộp
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: 5cf54ff2
