# QUYEN-THEM-1 — Trao quyền thêm cho từng quản lý (chỉ chủ quán thấy) + PIN duyệt riêng cho mọi quản lý

<!-- Chat POS bàn 52 soạn 22.12.2026. Chủ quán duyệt hành vi qua bản chạy thử https://claude.ai/artifact/BUKu8muXNiEtJR1oQjmbEL (bản 3, "đúng màn thật").
     Trả lời nguyên văn: "QLCC: 3A · bảng: −Cài đặt kho, thẻ nguyên liệu, hao hụt" (19:13) · "QLCC2: 1B · 2A · bảng: theo đề xuất" (19:29, kèm "Nhân viên không được biết
     có những quyền gì chỉ có tôi là nhìn thấy") · "QLCC3: 1B (Nên có dòng nhỏ trong tài khoản của nv đó để họ biết họ được làm gì.) · 2A" + "Tốt nhất là không hiện màn
     không phải có thông báo" (19:39).
     Việc BẢO MẬT / PHÂN QUYỀN → **CHỜ DUYỆT KẾ HOẠCH** + Bảng tình huống lỗi. Model: **Opus**. Lần chạy đầu: đọc + `ke_hoach.md` rồi DỪNG. -->

## Chủ quán đã chốt (LUẬT — không hỏi lại)
1. **Trao quyền ĐÍCH DANH, không thêm cấp mới.** Người được trao vẫn là `manager`. Chủ quán mở Tài khoản nhân viên → bấm một quản lý → hồ sơ có mục **"★ Quyền thêm"**:
   mỗi quyền một công tắc. Bật = người đó làm được việc đó; tắt = thu lại. Mọi lần bật / tắt ghi nhật ký (ai, lúc nào, quyền gì, bật / tắt).
2. **Chỉ chủ quán THẤY phần trao quyền:** mục ★ Quyền thêm, nhãn "★ +N quyền" ở danh sách nhân viên, và danh sách các quyền có thể trao — chỉ hiện với `owner`.
   Máy chủ chặn đọc / ghi danh sách trao quyền với mọi vai khác (kể cả quản lý được trao "Tạo / khoá tài khoản nhân viên").
3. **Người được trao thấy MỘT dòng nhỏ trong tài khoản của CHÍNH mình** liệt kê đúng các việc mình được trao thêm (QLCC3 1B). Không thấy quyền của người khác,
   không thấy danh sách các quyền chưa được trao.
4. **Màn "Ai được làm gì" chỉ chủ quán mở được** (QLCC3 2A): bỏ khả năng xem của quản lý (ô `manage_permissions` không còn trao cho vai nào khác `owner`).
5. **Không có quyền thì KHÔNG HIỆN** — nút, ô menu, màn, khối không có quyền thì ẩn hẳn; không hiện màn / câu "Bạn không có quyền…". (Máy chủ vẫn trả 403 khi bị gọi thẳng.)
6. **Danh sách quyền trao được** (bảng chủ quán duyệt; tên hiển thị như cột trái). Mỗi dòng hôm nay là chỗ "chỉ chủ quán" ghi cứng trong code → kế hoạch dò ĐỦ chỗ thật
   (grep `role === 'owner'`, `checkRole('owner')`, `CHU_QUAN`, `chiChuQuan`… ở `server/` và `client/src/`) và gán từng chỗ vào đúng một quyền:
   | Quyền | Đề xuất bật sẵn khi trao? |
   |---|---|
   | Gửi thông báo cho khách (và gửi thử) | — (mọi quyền mặc định TẮT; chủ quán tự bật từng người) |
   | Cài đặt máy in, trạm in | |
   | Cài đặt giao việc (Việc) | |
   | Khôi phục giá trị cài đặt cũ (nhật ký cài đặt) | |
   | Tạo / khoá tài khoản nhân viên (chỉ CẤP DƯỚI — xem luật 9; KHÔNG tạo / sửa chủ quán hay quản lý khác, KHÔNG nâng vai, KHÔNG trao quyền) | |
   | Hoá đơn, đánh giá Google, nhãn "Mới" trên App | |
   | Cài đặt kho, thẻ nguyên liệu, hao hụt | |
   | Làm lại ly vượt hạn mức không cần duyệt | |
   | Hoàn tiền làm thẳng, không cần duyệt — **tiền** | |
   | Đợt giảm giá, Giờ vàng — **tiền** | |
   | Quà chào mừng, giới thiệu bạn, trần tặng điểm — **tiền** | |
   | Gói nạp tiền, gift card (cài + in lại phiếu) — **tiền** | |
   | Cài đặt "bán không kiểm kho", đổi quà, thẻ & ví — **tiền** | |
   | Hộ kinh doanh, kênh bán sàn — **tiền** | |
   | Xoá tài khoản khách | |
7. **Luôn CHỈ chủ quán — không trao được:** PIN chủ quán / đổi PIN chủ quán · bật / tắt Quyền thêm cho người khác · màn "Ai được làm gì" · sao lưu, khôi phục, khoá sao lưu tự
   động · xoá dữ liệu thử (Đơn thử) · cấp / thu hồi Kim Cương (CLAUDE.md §5.6) · nạp tiền tay / chỉnh số dư ví tay.
8. **PIN duyệt cho MỌI quản lý** (QLCC2 2A): mỗi `manager` có PIN 6 số riêng, tự đặt ở lần đầu bấm Duyệt (hộp Cần duyệt, Hoàn tiền, "Huỷ — đã hoàn tiền ngoài máy" — mọi chỗ
   đang gọi `server/utils/xacNhanDuyet.js` `xacNhanNguoiDuyet`), thay cho gõ lại mật khẩu đăng nhập. Lưu dạng băm như PIN chủ quán; gõ sai nhiều lần khoá tạm bằng bộ đếm
   có sẵn; quên → chủ quán "Đặt lại PIN duyệt" trong hồ sơ người đó (xoá PIN, lần Duyệt tới đặt lại). Chủ quán vẫn duyệt bằng PIN chủ quán. Nhật ký ghi ai duyệt.

9. **Quản lý được trao "Tạo / khoá tài khoản nhân viên" chỉ thấy MÌNH và CẤP DƯỚI** (chủ quán 23.12, MT 1A): màn Tài khoản nhân viên của người đó liệt kê đúng
   tài khoản của chính mình + mọi tài khoản vai thấp hơn `manager`; KHÔNG thấy quản lý đồng cấp, KHÔNG thấy chủ quán (ẩn hẳn — luật 5). Thêm được nhân viên mới
   (vai chọn được chỉ gồm vai dưới `manager`), sửa / khoá / mở khoá / đặt lại mật khẩu chỉ cấp dưới. Máy chủ lọc danh sách và chặn ghi theo cùng một vị từ
   "cấp dưới" (gọi thẳng `GET /users`, `PUT /users/:id` cho đồng cấp / chủ quán → 403 hoặc không có trong danh sách; K4: mọi cửa `/users*`).
   Tài khoản của chính mình: chỉ đổi mật khẩu của mình như hôm nay, không tự đổi vai.
10. **Chữ dòng nhỏ của người được trao** (chủ quán 23.12): **"★ Bạn được trao thêm quyền: …"** (thay "Chủ quán giao thêm" ở bản demo).
11. **Bản demo chính xác chủ quán đã duyệt 23.12 (MT 1A):** https://claude.ai/artifact/9hH3Vjh1i5jmKaftoYrrZq — ảnh 1–5 (danh sách ★ +N quyền, hộp Sửa nhân viên có
   ★ Quyền thêm + PIN duyệt ngay dưới ô Vai trò, dòng nhỏ trong menu, ô Cài đặt tự hiện, màn Tài khoản nhân viên của quản lý). Áp luật 9–10 lên ảnh 3 và 5.

