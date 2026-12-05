# KHO-DON-VI-2 — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: viec/KHO-DON-VI-2 · cây sạch · HEAD e9fc48b · FETCH_HEAD e9fc48b (bằng nhau — không kéo)
- git log --oneline -3:
  - e9fc48b PHIEU: KHO-DON-VI-2 — don vi nguyen lieu thong nhat + o so thong minh (chu quan duyet 05.12 11:08) — chat ban 46
  - eb5eab8 Merge pull request #148 from pos-tuquyduong/viec/HUONG-DAN-PHA-1
  - ea3de22 HUONG-DAN-PHA-1: chat ban 46 soat lan cuoi — ghep main, 78/78, dot bien 71/71, HEAD DA KIEM b1a2c827
- Phiên bị khởi động lại một lần ở bước 2 (đang đọc code, chưa sửa file nào) — làm tiếp, không ảnh hưởng.

## Lệnh chủ quán dặn thêm (05.12 11:18, kèm lệnh /lam-viec)
Rời ô số thì ô tự hiện lại số đã hiểu kèm đơn vị (vd "10.000 g"), bấm vào sửa được như thường; màn "Xem lại & lưu" liệt kê từng dòng "cũ → mới" theo
đơn vị hiện; sai thì quay lại sửa, chưa ghi gì. Có ca thử cho hai điểm này. Làm đúng mẫu tab ④ "Mẫu màn mới đợt B".
- Máy KHÔNG mở được bản mẫu (artifact) — người gác chặn công cụ artifact (CC-LA). Làm theo chữ của phiếu + lời dặn trên; xem `## Câu hỏi`.

## Câu hỏi
- (không chặn việc) Máy không đọc được tab ④ "Mẫu màn mới đợt B" (người gác chặn công cụ artifact). Đã làm theo chữ phiếu (B1–B4) + lời dặn 11:18.
  Nhờ chat soát so màn thật với mẫu; lệch chỗ nào thì ghi vào phiếu vòng sau.

## Tiến độ
- Bước 3: `ke_hoach.md` + agent phụ chỉ đọc soát 4 câu → sửa kế hoạch theo (Phát hiện XemPhieu / DatHang / QuyCach; chốt Number cạnh ô; khôi phục tệp thiếu cột).
- Bước 4: `cong_cu/thu_KHODONVI2.js` ĐỎ trên gốc (5 đạt · 85 hỏng) → `bang_chung_do.txt`. Bài đổi 3 lần sau đó (K2 — lỗi của BÀI: bộ dựng đòi `export default`;
  phần màn dừng sớm khi thiếu file; thêm ca B1-20b, B3g-4) → bằng chứng đỏ chạy lại bằng `dot_bien.py --cay-goc e9fc48b` (ghi trong bang_chung_do.txt).
- Bước 5: sửa xong; bài 112 đạt · 0 hỏng. Một lỗi của mình giữa chừng: chú thích chèn giữa dòng `hienLai` nuốt nửa biểu thức → bài sập, sửa ngay.

## Đột biến (cổng A17 / A18) — `python3 viec/KHO-DON-VI-2/dot_bien.py`
| Chỗ vá | Đột biến → ca bắt |
|---|---|
| `soLuong.docSo` dấu phẩy / nghìn / chấm lẻ | BV-PHAY → B1-02 · VS-PHAY-NGHIN → B1-09 · BV-NGHIN → B1-08 · VS-NGHIN-0 → B1-23 · VS-CHAM-LE → B1-10 |
| `docSoLuong` âm / đơn vị gõ / sai loại / bí danh / chữ hoa / chip | BV-AM → B1-20b · BV-DON-VI-GO → B1-01 · VS-SAI-LOAI → B1-18 · BV-BI-DANH → B1-05 · VS-CHU-HOA → B1-16 · VS-CHIP-THANG → B1-42 |
| `soViet` không cắt số lẻ | VS-SO-VIET-CAT → B4b |
| rời ô hiện lại (OSoLuong / hienLai) | BV-ROI-O → D1c · VS-ROI-O-CHIP → D1a |
| dòng xem trước | BV-XEM-TRUOC → B2a |
| SuaLoat khoá / ô đầu / Xem lại theo đơn vị hiện | BV-KHOA-SUA-LOAT → B2c · VS-SO-LOI-TON → B2c-2 · BV-O-HIEN → B4a · BV-XEM-LAI-HIEN → D2b |
| nhập lô chip / gửi số | BV-CHIP-NHAP → B3e · BV-DONG-NHAP → B3i-2 |
| chung.dongSo / oCua | BV-DONG-SO → B3d-5 · BV-OCUA-VIET → B4c |
| chỉnh tồn · kiểm kê · định mức · công thức | BV-CHIP-CHINH-TON → B3g-4 · BV-KHOA-KIEM-KE → B3f-1 · BV-DINH-MUC → B3h · BV-KHOA-DINH-MUC → B3h-2 · BV-LOI-CONG-THUC → B3c-2 |
| đường thêm (A3) | BV-TAO-CHIP → A3a · VS-TAO-MAC-DINH → A3b |
| bước 065 / hienChuan (A2) | BV-065 → A2a · VS-065-LIT → A2a/A3d · VS-065-HIEN-KHAC → A2a/A2f/A2g/A3d · VS-065-MOI-DONG → A2f/A2g · BV-065-SAO-LUU → A2d · BV-065-BAO → A2f |
| khôi phục sao lưu (A3) | BV-KHOI-PHUC → A3d · BV-KHOI-PHUC-COT → A3e |

## Phát hiện (ngoài việc này — không sửa)
- Ô lượng chưa thành ô chữ (vẫn `type="number"`, gõ "1,5kg" không được): Nhận hàng (`NhanHang.jsx`), Phát sinh (`PhatSinh.jsx`), Xem phiếu (`XemPhieu.jsx`),
  Đặt hàng (`DatHang.jsx`), Quy cách / ChonDonVi ("1 gói = ? g"), Pha chế (số phần). Nhận hàng / Phát sinh đã ĐỌC qua `luuCua` / `dongSo` mới (hiểu "1,5"
  nếu ô cho gõ chữ); Xem phiếu / Đặt hàng / Quy cách đọc `Number` riêng. Đề xuất: việc sau thay bằng `OSoLuong` (mỗi màn vài dòng).
- `hienLuong` (`chung.js`, KHO-MON-1 C6) vẫn đổi 1.500 g → "1,5 kg" ở dòng "Tính nguyên liệu pha" của màn món — phiếu A1 nói "luôn g". Máy không đổi
  (chưa chắc chủ quán muốn bỏ cách hiện gọn đó cho số lớn); cần chủ quán chốt một câu.
- Máy không mở được bản mẫu tab ④ (người gác chặn công cụ artifact) — nhờ chat soát so với mẫu.
