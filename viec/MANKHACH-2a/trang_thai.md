# Trạng thái MANKHACH-2a

## Bước 1 — đối chiếu bản chụp (16.12.2026)
- Nhánh `viec/MANKHACH-2a`; cây sạch (không dòng nào khác `??`). `git fetch origin viec/MANKHACH-2a`: HEAD = FETCH_HEAD = `41264f2` (bằng nhau, không cần kéo). Kho mở ở dạng nông (`is-shallow-repository` = true), không cần tải thêm vì hai SHA bằng nhau.
- `git log --oneline -3` lúc mở:
  - `41264f2 PHIEU: MANKHACH-2a — màn khách lúc rảnh: danh sách phát ảnh / video tự cài`
  - `f0a7bce Merge pull request #234 from pos-tuquyduong/viec/GIO-O-1`
  - `038b350 Merge pull request #233 from pos-tuquyduong/viec/SO-QUYET-DINH-8`
- Có commit `PHIEU: MANKHACH-2a` (dòng đầu của log). Sổ việc `TIEN_DO_POS.json:735` ghi MANKHACH-2a `dang_mo`.

## Tình trạng: CHỜ CHỦ QUÁN DUYỆT KẾ HOẠCH (phiếu dặn dừng ở đây)
- Kế hoạch + hình vẽ chữ bố cục + 4 câu hỏi kèm đề xuất: `viec/MANKHACH-2a/ke_hoach.md` (mục 1 và mục 2).
- Chưa sửa dòng code nào, chưa viết bài thử. Khi chủ quán trả lời 4 câu, chạy `/lam-viec MANKHACH-2a tiep` để làm từ bước 4 (bài thử đỏ trước).

## Câu hỏi
Bốn câu nghiệp vụ nằm ở `ke_hoach.md` mục 2 (xen kẽ thế nào · video thế nào · ảnh hiện thế nào · ai được làm gì), mỗi câu có đề xuất để chủ quán chỉ cần xác nhận.

## Ghi chú
- Người gác chặn một lệnh `bash` dạng vòng `for` ghép nhiều `cat` (luật B-CHUONGTRINH: chương trình không có trong danh sách cho phép); mình đổi sang công cụ Read. Không phải sự cố.
- Không thấy thông báo đổi model giữa phiên.
- `npm test` (việc chỉ thêm 2 file `.md`, chưa đụng code): lần đầu **221 đạt · 4 đỏ · 2 cảnh báo** — 4 đỏ là `thu_BH2`, `thu_SAOLUUDEM1`, `thu_NDAPI1`, `thu_INCHU1`, cả bốn do kho mở dạng nông (`git log` không thấy mốc cũ). Sau `git fetch --unshallow` (chỉ tải lịch sử) chạy riêng từng bài: BH-2 100 đạt · 0 hỏng, SAOLUUDEM1 40 · 0, NDAPI1 90 · 0, INCHU1 xanh (S1: 10 file). Không chạy lại cả `npm test` (mất > 20 phút trong máy này). Hai cảnh báo không đọc kỹ vì không liên quan thay đổi.