## Nghiệm thu
- Máy chủ: `checkPermission` / mọi chỗ "chỉ chủ quán" (mục 6) cho qua khi `owner` HOẶC người dùng có quyền thêm tương ứng; chỗ ở mục 7 chỉ `owner`. Một hàm chung
  (vd `server/utils/quyenThem.js` `duocLam(user, ma)`) — không rải so sánh vai (LUAT §2).
- Trao / thu có hiệu lực ngay ở lần gọi kế tiếp (không cần đăng nhập lại); khoá tài khoản / đổi vai vẫn như cũ (tăng `phien_so`).
- Giao diện: đúng bản chạy thử bản 3 — hồ sơ quản lý có ★ Quyền thêm (chỉ owner), nhãn ★ +N (chỉ owner), dòng nhỏ "Bạn được chủ quán giao thêm: …" trong tài khoản của
  chính người được trao, menu chỉ hiện ô người đó làm được; màn / nút không có quyền ẩn hẳn.
- PIN duyệt: đặt lần đầu, duyệt bằng PIN, sai → khoá tạm, chủ quán đặt lại; mật khẩu đăng nhập không còn dùng để duyệt.
- Bài thử đỏ trên gốc → xanh; đột biến cho TỪNG vế kiểm (owner / có quyền / không quyền / quyền mục 7) bắt được (K3, KHUON_LOI bổ sung 11.11).
- K5: owner, quản lý không được trao, nhân viên — mọi việc đang làm được hôm nay vẫn làm được y như cũ (liệt kê từng luồng, mỗi luồng một ca "phải KHÔNG bị chặn").
- Ghi 1–3 thao tác chủ quán thử tay trên điện thoại.

