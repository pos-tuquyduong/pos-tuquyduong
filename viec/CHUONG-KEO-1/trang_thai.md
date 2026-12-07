# CHUONG-KEO-1 — trạng thái

## Đối chiếu bản chụp (bước 1)
- nhánh: viec/CHUONG-KEO-1 · cây sạch · HEAD 0dac39e = FETCH_HEAD 0dac39e (bằng nhau, không kéo)
- git log --oneline -3:
  - 0dac39e PHIEU: CHUONG-KEO-1 — nut chuong noi tren dien thoai keo di duoc, nho vi tri
  - c5d6f05 Merge pull request #188 from pos-tuquyduong/viec/GIAO-MA-DAU-1
  - 8bb86d0 GIAO-MA-DAU-1: chat ban 48 — HEAD DA KIEM 1a4161f2

## Kế hoạch
- ke_hoach.md — phương án A (hàm thuần chuongKeo.js + nối mỏng + CSS kẹp vùng an toàn). Agent soát kế hoạch (chỉ đọc) góp 3 ý, đã theo:
  bỏ `choSo` (mở sổ lên / xuống) — sổ khi nút đã kéo đứng ngay dưới tai thỏ, cùng phía nút, cao tối đa trọn màn (ngắn hơn, vẫn đạt A3);
  thêm ca "không thêm nút" (V1 đếm đúng MỘT `<button`); đường "+n" của viên Bán hàng (`moSoChuong` → `bamChuongDangHien` → `.click()`) đi qua
  onClick không có lượt chạm → ca K6.

## Chỗ vá → đột biến (viec/CHUONG-KEO-1/dot_bien.py)
| Chỗ vá / phép | Đột biến | Ca bắt |
|---|---|---|
| chuongKeo.js `laKeo` ≥ ngưỡng, hằng NGUONG_KEO / CO_NUT | VS-nguong-lon-hon · VS-nguong-10 · VS-co-nut-40 | P1b · P1 · P1 |
| `thaNut` phía theo tâm | VS-phia-bang-giua · VS-phia-theo-mep-trai | P2 |
| `thaNut` kẹp trên / dưới / màn thấp / làm tròn | BV-kep-tren · BV-kep-duoi · VS-kep-duoi-am · VS-khong-lam-tron | P3 · P3 · P3b · P3 |
| `docViTri` kiểm dữ liệu + try | BV-doc-khong-kiem · VS-doc-y-am · VS-doc-y-chuoi · BV-doc-try | L3 |
| `ghiViTri` try | BV-ghi-try | L4 |
| `taoKeo` kéo dính / boBam / xoá dấu / chuột phải / di sau thả / thả hai lần / chạm không ghi / theo tay | VS-keo-khong-dinh · BV-boBam · VS-boBam-khong-xoa · VS-chuot-phai · VS-di-sau-tha · VS-tha-hai-lan · VS-tha-cham-cung-ghi · VS-khong-theo-tay | K3b · K2 · K5 · K7 · K7 · K8 · K1 · K3 |
| `kieuNut` + gắn vào khung (nhánh vẽ) | BV-ve-luon-rong · BV-khung-khong-gan | V1 |
| NutChuong `keoDuoc` mặc định tắt (máy tính) | VS-keoDuoc-mac-dinh-bat | V3 |
| sổ mang data-phia | BV-so-khong-phia | V5 |
| onClick hỏi boBam · đủ 4 sự kiện pointer | BV-onClick-khong-hoi · BV-pointercancel | S1b |
| Layout nút nổi keoDuoc · thanh trái không | BV-layout-khong-keo · VS-layout-may-tinh-keo | S1 |
| CSS touch-action · kẹp tai thỏ · nút trái · sổ trái · chỉ trong @media | BV-touch-action · VS-kep-khong-tai-tho · BV-css-nut-trai · BV-css-so-trai · VS-css-ngoai-media | S3 · S3 · S3 · S4 · S2 |
| dist đã build · bộ kiểm gọi bài | BV-dist-cu · BV-kiem-khong-goi | S6 · S7 |

