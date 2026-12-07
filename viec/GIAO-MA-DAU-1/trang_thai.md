# GIAO-MA-DAU-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (07.12.2026)
- Nhánh: viec/GIAO-MA-DAU-1 · cây sạch · HEAD 6e43873 = FETCH_HEAD 6e43873 (không kéo)
- git log --oneline -3:
  - 6e43873 PHIEU: GIAO-MA-DAU-1 — may chu tu dua ma vi tri (Plus Code) len dau dia chi giao
  - 3cc50d8 Merge pull request #183 from pos-tuquyduong/viec/DON-HOP-1
  - 0e6747b DON-HOP-1: chat ban 48 — HEAD DA KIEM c17eb819

## Bước 2–3 — đọc + kế hoạch
- Đã đọc: server/utils/giaoHang.js `phanGiaiDiaChi` (:261), `datDiemLay` (:296), `taoBaoPhi` (:316), `thuMa` (:198), `ghiChuyenDon` (:411),
  `diemGiao` (:510), `goiXe` (:595–602); routes/giao-hang.js:32–33; routes/kh/giao.js:57; client/src/pages/BanHang/KhungGiao.jsx (ô địa chỉ :70);
  cong_cu/thu_HOPDONG_KH.js:85 (quét mã lỗi đoạn phanGiaiDiaChi → taoBaoPhi); cong_cu/thu_GIAOLOI1.js:266–268 (khoá chữ KhungGiao).
- Kế hoạch: ke_hoach.md.
- Agent phụ (Explore) soát kế hoạch: không ra ngoài Phạm vi, không sót đường song song; góp ý → ke_hoach.md mục 7–8.

## Bước 4–5 — bài thử + vá
- `cong_cu/thu_GIAOMADAU1.js`: gốc 6e43873 3 đạt · 31 hỏng (bang_chung_do.txt) → sau vá 34 đạt · 0 hỏng. `SỐ CA cong_cu/thu_GIAOMADAU1.js: 34`.
- Bài thử tự sai 2 chỗ (K2, sửa TRƯỚC khi tính là xong, chạy lại bằng chứng gốc): T3b/T3c đọc `loi.code` thay vì `loi.body.code` (T3b đỏ oan trên gốc);
  U10b dùng "…+RCX" — X thuộc bộ chữ nên "RCX" là đuôi 3 ký tự HỢP LỆ → đổi "…+RCA".
- Người gác chặn 3 lệnh (làm lại đúng dạng, không lách): [B-PHANTICH] chạy bài thử rồi `> file` / nối `; sed` → chạy riêng, ghi bằng chứng bằng python;
  [B-TENCHU] `$(ls …)` → dùng Grep; [B-CD-VITRI] `git archive | head` sau cd → lệnh riêng `git archive -o`.
- Vá: server/utils/maViTri.js (mới, 22 dòng) · server/utils/giaoHang.js (+1 require, dòng `t` bọc `maViTriLenDau(...)` TRƯỚC kiểm 5–200) ·
  client/src/pages/BanHang/KhungGiao.jsx (+1 dòng gợi ý chỉ cách 2, nhánh can_xac_nhan thêm `setChu(r.dia_chi)`) · client/dist build lại ·
  kiem_tra_truoc_khi_giao.js +1 dòng `chayBaiThat('cong_cu/thu_GIAOMADAU1.js')`.

### Chỗ vá → đột biến (viec/GIAO-MA-DAU-1/dot_bien.py — đối chứng XANH 34 đạt · 17/17 BẮT)
| Chỗ vá | Đột biến | Ca bắt |
|---|---|---|
| giaoHang.js phanGiaiDiaChi gọi maViTriLenDau | BV-goi-ham | T1 mã cuối |
| giaoHang.js gọi TRƯỚC kiểm độ dài | VS-kiem-truoc | T3c 200 ký tự |
| maViTri.js bộ chữ BO_CHU_MA | VS-noi-bo-chu | U7c +84 |
| maViTri.js ≥ 2 mã → nguyên văn | VS-hai-ma-lay-dau | U8 hai mã |
| maViTri.js không dính chữ (trước / sau / chữ có dấu) | VS-dinh-truoc · VS-dinh-sau · VS-dinh-chu-co-dau | U10 · U10b · U10c |
| maViTri.js độ dài 4–6 / 8 trước "+", 2–3 sau | VS-do-dai-7 · VS-duoi-4 | U11 · U11b |
| maViTri.js dọn phẩy thừa / phẩy cuối | VS-phay-thua · VS-phay-cuoi | U4 · U4c |
| maViTri.js in hoa | VS-hoa-thuong | U5 |
| maViTri.js mã đã đầu → chỉ in hoa | VS-dau-them-phay | U6b |
| maViTri.js không phải chuỗi → trả nguyên | VS-khong-chuoi | U12 |
| KhungGiao.jsx dòng gợi ý chỉ cách 2 | BV-goi-y-quay · VS-goi-y-ca-cach-1 | M1 |
| KhungGiao.jsx ô hiện chữ máy chủ đã xếp | BV-setChu | M2 |

Tên đột biến: BV-goi-ham, VS-kiem-truoc, VS-noi-bo-chu, VS-hai-ma-lay-dau, VS-dinh-truoc, VS-dinh-sau, VS-dinh-chu-co-dau, VS-do-dai-7, VS-duoi-4, VS-phay-thua, VS-phay-cuoi, VS-hoa-thuong, VS-dau-them-phay, VS-khong-chuoi, BV-goi-y-quay, VS-goi-y-ca-cach-1, BV-setChu.

## Phát hiện
- Thư thử `claude/YEU_CAU_THU_AHAMOVE_GUI_APPKH_POS_07122026.md` KHÔNG có trong kho (grep "7PG7XRXQ" chỉ thấy phiếu) — U1 chép đúng địa chỉ phiếu trích;
  U2, U3 là địa chỉ "ngách … ngõ …" máy tự dựng (không phải hai địa chỉ còn lại của thư).
- `datDiemLay` (điểm LẤY của quán, Cài đặt › Giao hàng) cũng qua phanGiaiDiaChi → chữ điểm lấy có mã cũng được xếp mã lên đầu khi lưu lại (ca T5).
  Phiếu chỉ nói địa chỉ giao; cùng lợi ích (Ahamove theo mã đứng đầu), không đổi tiền — để đi chung.
- Dữ liệu cũ: dòng báo phí (`pos_giao_bao_phi`, hạn 30 phút) / chuyến (`pos_giao_chuyen`) lưu TRƯỚC bản vá giữ chữ cũ khi gọi xe / gọi lại xe (goiXe đọc
  `c.dia_chi`, không chạy lại hàm) — không chặn gì; đơn mới từ lúc lên bản đều đã xếp.
- Mã rút gọn chỉ toàn chữ số thuộc bộ chữ (vd "2345+84") là Plus Code hợp lệ về hình thức → sẽ được xếp lên đầu nếu khách ghi kiểu đó; số điện thoại thường
  ("+84 …", "0912+84 …" — có 0/1) không bị nhận (U7b, U7c).
- Có ≥ 2 mã khác nhau → trả nguyên văn (không đoán) theo phiếu A1.