## Bảng tình huống lỗi phải giả lập (tối thiểu — kế hoạch thêm)
| Tình huống | Phải đúng |
|---|---|
| Quản lý tự gọi API trao quyền cho chính mình / người khác | 403 |
| Quản lý được trao "Tạo / khoá tài khoản" tạo tài khoản `owner`, đổi vai ai đó lên `owner`, hoặc đọc danh sách quyền thêm của người khác | 403 |
| Quản lý được trao "Hoàn tiền làm thẳng" rồi bị thu lại giữa ca, thao tác tiếp | 403 ngay lần gọi sau |
| Nhân viên (`staff`) được trao quyền bằng cách sửa yêu cầu gửi lên | không được — chỉ trao cho `manager` (hoặc kế hoạch đề xuất khác, chủ quán duyệt) |
| Gọi thẳng API một việc mục 7 bằng tài khoản quản lý có mọi quyền thêm | 403 |
| Quản lý chưa đặt PIN duyệt bấm Duyệt | buộc đặt PIN trước, không duyệt được bằng mật khẩu |
| Gõ sai PIN duyệt nhiều lần | khoá tạm đúng bộ đếm; PIN chủ quán không bị ảnh hưởng |
| Khôi phục dữ liệu từ sao lưu | quyền thêm + PIN duyệt: kế hoạch đề xuất có khôi phục hay không (tiền lệ HANG-1: không khôi phục) |
| App KH | không đổi gì (cửa `/api/kh` không đụng) |