Tên đột biến: VS-nguong-lon-hon, VS-nguong-10, VS-co-nut-40, VS-phia-bang-giua, VS-phia-theo-mep-trai, BV-kep-tren, BV-kep-duoi, VS-kep-duoi-am, VS-khong-lam-tron, BV-doc-khong-kiem, VS-doc-y-am, VS-doc-y-chuoi, BV-doc-try, BV-ghi-try, VS-keo-khong-dinh, BV-boBam, VS-boBam-khong-xoa, VS-chuot-phai, VS-di-sau-tha, VS-tha-hai-lan, VS-tha-cham-cung-ghi, VS-khong-theo-tay, BV-ve-luon-rong, BV-khung-khong-gan, VS-keoDuoc-mac-dinh-bat, BV-so-khong-phia, BV-onClick-khong-hoi, BV-pointercancel, BV-layout-khong-keo, VS-layout-may-tinh-keo, BV-touch-action, VS-kep-khong-tai-tho, BV-css-nut-trai, BV-css-so-trai, VS-css-ngoai-media, BV-dist-cu, BV-kiem-khong-goi.

## Kết quả kiểm (bước 4–6)
- Bài thử `cong_cu/thu_CHUONGKEO1.js`: gốc 0dac39e 3 đạt · 30 hỏng (bang_chung_do.txt) → sau vá 33 đạt · 0 hỏng, phần Chromium 9/9 (ngoài dòng tổng).
  Không Chromium (PLAYWRIGHT_BROWSERS_PATH trỏ thư mục rỗng, qua tệp bọc trong nháp): "⚠ CHƯA KIỂM … phần D bị bỏ" · SỐ CA 33 — BẰNG nhau (A5).
- Đột biến: `python3 viec/CHUONG-KEO-1/dot_bien.py` → ĐỐI CHỨNG XANH 33 đạt · 0 hỏng · TỔNG 37 · BẮT 37 · SỐNG 0 · HỎNG 0 · LẠC 0.
- `npm test -- --day-du` lần 1: PASS 202 · FAIL 3 · CẢNH BÁO 1. Ba lỗi (thu_BH2 G1, thu_SAOLUUDEM1 B3, thu_NDAPI1 A2) đều là `git log` tới commit cũ
  (vd cbbb809) mà kho đang NÔNG (`git rev-parse --is-shallow-repository` = true) — không liên quan việc này. Đã `git fetch -q --unshallow origin viec/CHUONG-KEO-1`
  (chỉ tải lịch sử, không đổi file); chạy lại riêng: BH-2 100 · 0, SAOLUUDEM1 40 · 0, NDAPI1 90 · 0. Lần chạy đầy đủ sau cùng ghi ở dưới.
- Ngân sách: code ~70 dòng (chuongKeo.js 58 dòng gồm chú thích, ThongBao.jsx +9, index.css +5, Layout.jsx 1) ≤ ~80. Bài thử 212 dòng > ~150: thêm
  phần Chromium thật (D1–D9, ~45 dòng) mà phiếu A5 đòi khi có Chromium.
- Phát hiện (đã gặp trong lúc làm): kéo bằng ngón tay rồi NHẤC KHI CÒN ĐÀ (vuốt) → Chromium (Android Chrome) nuốt cú chạm KẾ TIẾP (cơ chế chống bấm nhầm
  sau vuốt của trình duyệt; đo 07.12 trong bản nháp: chạm thứ hai mới phát click). Mã không gây ra (không có sự kiện click nào tới nút); Safari iPhone chưa đo.
  Bài thử D8 dừng tay 200 ms rồi mới nhấc.
- Phát hiện: `viec/TB-XEP-1/dot_bien.py` đột biến `BV-layout-bo-chuong-noi` neo chuỗi cũ `<NutChuong lop="chuong-noi" />` — nay là HỎNG (khớp 0 lần).
  Bộ đột biến của việc cũ, không chạy ở cổng; ngoài Phạm vi nên không sửa.
