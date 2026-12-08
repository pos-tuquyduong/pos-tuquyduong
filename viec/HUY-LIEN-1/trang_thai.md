# HUY-LIEN-1 (đợt A) — trạng thái

## Đối chiếu bản chụp (bước 1)
- Nhánh: `viec/HUY-LIEN-1`; cây sạch; `git fetch origin viec/HUY-LIEN-1` → HEAD `0bd4400` = FETCH_HEAD `0bd4400` (không kéo).
- `git log --oneline -3` lúc mở phiên:
  ```
  0bd4400 PHIEU: HUY-LIEN-1 đợt A — gõ lý do là nút Huỷ đơn sáng (tự chọn Khác)
  f17fa62 Merge pull request #194 from pos-tuquyduong/viec/WALLET-2
  5b43c06 WALLET-2: chat ban 48 — HEAD DA KIEM a92bcc6c
  ```

## Đã làm
1. **Bản mẫu trước** (chủ quán "ok A"): `ban_mau_pos/ban_mau_pos.html` — hàm `goGhiHuy(v)` cạnh `moHuyDon`; ô `#ghi-them-huy` `oninput="goGhiHuy(this.value)"`;
   chữ gợi ý ba nhánh. Chưa chọn ô nào + gõ chữ (bỏ khoảng trắng còn ≥ 1 ký tự) → `S.lyDoHuy='khac'`, vẽ lại, trả con trỏ về cuối chữ; mọi
   trường hợp khác chỉ bật / tắt nút (không vẽ lại — giữ như cũ). `huyDuoc` không đổi (một vị từ cho nút + `xacNhanHuyDon`).
   `ban_mau_pos/thu/thu_hd.js` +7 phép (gõ = chạy ĐÚNG chuỗi `oninput` đang vẽ ra, KHÔNG tự vẽ lại). `DAC_TA.md` +1 dòng.
   `bash ban_mau_pos/chay_thu.sh`: **231 đạt · 0 hỏng** (gốc 224 — số phép tăng).
2. `client/src/components/HopHuyDon.jsx` — `onChange`: `setGhiThem(v); if (!ma && v.trim()) setMa('khac');` + chữ gợi ý ba nhánh.
   `du` (vị từ duy nhất) không đổi: nút `disabled={!du || dangGui}` và `huy()` `if (!du || dangGui) return;` (A2). Máy chủ không đổi.
3. `cong_cu/thu_HUYLIEN1.js` (16 ca) — dựng HopHuyDon THẬT bằng esbuild (khung hook tối giản rút từ `thu_HANCHO1.js`), `ordersApi` giả ghi lại
   thân lệnh huỷ. Đăng ký ở `kiem_tra_truoc_khi_giao.js` (sau `thu_NHANRO1.js`).
4. `client/dist` build lại.
5. Thử bản mẫu trên Chromium thật (script nháp, không trong kho): gõ "đang test" liền một mạch → `lyDoHuy=khac`, ô vẫn giữ con trỏ, chữ đủ
   "đang test", nút sáng; Backspace hết → vẫn `khac`, nút mờ.

