# Tư liệu cho kế hoạch THONG-BAO-KM-1 — chép nguyên ý thư chat App KH `YEU_CAU_APPKH_GUI_POS_08122026e` (08.12 19:10), chat POS chép vào nhánh 19:20

**Chủ quán đã duyệt thư này (19:02): "Đồng ý, nói POS làm bảng điều khiển chuyên nghiệp cho việc này".** Đây là yêu cầu MỚI, THAY các chỗ khác trong phiếu
(một công tắc → HAI công tắc; trần 1 → **2** tin ưu đãi / ngày; thêm hộp tin trong App + cửa GET /thong-bao + đếm chạm; Giờ vàng tự báo; lặp lại).
Demo bảng điều khiển bản 2 (chat POS làm theo thư này): https://claude.ai/artifact/LCnfuh8qDFsxWmobK2eERV — Tổng quan · Soạn tin · Lịch gửi · Đã gửi · Tin tự động · Mẫu tin · Cài đặt.
Tên trường = ĐỀ XUẤT; tên chốt theo hợp đồng POS. Làm được trước 20:00 09.12 phần nào gộp phần đó (máy đề xuất chia đợt trong kế hoạch).

## 0. Chủ quán đã chốt
- HAI công tắc (như Shopee): "Đơn hàng" (đơn sẵn sàng, đơn bị huỷ…) và "Ưu đãi & tin mới". Tắt quảng cáo vẫn nhận tin đơn.
  → `POST /thiet-bi { cho_phep: { don_hang: bool, uu_dai: bool } }` (máy cũ chỉ có `don_san_sang` = coi như `don_hang`, `uu_dai = false`).
- Hộp tin trong App (chuông ở Trang chủ, 3 nhóm Ưu đãi / Đơn hàng / Tin quán, giữ 30 ngày, tin hết hạn mờ) — khách TẮT thông báo vẫn thấy tin trong hộp.
- Chạm tin (màn khoá hoặc hộp) mở ĐÚNG việc (mục 2).
- Giờ vàng: A = POS tự gửi khi bắt đầu / B = tự soạn — bảng làm sẵn cả hai (công tắc).

## 1. Bảng điều khiển POS (Quản lý › Thông báo — quyền "Gửi thông báo cho khách")
1.1 Soạn: tiêu đề ≤ 40 · nội dung ≤ 120 · nhóm Ưu đãi / Tin quán (tin Đơn hàng máy tự gửi). "Mở tới" chọn từ danh sách CÓ SẴN: Trang chủ · Menu · Giờ vàng · Ưu đãi · Ví ·
  một món · một chương trình đang chạy · một mã giảm giá công khai. Hạn của tin (mặc định = hạn chương trình / mã; Giờ vàng = giờ kết thúc). Xem trước màn khoá iPhone + hộp tin App.
  Nhắc chữ cấm (SĐT, số dư, mật khẩu). Mẫu tin lưu sẵn. Gửi thử tới máy người soạn.
1.2 Gửi cho: tất cả · theo hạng · khách mới ≤ 30 ngày · lâu chưa ghé ≥ N ngày · sinh nhật trong tháng; hiện số khách trước khi gửi. Chỉ ĐẨY cho máy bật "Ưu đãi & tin mới"; tin VẪN vào hộp tin
  của mọi khách trong nhóm.
1.3 Khi nào: gửi ngay · hẹn giờ (sửa / huỷ tới lúc gửi) · lặp lại (ngày / tuần). Giờ yên lặng 21:00–08:00 (dời sang 08:00). Trần **2** tin ưu đãi / khách / ngày (Giờ vàng tính vào);
  vượt trần chỉ vào hộp tin.
1.4 Giờ vàng: công tắc "Tự báo khi Giờ vàng bắt đầu" + chữ mẫu "Giờ vàng bắt đầu — giảm {phan_tram}% tới {ket_thuc}", `mo: gio_vang`, hạn = giờ kết thúc.
1.5 Theo dõi: mỗi tin — đã gửi · tới được máy · số lần chạm mở · số đơn 24 giờ sau chạm (nếu gắn mã / chương trình) · tỉ lệ; lịch sử (ai, lúc, nhóm), Sao chép tin cũ, nhật ký.
  Đếm chạm: App gọi `POST /thong-bao/:id/cham` KHÔNG kèm danh tính (chỉ đếm).
  (Demo bản 2 thêm: số máy theo nền tảng — App iPhone / Web Android / Web iPhone / máy tính — máy chủ tách được theo `loai` apns / webpush + host endpoint; kế hoạch nói rõ đo được gì.)

## 2. `mo` (trường NGOÀI `aps`; Web Push trong data)
`trang_chu` · `menu` · `vi` · `uu_dai` · `mon:<mã món>` · `gio_vang` · `ct:<id>` · `ma:<MÃ>` · `don:<mã đơn>` — mã / id chỉ chữ số + chữ in hoa. App luôn hỏi lại POS khi mở.

## 3. Cửa mới cho hộp tin
- `GET /thong-bao` (token khách): tin 30 ngày = tin đơn của chính khách + tin ưu đãi / tin quán gửi tới nhóm có khách —
  `{ id, nhom: 'uu_dai'|'don_hang'|'tin_quan', tieu_de, noi_dung, luc, het_han|null, mo }`, mới trước, tối đa 50. Chưa đăng nhập: POS chọn (cửa không token chỉ tin "Tất cả" hoặc App ẩn hộp).
- `POST /thong-bao/:id/cham` chỉ đếm. Đã đọc: App lưu trên máy.
