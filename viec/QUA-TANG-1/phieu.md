# QUA-TANG-1 — Gift card: mua ở quầy / App, mã một lần, người nhận nhập mã → tiền vào tài khoản (không hạn)

<!-- Phiếu do chat POS bàn 46 soạn 04.12.2026 (main eb5eab8c). Máy: Claude Code · OPUS. Việc TIỀN → **Chờ duyệt kế hoạch**.
     Khung đã duyệt: claude/DUYET_TRUOC_10122026.md mục QUA-TANG-1 (chủ quán duyệt 03.12 14:40) + quyết định 10.11 + đổi tên "Gift card" (03.12).
     Chủ quán 04.12 18:54 "mở hết phiên đi" → mở sớm (kế hoạch gốc: tối CN 06).
     CHAT ĐÃ ĐỌC: server/routes/goi-nap.js:1-15 (NAP-1: gói "trả X → vào tài khoản Y", bán qua orders.js taoDon với `goi_nap_id`, thêm / sửa gói chỉ chủ quán + PIN —
     KHUÔN GẦN NHẤT, dùng lại cách bán + cách cộng ví); server/utils/viKhach.js, lichSuVi.js (sổ ví chỉ thêm); server/utils/quaChaoMung.js (VI-QUA-1: phần quà trong ví
     có hạn — gift card KHÔNG hạn sau khi nhập, khác quà chào mừng); HOP_DONG_API_KH.md v32 (dòng `{ loai: "nap", ma_goi }` trong /gio/bao-gia — khuôn cho dòng gift card). -->

**Chờ duyệt kế hoạch** — viết `ke_hoach.md` rồi DỪNG (bước 3). Kế hoạch nằm gọn trong khung DUYET_TRUOC → chat duyệt thay; có câu hỏi mới → chat hỏi chủ quán.
Kế hoạch phải có mục **"Màn mới"** mô tả từng màn (ô, nút, chữ) đủ để chat dựng mẫu HTML cho chủ quán xem trước khi code.

## Nghiệm thu
### A. Cài đặt (chủ quán)
- A1 Cài đặt › Gift card: danh sách mệnh giá `{ ten, khach_tra, vao_tk, bat }` (vd trả 95.000đ → nhận 100.000đ); "tối đa N thẻ khuyến mãi / khách / tháng" (mệnh giá có
  vao_tk > khach_tra là thẻ khuyến mãi); "hạn nhận mã" mặc định **12 tháng** (sửa được). Thêm / sửa / tắt CHỈ chủ quán + PIN chủ quán (như gói nạp). Không xoá cứng.
### B. Bán
- B1 Quầy: tab bán "Gift card" ở màn Bán hàng (theo khuôn tab Nạp tiền); chỉ trả bằng tiền thật (tiền mặt / QR / chuyển khoản) — KHÔNG trả bằng tài khoản, KHÔNG mã giảm,
  KHÔNG voucher, KHÔNG được điểm. Khách có tài khoản → mã vào "Quà đã mua" của khách (in phiếu nếu khách muốn); khách lẻ → in phiếu mã kèm QR.
- B2 App: mua qua `/gio/bao-gia` + `/don` với dòng `{ loai: "gift", ma_menh_gia, so_luong? }` (khuôn dòng nạp). Mã vào "Quà đã mua" của người mua.
- B3 Mỗi thẻ một mã ngẫu nhiên không đoán được (≥ 10 ký tự, bỏ ký tự dễ nhầm), thuộc người mua cho tới khi có người nhập. Trần khuyến mãi / tháng chặn ở MÁY CHỦ.
### C. Nhập mã
- C1 Người nhận nhập mã trong App (`POST /gift-card/nhap { ma }`) hoặc quầy quét / gõ mã ở hồ sơ khách → `vao_tk` vào tài khoản người nhận, KHÔNG hạn, ghi sổ ví
  loại `gift_card`. Mã dùng một lần (chặn đua trong câu ghi, kiểm `changes`). Quá hạn nhận → 400 `GIFT_HET_HAN`; đã nhập → 409 `GIFT_DA_NHAP`; sai mã → 404 `GIFT_KHONG_CO`
  (giới hạn số lần thử theo SĐT + IP như đăng nhập).
