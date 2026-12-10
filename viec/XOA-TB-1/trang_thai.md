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

## Chỗ vá → đột biến (`viec/XOA-TB-1/dot_bien.py`, 9/9 BẮT)
| Chỗ vá | Đột biến | Ca bắt |
|---|---|---|
| `xoaTaiKhoan` DELETE tb_thiet_bi theo khach_id | BV-XOA-MAY · VS-XOA-MAY-TAT-CA | B1b · B1c |
| DELETE sau câu chặn, trong giao dịch | VS-XOA-MAY-NGOAI-GD-TRUOC-CHAN | B2c |
| bản chép `_sao_luu_<NNN>_tb_thiet_bi` (`bangChepCua`) | BV-BAN-CHEP-MAY | B3a |
| trường `qua_hien_vat_cho_nhan` | BV-TRUONG-MOI | Q1 |
| MỘT vị từ `DK_QUA_CHO_NHAN` (đếm) | VS-DEM-BO-HOAN · VS-DEM-BO-LOAI | Q2 |
| đếm SAU `layDiemKhach` (hoàn phiếu quá hạn khi đọc) | VS-DEM-TRUOC-HOAN | Q2 |
| câu huỷ cùng vị từ (số huỷ = số đếm) | VS-HUY-KHAC-VI-TU | Q3 |

Tên đột biến: BV-XOA-MAY, VS-XOA-MAY-TAT-CA, VS-XOA-MAY-NGOAI-GD-TRUOC-CHAN, BV-BAN-CHEP-MAY, BV-TRUONG-MOI, VS-DEM-BO-HOAN, VS-DEM-BO-LOAI,
VS-DEM-TRUOC-HOAN, VS-HUY-KHAC-VI-TU.

## Phát hiện (ngoài Phạm vi — không sửa)
- `server/routes/registrations.js:37` `CAU_XOA_KHACH_TRANG` xoá hẳn dòng `pos_customers` (khách đăng ký nhầm, chưa giao dịch); `DAU_VET_KHACH` (`:22-35`)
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
- Nghi ngờ 1 → CHƯA KIỂM (báo cáo): xoá máy NGOÀI giao dịch SAU commit không ca nào phân biệt (khác ở chỗ không nguyên khối khi máy chủ sập giữa
  chừng); không có ca "bước sau DELETE ném lỗi → rollback → máy còn".
- Nghi ngờ 2 (câu hợp đồng v46 "phiếu quá hạn được hoàn ngay lúc đọc"): đúng khi bước hoàn chạy được; hoàn hỏng (chỉ ghi log) thì phiếu đó vẫn được
  đếm VÀ vẫn bị huỷ → số đếm vẫn bằng số huỷ. Sửa câu hợp đồng cho khỏi tuyệt đối (dưới).
- Nghi ngờ 3 (voucher_chua_dung đọc song song với hoàn): trường cũ, ngoài phiếu → Phát hiện, không sửa.
