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
- server/**
- client/src/pages/**
- client/src/components/**
- client/src/utils/**
- client/dist/**
- ban_mau_pos/**
- HOP_DONG_API_KH.md
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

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