- C2 Tiêu tiền từ gift card (nằm trong ví) vẫn tích điểm như tiền nạp (thứ tự trừ ví giữ nguyên: quà chào mừng → thưởng → tiền nạp; tiền gift card tính như tiền nạp).
- C3 Mã chưa ai nhập: chủ quán huỷ được (+ PIN, ghi lý do) — KHÔNG tự hoàn tiền mặt (hoàn tay ngoài hệ thống, Đối soát ghi). Mã đã nhập: không hoàn, không đổi tiền mặt.
### D. Đối soát + App
- D1 Đối soát: "Bán gift card" (tiền thật thu), "Gift card đã nhập" (tiền vào ví), "Gift card chưa nhập" (nợ quán phải trả — tổng mã còn hạn chưa nhập), "Gift card hết hạn
  không nhập", "Gift card huỷ". Dùng một hàm chung tính các số này.
- D2 /api/kh (BẢN HẸN — tên trường cố định, App KH làm song song): `GET /gift-card` → `menh_gia[] { ma, ten, khach_tra, vao_tk }`; `GET /gift-card/da-mua` (token) →
  `data[] { ma_the (che giữa trừ khi chưa ai nhập và là của chính khách), menh_gia, mua_luc, trang_thai: "chua_nhap" | "da_nhap" | "het_han" | "da_huy", het_han_nhap }`;
  `POST /gift-card/nhap { ma }` → `{ success, vao_tk, so_du_vi }`; ví (`GET /vi`) thêm `loai` `gift_card`. Sửa HOP_DONG_API_KH.md, PHIEN_BAN ghi **v33 tạm** (chat đánh lại lúc gộp).
### E. Kiểm
- E1 `cong_cu/thu_QUATANG1.js` ĐỎ trên gốc: bán quầy / App đúng tiền; không trả bằng ví / không mã giảm / không điểm khi mua; trần khuyến mãi (ngay dưới / bằng / ngay trên);
  nhập một lần (hai người cùng nhập một mã → một thành công); hết hạn nhận; huỷ chưa nhập / không huỷ được đã nhập; tiêu tiền gift card có điểm; khách A không xem được mã của khách B
  (403); Đối soát khớp số tay. Đột biến VS- + BV- mỗi chỗ vá + đối chứng. `npm test`, `--day-du`, `/ra-soat`, `/soat-bao-mat`, `cong.js chay` ĐẠT.
- E2 Thử tay (chủ quán): (1) Cài đặt › Gift card thêm mệnh giá 95.000 → 100.000. (2) Bán một thẻ ở quầy cho khách lẻ → in phiếu có mã + QR. (3) Nhập mã đó vào một khách → ví +100.000.

## KHÔNG làm (chép từ DUYET_TRUOC)
- Không chuyển thẳng theo SĐT lúc bán. Không cho mua bằng tiền ví. Không đổi thứ tự trừ ví đang có. Không đổi gói nạp.

## Dừng hỏi khi
- Cần quyết điều chưa có ở trên (vd gift card trả lại khi huỷ đơn mua, in phiếu mẫu nào).

