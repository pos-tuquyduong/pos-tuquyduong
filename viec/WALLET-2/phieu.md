# WALLET-2 — `GET /api/kh/toi` thêm `khach.the_vi` (true khi thẻ Ví Apple dùng được) để App ẩn / hiện nút "Thêm vào Ví Apple"

<!-- Phiếu do chat POS bàn 48 soạn 07.12.2026 22:20 (main 37a7d676, hợp đồng v42; ANH-APP-1 v43 đang chờ gộp → việc này **v44**). Máy: Claude Code · OPUS.
     Chỉ THÊM một trường đọc, không tiền → chạy thẳng, không chờ duyệt.
     Nguồn: thư `claude/YEU_CAU_APPKH_GUI_POS_07122026g.md` (21:55). Chủ quán 21:50 chốt đưa thẻ Ví Apple vào bản App iPhone nộp đầu tiên.
     Code chat đã đọc (main 37a7d676): server/utils/theVi.js:44 `daCai()` (docChungChi() !== null — MỘT vị từ "đã cài" và "dùng được"), :45 `theViBat()` (pos_settings
     the_vi_bat = '1'); server/routes/kh/index.js:263 GET /toi; cửa /the-vi (cuaTheVi, :303) trả 404 khi tắt, 503 THE_VI_CHUA_CAI khi chưa cài. -->

**Không chờ duyệt** — làm hết.

## Nghiệm thu
- A1 MỘT hàm `theViDungDuoc()` trong `server/utils/theVi.js` = `theViBat()` VÀ `daCai()` — cửa `/the-vi` dùng chính hàm này để quyết 404 / 503 như hôm nay (không đổi hành vi cửa,
  không đổi thứ tự lỗi: tắt → 404 trước, bật mà chưa cài → 503), và `/toi` dùng nó cho trường mới. Không gọi đọc chứng chỉ hai lần thừa trong một yêu cầu.
- A2 `GET /api/kh/toi` → `khach.the_vi: true | false` (luôn có mặt, boolean). Không tốn lượt `/the-vi`, không tải tệp. Lỗi đọc cài đặt → `false` (không làm hỏng /toi).
- A3 Hợp đồng `HOP_DONG_API_KH.md` **v44** (đứng sau v43 ANH-APP-1 — nếu v43 chưa gộp khi máy làm, vẫn ghi v44; chat ghép main sau): bảng cửa /toi, "Ghi chú v44", khối máy đọc
  (`tra` thêm `khach.the_vi`), nhật ký. `cong_cu/thu_HOPDONG_KH.js` khớp. Không đổi cửa `/the-vi`, không mã lỗi mới.
- A4 Bài thử ĐỎ trên gốc (`cong_cu/thu_WALLET2.js`, hoặc mở rộng thu_WALLET1 nếu gọn hơn — ghi SỐ CA): bốn ca bảng chân lý (tắt + chưa cài · tắt + đã cài · bật + chưa cài ·
  bật + đã cài → chỉ ca cuối true) với chứng chỉ giả như thu_WALLET1; `/the-vi` vẫn 404 / 503 / 200 đúng như trước (ca K5); `/toi` không token → 401 như cũ; khoá `khach` của /toi
  đúng danh sách cũ + `the_vi`. Đột biến VS + BV (bỏ vế bật, bỏ vế cài, đảo thứ tự 404/503). Số ca giống nhau có / không Chromium.
  Kho nông làm npm test đỏ oan ("bad revision") → `git fetch --unshallow` trước. `npm test`, `--day-du`, `/ra-soat`, `cong.js chay` ĐẠT.
- A5 Thư trả App KH `viec/WALLET-2/TRA_LOI_APPKH.md`: tên trường `khach.the_vi`, bản v44, điều kiện true.

## KHÔNG làm
- Không đổi cửa `/the-vi`, không đổi giới hạn lượt, không đụng chứng chỉ / biến môi trường.

## Phạm vi
- viec/WALLET-2/**
- server/utils/theVi.js
- server/routes/kh/index.js
- HOP_DONG_API_KH.md
- cong_cu/thu_*.js
- kiem_tra_truoc_khi_giao.js

## Ngân sách
~25 dòng code + ~120 dòng thử.

## Đổi cấu trúc DB
không

## Thư viện mới
không

## Soát bảo mật
không

## Cấm
- KHÔNG gộp, KHÔNG đụng main. Không sửa LUAT_XAY_APP.md, LICH_KHAI_TRUONG.md, QUYET_DINH_CHU_QUAN.md, app_kh/.
