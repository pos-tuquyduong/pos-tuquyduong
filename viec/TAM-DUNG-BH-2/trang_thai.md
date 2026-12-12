# TAM-DUNG-BH-2 — trạng thái

## Bước 1 — đối chiếu bản chụp (12.12.2026)
Nhánh `viec/TAM-DUNG-BH-2`; HEAD = FETCH_HEAD = `de4fdb2` (cây sạch, không cần kéo).
```
de4fdb2 PHIEU: TAM-DUNG-BH-2 — Phạm vi ghi đúng tên tệp bản mẫu (G-LUAT)
521dbd0 PHIEU: TAM-DUNG-BH-2 — nút tạm dừng in đơn App ghi rõ trạng thái + bấm để làm gì (chủ quán 18:46)
d07ab23 Merge pull request #225 from pos-tuquyduong/viec/HIEN-THI-1
```
Mốc phiếu: `521dbd0` (commit `PHIEU: TAM-DUNG-BH-2` đầu tiên).

Số đo trước khi sửa (gốc): `bash ban_mau_pos/chay_thu.sh` → 266 đạt · 0 hỏng (thu_td 25 ca); `cong_cu/thu_TAMDUNGBH1.js` → 37 đạt · 0 hỏng + [C] 48/48;
`cong_cu/thu_HIENTHI1.js` phần D → 72/72.

## Phát hiện
- `ban_mau_pos/DAC_TA.md` dòng 123–128 (mục TAM-DUNG-BH-1) còn tả nút cũ ("⏸ Tạm dừng in đơn App" / dải "Đang tạm dừng…" + nút "In tiếp" / câu hỏi
  "…bấm In tiếp"). File NGOÀI Phạm vi phiếu này → không sửa; đề xuất chat soát sửa đặc tả cho khớp bản mẫu mới (hai dòng chữ, một nút).
