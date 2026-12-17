# HOAN-TIEN-2 — Hoàn tiền mặt / chuyển khoản có duyệt (+ DIEMHOAN-1 điểm khi hoàn, + MA-GIAM-2 trả lượt mã giảm)

<!-- Chat POS bàn 51 soạn 16.12.2026 17:55 (main f0a7bce). Việc TIỀN + ĐIỂM → **CHỜ DUYỆT KẾ HOẠCH**. Model: **Opus**.
     Luật = chủ quán trả lời 13.12 15:30 (QUYET_DINH_CHU_QUAN.md đợt 13.12 – 14.12) — không hỏi lại.
     Đọc trước: server/routes/orders.js vùng huỷ / hoàn (CHƯA rà — CLAUDE.md §8, rà trước), utils hoàn (hoanVi…), diemThat.js (diemTruKhiHoan), Cần duyệt
     (CAN-DUYET-2, VIEC-DUYET-1: chọn người duyệt, PIN), két / đối soát, mã giảm (uuDai.js, pos_discount_codes lượt dùng). -->

**CHỜ DUYỆT KẾ HOẠCH** — máy đọc code, viết `ke_hoach.md`, push, DỪNG. Code chỉ sau khi KENH-1a gộp (cùng vùng huỷ của orders.js — ghi chỗ đè).

## Nghiệm thu — luật chủ quán (không đổi)
1. **Hoàn tiền mặt / CK:** nhân viên gửi yêu cầu hoàn → mục **Cần duyệt** → quản lý / chủ quán duyệt bằng **PIN**. Người gửi **chọn người duyệt** (không phải mọi quản lý
   đều thấy); **chủ quán thấy hết**. Tiền mặt: trừ két hôm nay + in **phiếu chi** khách ký. CK: ghi số tài khoản khách + ảnh biên lai (không bắt buộc). Mọi bước ghi nhật ký.
2. **Điểm khi hoàn (DIEMHOAN-1):** thu lại điểm theo tỉ lệ tiền hoàn (hoàn hết → thu hết); khách đã tiêu bớt → trừ về 0, KHÔNG âm; ghi một dòng lịch sử điểm.
   Dùng hàm có sẵn (diemTruKhiHoan) — không chép công thức.
3. **Mã giảm (MA-GIAM-2):** huỷ / hoàn đơn có mã giảm → trả lại lượt dùng của ĐÚNG mã đó (một lần, không trả hai lần khi huỷ rồi hoàn).
4. Mọi lệnh ghi tiền / ví / điểm / lượt mã trong MỘT giao dịch, điều kiện chặn đua trong câu ghi + kiểm changes. Đối soát ngày có dòng hoàn tiền mặt / CK.
5. Liên quan LAM-TRON-1 (đang lập kế hoạch): đơn tiền mặt đã làm tròn / có tiền thừa vào ví → tổng khách nhận lại (tiền mặt + ví) = đúng số đã trả. Kế hoạch hai việc phải khớp.

## Ca thử bắt buộc
Hoàn một phần / hoàn hết / hoàn hai lần (lần 2 chặn) · người không được chọn duyệt → 403 · sai PIN · điểm đã tiêu bớt → về 0 · mã giảm trả đúng một lượt · đua hai yêu cầu
cùng đơn · K5: huỷ đơn hiện nay vẫn chạy như cũ. Đột biến VS- + BV- mỗi vế chặn.