## Phạm vi
- viec/QUYEN-THEM-1/**
- server/**
- client/src/pages/Settings.jsx
- client/src/pages/QuanLy/**
- client/src/pages/CaiDat/**
- client/src/components/**
- client/src/contexts/AuthContext.jsx
- client/src/utils/api.js
- client/src/utils/hoanTien.js
- client/src/pages/TramIn/**
- client/src/pages/Viec/**
- client/src/pages/Kenh/**
- client/src/pages/NhatKyCaiDat/**
- client/src/pages/Orders.jsx
- client/src/pages/Orders/**
- client/src/pages/ThongBaoKhach/**
- client/src/pages/Customers.jsx
- client/dist/**
- cong_cu/thu_QUYENTHEM1.js
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
Kế hoạch tự ước lượng (nhiều chỗ "chỉ chủ quán" — gom về MỘT hàm). Vượt ~800 dòng code thì đề xuất tách (vd PIN duyệt sang việc riêng).

## Đổi cấu trúc DB
có — bảng / cột quyền thêm + cột PIN duyệt (băm) ở người dùng; một bước nâng cấp, chỉ THÊM.

## Thư viện mới
không

## Soát bảo mật
có — bắt buộc `/soat-bao-mat` trước khi báo xong. Không lộ băm PIN, không trả danh sách quyền thêm cho vai khác owner (kể cả trong `/auth/me` của người khác).

## Cấm
- KHÔNG sửa `tu_chay/`, `.claude/`, `.github/`, `LUAT_XAY_APP.md`, `CLAUDE.md`, `QUYET_DINH_CHU_QUAN.md`, `HOP_DONG_API_KH.md`, `server/routes/kh/**`.
- KHÔNG nới phép kiểm có sẵn (K8). KHÔNG đổi hành vi của owner / quản lý không được trao / nhân viên ngoài mục 4–5.
- Chỉ push `git push -u origin viec/QUYEN-THEM-1`. Không đụng `main`, không merge, không tạo PR.

## Chủ quán bổ sung 23.12 (MT 1A) — máy cập nhật kế hoạch
Luật 9 (quản lý chỉ thấy mình + cấp dưới, thêm được nhân viên) và 10 (chữ "Bạn được trao thêm quyền") là phần MỚI so với kế hoạch 7c009508: máy bổ sung kế hoạch
(cửa `/users*` bị lọc, ca thử đồng cấp / chủ quán → không thấy / 403, đột biến bỏ lọc) cùng lượt trả lời Q1–Q9, bảng tình huống lỗi thêm dòng
"quản lý được trao sửa / khoá quản lý khác hoặc chủ quán".

## Chủ quán trả lời Q1–Q9 — 23.12.2026
Nguyên văn 13:07 (khối "QT: Q1 Q3 Q4 Q5 Q7 Q8 Q9 đồng ý, Q6 bỏ dòng"): "Còn lại đồng ý hết".
- **Q1, Q3, Q4, Q5, Q7, Q8, Q9:** đồng ý như đề xuất kế hoạch.
- **Q6:** BỎ dòng "Cài đặt kho, thẻ nguyên liệu, hao hụt" khỏi bảng quyền trao được — giữ chỉ chủ quán (đúng lời chủ quán QLCC 22.12 "bảng: −Cài đặt kho, thẻ nguyên liệu, hao hụt").

## Luật 12 — xin duyệt phải ĐÍCH DANH (chủ quán 23.12, nguyên văn)
"khi nhân viên xin phê duyệt không nên gửi cho tất cả vì có thể sẽ ko ai làm vì ai cũng nghĩ người kia sẽ làm, nên nếu xin đích danh được thì tốt"
- Hôm nay: Hoàn tiền và Làm lại đã chọn người duyệt (`server/viec/duLieu.js:41` `nguoiDuyetChon` / `:50` `timNguoiDuyetChon`, `server/hoan/duLieu.js:78`);
  các hộp "Gửi chủ quán duyệt" khác (ví, tặng, cấp hạng, huỷ đơn giao, in gift…) chỉ chủ quán duyệt nên đã là một người.
- Khi phiếu này trao một việc cho quản lý (bảng luật 2), loại yêu cầu đó có thể có NHIỀU người duyệt → hộp gửi PHẢI bắt chọn MỘT người (dùng lại
  `nguoiDuyetChon` / `timNguoiDuyetChon` — một hàm, không viết lại), mặc định chủ quán; chỉ người được chọn thấy thẻ ở Cần duyệt (giống hoàn tiền hôm nay).
  Chỉ một người còn quyền thì chọn sẵn, không hỏi. Người được chọn bị gỡ quyền trong lúc chờ → thẻ về chủ quán.
- Ca thử: hai quản lý cùng có quyền, nhân viên chọn A → B không thấy thẻ, B gọi thẳng duyệt → 403; chọn người không có quyền → từ chối; đột biến "gửi cho tất cả" BẮT.
- Máy: bổ sung luật 9, 10, 12 vào kế hoạch (bảng tình huống lỗi thêm dòng "duyệt thẻ không phải của mình") rồi LÀM TIẾP, không dừng chờ duyệt lại
  (chủ quán đã duyệt hành vi). Ngân sách vượt thì báo trong kế hoạch bổ sung, đề xuất tách.

## Chat sửa phiếu 23.12 (trả lời Q10, Q11 — lượt 2)
- **Q10:** Phạm vi viết lại mỗi đường dẫn một dòng theo khối máy đề xuất (gồm các file Q1 chủ quán đã duyệt; `client/src/pages/Kho/**` KHÔNG thêm vì Q6 bỏ dòng kho);
  thêm `client/src/contexts/AuthContext.jsx` (Q1 "nếu chọn cách khác"). Lỗi soạn phiếu của chat — không đổi ý nghĩa.
- **Q11: CÓ** — luật 12 áp cả In lại gift card, Phiếu kho (Cài đặt việc "Quản lý hoặc chủ quán"): chủ quán nói chung "khi nhân viên xin phê duyệt không nên gửi cho tất cả
  … nếu xin đích danh được thì tốt" (23.12) — làm trong việc này (~60 dòng như đề xuất).