## Phạm vi
- server/utils/giuCho.js
- server/routes/thanh-toan.js
- viec/QUA-TANG-1/**
- server/routes/gift-card.js
- server/utils/giftCard.js
- server/nang_cap/056_gift_card.js
- server/routes/orders.js
- server/routes/kh/**
- server/routes/settings.js
- server/routes/wallets.js
- server/utils/viKhach.js
- server/utils/lichSuVi.js
- server/utils/doiSoat.js
- server/utils/donApp.js
- server/utils/donThu.js
- server/database.js
- server/index.js
- server/routes/backup.js
- client/src/pages/**
- client/src/components/**
- client/src/utils/api.js
- client/dist/**
- HOP_DONG_API_KH.md
- cong_cu/thu_*.js
- cong_cu/gia_lap/**
- cong_cu/gia_lap/bat_bien.js
- cong_cu/gia_lap/kich_ban.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~450 dòng code + ~450 dòng thử.

## Đổi cấu trúc DB
có — bước **056** (chỉ THÊM).

## Thư viện mới
không

## Soát bảo mật
có

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Số bước 056. Đường tạo đơn: đi đúng orders.js taoDon (không viết đường tắt).

## Chat POS bàn 46 duyệt kế hoạch (05.12.2026 08:40 — duyệt theo DUYET_TRUOC_10122026)
- Q1 CÓ: thêm `server/utils/giuCho.js`, `server/routes/thanh-toan.js` vào Phạm vi (ở trên). Q2 chia như gói nạp (phần chênh vào thưởng nạp). Q3 (a)(b)(c) như đề xuất.
- Q4 hộp in trình duyệt 80 mm; in lại ở Hồ sơ khách + Lịch sử đơn khi CHƯA nhập, tờ in lại có "IN LẠI · LẦN n". Q5 409 `GIFT_DA_HUY`. Q6 giữ một phiếu, ngân sách ~800 dòng code.
- Q7 ca thay như đề xuất (A gửi SĐT B vẫn chỉ thấy thẻ của A). Q8 như đề xuất (đơn gift không huỷ / hoàn; huỷ MÃ + hoàn tay).
- Phát hiện damages.js chữ "Đơn nạp tiền…": để việc sau. Thứ tự trừ ví: giữ code (phiếu C2 viết sai — code thắng).
- **GIAO DIỆN CHỜ MẪU:** làm máy chủ + bài thử + /api/kh trước. Các màn M1–M5 chỉ code sau khi phiếu có dòng `MẪU ĐÃ DUYỆT: QUA-TANG-1` (chat dựng mẫu từ mục 3 cho chủ quán).

## Chat POS bàn 46 — trả lời Q-S1…Q-S4 (05.12.2026 16:05, chủ quán trả lời 15:46 + 15:51)
MẪU ĐÃ DUYỆT: QUA-TANG-1 (chủ quán duyệt tab ① "Mẫu màn mới đợt B" ngày 04–05.12; các màn đã code theo mẫu đó)
- **Q-S4 DUYỆT vòng sửa 4** đúng 3 điểm máy đề xuất: (1) bỏ mã khỏi kết quả `/orders`, chốt phiên, xác nhận tay — kết quả chỉ báo có N thẻ; mã đầy đủ
  CHỈ ra ở `POST /gift-card/in`; thêm ca phủ định cho cả 3 đường; (2) người bán = người TẠO phiên thanh toán (không phải người xác nhận tay); đơn App
  → không nhân viên nào in lần đầu, chỉ chủ quán + PIN; (3) màn: chủ quán có nút "In (PIN)" cho thẻ chưa in mà mình không bán; nhân viên chỉ thấy nút
  in ở thẻ mình in được; ca "nhân viên bán QR → webhook → in lần đầu → 200".
- **Q-S1 ĐỒNG Ý** theo đề xuất: Giữ hộ không tách gift card khỏi tiền nạp; thẻ chưa nhập vẫn là dòng riêng "chưa nhập".
- **Q-S2 GIỮ như bản viết lại cho phiếu này:** nhân viên in LẦN ĐẦU thẻ chính mình bán; in lại + thẻ người khác / App bán → chủ quán + PIN.
  Chủ quán muốn thêm luồng "nhân viên gửi yêu cầu in lại → chủ quán duyệt từ máy mình (từ xa) + lý do + ghi vào lịch sử khách" → chat mở VIỆC RIÊNG
  sau (GIFT-IN-LAI-1). KHÔNG làm luồng đó trong phiếu này.
- **Q-S3 GIỮ** như hiện tại: trần thẻ KM tính theo SĐT người mua, số lượng chủ quán cài ở Cài đặt (ô `km_toi_da_thang`). Không đổi code.
- Lịch: khai trương dời sang 09.12 → không còn giờ ngừng gộp; làm xong vòng 4 thì dừng như luật, chat soát + gộp.
- Phát hiện backup `/tu-dong` xuất kèm mã gift: để việc sau (chat ghi), KHÔNG sửa trong phiếu này.