## Phạm vi
- viec/HOAN-TIEN-2/**
- cong_cu/gia_lap/**
- server/**
- client/src/pages/**
- client/src/components/**
- client/src/utils/**
- client/dist/**
- ban_mau_pos/**
- HOP_DONG_API_KH.md
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js
- cong_cu/gia_lap/bat_bien.js
- cong_cu/thu_gia_lap.js
- ban_mau_pos/ban_mau_pos.html
- ban_mau_pos/DAC_TA.md
- ban_mau_pos/thu/thu_hoantien.js

## Ngân sách
Vừa (~1.000 dòng gồm bài thử). Vượt 1.500 → đề xuất chia.

## Đổi cấu trúc DB
có thể (bước nâng cấp số kế tiếp, chỉ THÊM)

## Thư viện mới
không

## Soát bảo mật
có

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Không đổi luật huỷ đơn đang chạy ngoài phần phiếu nêu. `ban_mau_pos/` chỉ sửa sau khi kế hoạch được duyệt.

## Chủ quán DUYỆT kế hoạch a0af54bb (17.12.2026 07:56, chat POS bàn 51 ghi) — LUẬT. Chủ quán: "đảm bảo logic chuẩn và phải sync với toàn hệ thống"
- **Q1 (đổi):** hộp hoàn có **3 cách: Tiền mặt · Chuyển khoản · Vào tài khoản** (cách thứ 3 CHỈ hiện khi đơn có khách có tài khoản; tiền vào ví ngay, két không trừ, dòng ví
  "Hoàn tiền đơn #…" do máy chủ ghi sẵn câu). Phần khách trả bằng VÍ vẫn chỉ hoàn về ví. Trần tiền mặt / CK = phần khách trả tiền mặt + CK (trừ đã hoàn / đã đền); trần "vào tài khoản"
  = phần tiền mặt + CK còn hoàn được (khách đổi tiền mặt thành tiền ví — không ngược lại).
- **Q2:** chủ quán tự làm thẳng bằng PIN; quản lý và nhân viên gửi yêu cầu + chọn người duyệt (cả 3 cách, một luồng). **Q3** như Cần duyệt hiện nay. **Q4** danh sách người duyệt như đề xuất.
- **Q5:** trả lượt mã giảm chỉ khi hoàn HẾT hoặc huỷ. **Q6** phiếu chi in trình duyệt 80 mm, "IN LẠI · LẦN n". **Q7** két trừ lúc DUYỆT (cách Tiền mặt).
- **Q8 · Q10 · Q11:** theo đề xuất. **Q9:** thêm `cong_cu/gia_lap/**` vào Phạm vi (đã thêm), sửa I19 · I8 · I1 như đề xuất (+ khoản hoàn vào ví).
- **Q12:** App KH thấy khoản hoàn: thêm trường mới (vd `hoan_ngoai` + cách hoàn) vào đơn trên App, không đổi trường cũ; hợp đồng + PHIEN_BAN; chat báo App KH khi gộp.
- **Q13 (đổi — cách B, chủ quán xem demo 17.12 03:40):** báo cáo doanh thu trừ khoản hoàn vào **NGÀY HOÀN**: mỗi ngày 3 dòng "Tiền bán · Hoàn trả (đơn #, ngày bán) · Doanh thu thuần".
  Ngày bán đã chốt KHÔNG sửa. Áp mọi chỗ ra doanh thu: reports.js `/daily` · `/sales` · `/staff`, doiSoat `soSach`, màn Báo cáo / Hôm nay; hoàn hết = cũng ghi vào ngày hoàn
  (đơn KHÔNG còn bị rút khỏi doanh thu ngày bán) — kế hoạch nêu đơn cũ đã hoàn trước bản này xử lý thế nào (giữ như cũ, ghi Phát hiện).
- **Đồng bộ toàn hệ thống (K4):** mọi đường ra tiền khách cùng một vị từ "khách nhận lại ≤ đã trả": huỷ đơn, duyệt hoàn cũ (refunds.js), đền bù, kết thúc gói, Sàn huỷ (KENH-1a),
  và LAM-TRON-1a (tiền lẻ vào ví / làm tròn — `tienDaTraTheoDong` có `lam_tron`). Kế hoạch lập bảng từng đường.
- **Thứ tự:** code SAU khi LAM-TRON-1a gộp (cùng vùng huỷ / hoàn + tienDaTra). Chat ghép main vào nhánh rồi gửi `tiep` (máy mây không tự ghép main được).


## Chat ghi thêm (17.12.2026 09:30) — đồng bộ với LAM-LAI-1
- LAM-LAI-1 (đang code) làm cơ chế "người gửi chọn người duyệt": cột `pos_yeu_cau.nguoi_duyet_chon` + MỘT hàm dùng chung ở `server/viec/` (thẻ, chuông, cổng duyệt).
  HOAN-TIEN-2 **dùng lại đúng cột và hàm đó**, không làm cơ chế thứ hai. Nếu lúc code LAM-LAI-1 chưa gộp: hỏi trong `## Câu hỏi`, đừng tự dựng song song.
- Bước nâng cấp: LAM-TRON-1 dùng 090, LAM-LAI-1 dùng 091 → HOAN-TIEN-2 dùng số trống kế tiếp sau khi chat ghép main.
- (17.12 15:10) LAM-LAI-1 đã gộp (#241) — cột `pos_yeu_cau.nguoi_duyet_chon` + hàm chọn người duyệt đã có ở main (`server/viec/`): GỌI lại. LAM-TRON-1a đã gộp (#242):
  đường hoàn tiền mặt phải theo `tienMatHoan` / `huyTienLe` của LAM-TRON (phần lẻ đã vào ví để nguyên ở ví; tiền thừa 'cho' không hoàn hai lần). Bước nâng cấp dùng 093.
- (17.12 15:15) Thêm ĐÚNG TÊN các file luật vào Phạm vi (người gác không mở file luật bằng glob — bài học LAM-TRON-1 Q2/Q3). Bất biến mới (nếu có) đặt tên `I23` (I21 LAM-TRON,
  I22 KENH-1b đã giữ chỗ). Q9 / Q12 đã trả lời ở mục duyệt trên. Code bắt đầu NGAY (KENH-1a, LAM-TRON-1a, LAM-LAI-1 đều đã gộp; chat đã ghép main d921b620).
  Câu "Phát hiện ngoài phiếu" (đền bù khách không SĐT không vào sổ): ghi Phát hiện, KHÔNG sửa trong phiếu này.

## Chat trả lời C1–C5 (17.12.2026 19:40, chat POS bàn 51) — LUẬT
- **C1** phiếu này = 2a (máy chủ + bất biến), gộp trước; chat mở `HOAN-TIEN-2b` (bản mẫu + màn quầy + in phiếu chi; duyệt chung trả `hoan`) sau khi 2a gộp.
- **C2** CÓ — người không có `approve_refund` không hiện trong danh sách người duyệt hoàn tiền và không duyệt được (một vị từ cho danh sách + cổng; chủ quán luôn được).
- **C3** giữ: điểm thu lại cộng dồn theo tỉ lệ đã hoàn, không bao giờ âm.
- **C4** ĐỒNG Ý vòng sửa 4 trong phiếu này, đúng (a) + (b) máy đề xuất: chủ quán làm thẳng → người duyệt = chính chủ quán, chỉ chủ quán thấy số tài khoản; ca thử +
  đột biến BV- / VS-; 4 lỗi nhẹ; `cong.js chay`; soát bảo mật (8b); báo cáo 7 mục. Sau vòng 4: **chat soát thay** (không gọi agent soát nữa) — LUAT §6.5.
- **C5** ĐỒNG Ý — người xem ảnh biên lai = người được gắn ảnh (người duyệt khoản đó + chủ quán, vị từ `QUYEN_ANH` có sẵn); người khác → 403. Ca thử + đột biến.
  (Lý do chat quyết thay: cả hai là vá lộ thông tin khách theo hướng CHẶT hơn, không đổi luật tiền chủ quán đã duyệt; chủ quán muốn khác thì báo chat.)
