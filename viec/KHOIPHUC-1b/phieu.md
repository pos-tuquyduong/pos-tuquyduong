# KHOIPHUC-1b — Diễn tập khôi phục thêm: đơn sàn, khoản hoàn tiền mặt / CK, mã bill nhập qua App, đơn App + giao; kiểm sổ phủ nhóm ĐỎ của Đối soát

<!-- Chat POS bàn 51 soạn 19.12.2026 04:25. Nguồn: bảng tiến độ KHOIPHUC-1b ("Diễn tập khôi phục thêm đơn sàn, khoản hoàn tiền mặt / CK, mã bill nhập qua App") + Phát hiện
     KHOIPHUC-1 (viec/KHOIPHUC-1/trang_thai.md): đơn App KH / giao Ahamove ghi CHƯA KIỂM; kiểm sổ khôi phục (`doiSoat.js` lechToanSo) chỉ chạy BAT_BIEN I1–I21 trong khi màn
     Đối soát xếp ĐỎ thêm D1 / CK / XNT / DC / DEN; khách xoá tài khoản sau giờ sao lưu sống lại ở máy B. Luật KHOIPHUC-1 (chủ quán duyệt 18.12, phiếu 8139b055): khôi phục sổ
     tiền chỉ vào máy trống, chủ quán + PIN, tự kiểm sổ, Q1 b "chỉ chặn nhóm ĐỎ NHƯ MÀN ĐỐI SOÁT". Việc TIỀN / DỮ LIỆU KHÁCH → **CHỜ DUYỆT KẾ HOẠCH**. Model: **Opus**. -->

**CHỜ DUYỆT KẾ HOẠCH** — máy đọc code, viết `ke_hoach.md`, push, DỪNG.

## Nghiệm thu
1. Bài diễn tập khôi phục (`cong_cu/thu_KHOIPHUC1.js` hoặc bài mới `thu_KHOIPHUC1b.js`) dựng trên máy A rồi khôi phục sang máy trống B, so từng bảng + Đối soát hai máy BẰNG nhau, thêm:
   đơn sàn (KENH-1b, có khoản tiền sàn chuyển về), khoản hoàn tiền mặt và chuyển khoản (HOAN-TIEN-2, có ảnh biên lai nếu bảng ảnh nằm trong sao lưu), mã bill 8 số đã nhập qua
   App (LAM-TRON-1b: điểm × hệ số + tiền thừa vào ví), đơn App KH (phiên → đơn) và đơn giao (chuyến Ahamove — dữ liệu chèn SQL, ghi rõ), quán tặng (TANG-TAY-1), hệ số điểm (DIEM-HESO-2),
   Giờ vàng từng món (GIOVANG-1), hộ kinh doanh (DONVI-1a — nếu đã gộp lúc làm).
2. Kiểm sổ của khôi phục chạy ĐỦ các phép ĐỎ mà màn Đối soát dùng (không chỉ I1–I21) — đúng Q1 b của KHOIPHUC-1 — bằng MỘT hàm dùng chung với màn Đối soát (không chép danh sách).
   Tệp làm màn Đối soát ĐỎ ở bất kỳ nhóm nào → khôi phục bị chặn như ĐỎ bất biến.
3. Khách đã xoá tài khoản trên máy A SAU giờ sao lưu: kế hoạch đề xuất cách an toàn (vd sau khôi phục chạy lại ẩn danh theo nhật ký xoá — đã có `chayLaiAnDanh`?) — đọc code thật, chọn
   đường đơn giản đúng; ghi rõ vào hướng dẫn khôi phục 5 bước nếu không chặn được bằng máy.
4. Không đổi đường khôi phục ngoài phần kiểm sổ (mục 2) và mục 3; bài KHOIPHUC-1 cũ vẫn xanh.

## Phạm vi
- viec/KHOIPHUC-1b/**
- server/**
- client/src/pages/**
- client/dist/**
- cong_cu/thu_*.js
- cong_cu/gia_lap/bat_bien.js
- cong_cu/thu_gia_lap.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
Vừa (~600 dòng, phần lớn bài thử).

## Đổi cấu trúc DB
không (nếu buộc phải có → kế hoạch nêu, bước số trống kế tiếp).

## Thư viện mới
không

## Soát bảo mật
có

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Không nới phép chặn khôi phục. Không đổi /api/kh. Không chạm dữ liệu thật (data/, Turso) — chỉ kho tạm.


## Chat duyệt kế hoạch d5e85041 (19.12.2026 08:50, chat POS bàn 51 — luật KHOIPHUC-1 Q1 b "chỉ chặn nhóm ĐỎ NHƯ MÀN ĐỐI SOÁT") — LUẬT

Duyệt kế hoạch (một danh sách phép Đối soát dùng chung cho màn và cho khôi phục; diễn tập mới; khách xoá sau giờ sao lưu). Trả lời:
- **Q1: b** — chặn SO (vào danh sách chung), KHÔNG chặn KET, SAN.
- **Q2: a** — CK ĐỎ chặn khôi phục. Ghi chú: việc DOISOAT-XULY-1 (đang làm, kế hoạch duyệt cùng lúc) thêm nút "Đã xử lý" cho đúng dòng CK ĐỎ này → dòng đã xử lý hết ĐỎ ở Đối soát
  và vì dùng CHUNG danh sách phép thì cũng hết chặn khôi phục. Không viết điều kiện riêng; việc nào gộp sau thì chat ghép cho hai bên dùng cùng vị từ.
- **Q3: a** — đẩy bộ đếm mã khách lên 1.000.000 trong cùng lượt khôi phục sổ tiền; hướng dẫn thêm câu đổi hai khoá ký token trên Render. Không đổi phien_so khách.
- DONVI-1a đã gộp main (d8cac8c4): diễn tập thêm hộ kinh doanh (bảng hộ, lịch, ho_id của đơn / phiên / ví) — ghép main vào nhánh trước khi viết phần này.

Máy chạy tiếp `/lam-viec KHOIPHUC-1b tiep`.

## Chat trả lời Câu hỏi (19.12.2026 10:35, chat POS bàn 51) — LUẬT
- **Q4: (a)** — sửa dòng 118 bài diễn tập cũ `thu_KHOIPHUC1_dien_tap.js` đúng như đề xuất (vẫn đòi 0 đỏ · 0 lệch cũ; "cần xem" chỉ thuộc XNT / DC và có ≥ 1 XNT), là bài sửa
  thường theo LUAT §6.8 (hành vi đã duyệt đổi: khôi phục liệt kê đủ như màn Đối soát — nghiệm thu 2), có ca đỏ trên gốc, ghi `SỐ CA`. Lời báo sau khôi phục phải khớp màn Đối soát.
- **Ghép main:** chat đã ghép main d8cac8c4 (DONVI-1a) vào nhánh (commit GOP-KHOIPHUC-1b). Máy kéo nhánh rồi viết phần hộ kinh doanh của diễn tập (~15 dòng) như đề xuất.