## Nghiệm thu — từng mục, kèm bằng chứng
| Mục | Bằng chứng |
|---|---|
| A1 gõ khi chưa chọn → "Khác" sáng + nút sáng | thu_HUYLIEN1 H2a–H2d; thu_hd "gõ 'đang test'…" ×2 |
| A1 đã chọn "Bấm nhầm" → chỉ ghi thêm | thu_HUYLIEN1 H3a–H3b; thu_hd "đã chọn 'Bấm nhầm'…", "huỷ → lý do 'Bấm nhầm · khách gọi lại'" |
| A1 chỉ khoảng trắng → không tự chọn | thu_HUYLIEN1 H4a–H4c; thu_hd "chỉ gõ khoảng trắng…" |
| A1 xoá chữ → giữ "Khác", nút mờ | thu_HUYLIEN1 H5a–H5c; thu_hd "xoá hết chữ…" |
| A1 chữ gợi ý | thu_HUYLIEN1 H1; thu_hd "chưa chọn lý do → gợi ý…" |
| A2 một vị từ; máy chủ không đổi | thu_HUYLIEN1 H6 (tĩnh) + H4c/H5c (gọi thẳng onClick bỏ qua disabled → không gửi); đột biến VS-NUT-VI-TU-RIENG, VS-GUI-VI-TU-RIENG; `git diff f17fa62e -- server` rỗng; thu_HUY1.js C1–C4 (trong npm test) |
| A3 bản mẫu trước + chay_thu.sh + DAC_TA | 231 đạt · 0 hỏng (224 → 231); DAC_TA.md dòng HUY-LIEN-1 |
| A4 bài đỏ trên gốc + đột biến + npm test, build, --day-du, /ra-soat, cong.js | bang_chung_do.txt; đột biến 14/14 BẮT; phần còn lại ghi bên dưới |
| A5 thử tay | chủ quán — xem mục Thử tay |

## Chỗ vá → đột biến (`python3 viec/HUY-LIEN-1/dot_bien.py`)
| Chỗ vá | Đột biến |
|---|---|
| HopHuyDon onChange tự chọn | BV-TU-CHON-KHAC · VS-TU-CHON-DE-LY-DO · VS-KHONG-CAT-TRANG · VS-XOA-CHU-BO-KHAC · VS-TU-CHON-SAI-MA |
| HopHuyDon một vị từ (A2) | VS-NUT-VI-TU-RIENG · VS-GUI-VI-TU-RIENG |
| HopHuyDon chữ gợi ý | BV-CHU-GOI-Y |
| bản mẫu goGhiHuy | BV-MAU-TU-CHON · VS-MAU-DE-LY-DO · VS-MAU-KHONG-CAT-TRANG · VS-MAU-KHONG-VE-LAI · BV-MAU-NUT-TAT |
| bản mẫu chữ gợi ý | BV-MAU-GOI-Y |

Kết quả: ĐỐI CHỨNG thu_hd 20 · 0 XANH, thu_HUYLIEN1 16 · 0 XANH; **TỔNG: 14 đột biến · BẮT 14 · SỐNG 0 · HỎNG 0 · LẠC 0**
(lần đầu BV-MAU-TU-CHON LẠC — chuỗi thay của mình làm bài bản mẫu sập; đổi thành `if(false){ ve();` → BẮT).

## Thử tay (A5 — chủ quán, trên điện thoại)
1. Lịch sử đơn → mở một đơn thử đã thu → **Huỷ đơn**.
2. Không bấm ô lý do nào, gõ "đang test" vào ô → ô **Khác** sáng đỏ nhạt, nút **Huỷ đơn** sáng. (Bấm "Không huỷ" nếu không muốn huỷ thật.)
3. Mở lại, bấm "Bấm nhầm" rồi gõ chữ → vẫn "Bấm nhầm" sáng.

## Phát hiện
- `client/src/pages/Kho/PhatSinh.jsx:92–95` và `client/src/pages/Kho/TheNguyenLieu.jsx:212–216` có cùng khuôn "Khác bắt buộc ghi" (gõ ghi chú khi chưa
  chọn sự cố không tự chọn "Khác"). Ngoài Phạm vi, phiếu không yêu cầu — chủ quán quyết có muốn cùng hành vi không.
- HopXinIn.jsx: lý do mặc định chọn sẵn ('mat_phieu') → gõ chữ là ghi thêm, nút đã sáng — đúng như phiếu, không đổi.
- Bản mẫu: `value="${S.ghiThemHuy}"` không thoát dấu `"` (có từ trước) — chỉ ảnh hưởng bản mẫu (dữ liệu giả), mã thật dùng React. Không sửa.
- `CLAUDE.md` §3 và §9 ghi "186 phép của bản mẫu" — thực tế gốc đã 224 (nay 231). CLAUDE.md máy không sửa.
