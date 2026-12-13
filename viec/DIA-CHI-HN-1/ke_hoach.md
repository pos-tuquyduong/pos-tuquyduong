# DIA-CHI-HN-1 — kế hoạch (13.12.2026, HEAD 9bdf0be)

Phiếu việc THƯỜNG (không đổi tiền, không DB, không thư viện, không `/api/kh` đổi hình dạng) → chạy thẳng, không chờ duyệt.
Mọi dòng trích dưới đây là dòng đọc trong lượt này, trên HEAD 9bdf0be.

## 0. Hiện trạng đọc được (K1)
- Mọi lời gọi Ahamove có địa chỉ giao đều đi qua **hai hàm** của `server/utils/ahamove.js`: `baoPhi` (dòng 95–106) và `taoChuyen` (dòng 109–114); cả hai dựng
  `path: [diem(lay), diem(giao)]`. Chỗ gọi hai hàm này (Grep `\.(baoPhi|taoChuyen)\(` trong `server/`): `giaoHang.js:216` (`thuMa`, thử mã giảm),
  `giaoHang.js:345` (`taoBaoPhi` — quầy lẫn App), `giaoHang.js:660` (`taoChuyenMoi`: báo phí lại + tạo chuyến). Không file nào khác gọi.
- Chuỗi gửi hôm nay: `phanGiaiDiaChi` (`giaoHang.js:276–285`) → `maViTriLenDau` (Plus Code lên ĐẦU, `maViTri.js:21`) → `d.dia_chi` → LƯU vào `pos_giao_bao_phi.dia_chi`
  (`giaoHang.js:358`), trả ra màn (`:360`), rồi `ghiChuyenDon` chép sang `pos_giao_chuyen.dia_chi` (`:435`), `diemGiao(c)` (`:568`) dựng điểm gọi xe.
  ⇒ chữ LƯU và chữ GỬI hôm nay là MỘT chuỗi; nghiệm thu 2 đòi tách: lưu chữ khách gõ, chỉ chuẩn hoá chuỗi gửi.
- "Mã chờ khoá gợi ý" (cách 1, nhánh chỉ chạy khi có `AHAMOVE_DIA_CHI_URL` + `_KHOA`; QUYET 30.11: Ahamove không có API này → cách 2 vĩnh viễn):
  `ahamove.js:4,19,146–163,165` · `giaoHang.js:273–281` (nhánh cách 1 của `phanGiaiDiaChi`, mã lỗi `DIA_CHI_PHAI_CHON_GOI_Y`, `GOI_Y_KHONG_CO`) · `giaoHang.js:304–309` (`goiY`)
  · `routes/giao-hang.js:35` (`goi_y: aha.coGoiY()`) · `routes/kh/giao.js:36,45–47` (`goi_y: aha.coGoiY()`, `kq.cach === 'goi_y'`) + chú thích `:3–6`.

## 1. Phần A — nối ", Hà Nội" (nghiệm thu 1, 2, 4)
**Phương án A (chọn):** một hàm thuần `diaChiGuiAhamove(chu)` + hằng `TEN_THANH_PHO = 'Hà Nội'` đặt TRONG `ahamove.js`, gọi từ đúng **một** chỗ dựng điểm giao
(`const diemGiao = (d) => diem({ ...d, dia_chi: diaChiGuiAhamove(d.dia_chi) })`), `baoPhi` và `taoChuyen` đều dùng `diemGiao(giao)`. Quầy, App, `thuMa`, gọi xe, tìm lại,
gọi lại — mọi đường tới Ahamove đều đi qua hai hàm đó nên KHÔNG chỗ gọi nào cần sửa (K4: sửa ở nơi hẹp nhất, không ở từng chỗ gọi). ~14 dòng. Chữ lưu / trả ra giữ nguyên (nghiệm thu 2).
- Quy tắc: so không dấu (NFD bỏ dấu, `đ→d`), không phân biệt hoa thường; "đã có" = một TỪ riêng `ha noi` / `hanoi` / `hn` (biên: không dính chữ-số hai bên; `ha\s*noi` cho
  nhiều khoảng trắng). Chưa có → bỏ phẩy / chấm / khoảng trắng cuối, nối `, Hà Nội`. Plus Code đã ở ĐẦU (GIAO-MA-DAU-1) nên "cuối phần chữ" = cuối chuỗi; chuỗi chỉ có mã → `MÃ, Hà Nội`.
  Không phải chuỗi / rỗng → trả nguyên (`diem` đã lọc trường rỗng). Chỉ điểm GIAO; điểm LẤY là địa chỉ chủ quán cài, không đụng.
- Hằng số: tên thành phố là hằng có tên một chỗ trong `ahamove.js` (phiếu cho "hằng số có tên / Cài đặt"; chọn hằng — không thêm khoá Cài đặt, không thêm màn: Phạm vi cấm client; ghi vào Phát hiện nếu chủ quán muốn đóng gói quán khác).

**Phương án B:** nối trong `giaoHang.js` ở từng chỗ gọi (3 chỗ) hoặc trong `phanGiaiDiaChi`. Bị loại: `phanGiaiDiaChi` là nguồn của chữ LƯU (vi phạm nghiệm thu 2); 3 chỗ gọi = 3 chỗ để quên (đúng khuôn K4).

## 2. Phần B — dọn mã chờ khoá gợi ý (nghiệm thu 3, 4)
**Phương án A (chọn): bỏ hẳn cách 1 ở máy chủ, GIỮ NGUYÊN hình dạng câu trả** (App KH và màn quầy cũ đang đọc `goi_y`, `cach`, `data`):
- `ahamove.js`: bỏ `coGoiY`, `goiDiaChi`, `tomDiaChi`, `dsDiaChi`, `goiYDiaChi`, `chiTietDiaChi`, đoạn chú thích đầu file nói `AHAMOVE_DIA_CHI_*` (~−20 dòng).
- `giaoHang.js`: `phanGiaiDiaChi` chỉ còn cách 2 (bỏ tham số `ma_goi_y`, nhánh cách 1 −5 dòng); `goiY(q)` thành hằng `{ cach: 'xac_nhan', goi_y: [] }` (cả hai cửa dùng chung một chỗ); sửa chú thích `:273`, `:380`.
- `routes/giao-hang.js:35`: `goi_y: false`. `routes/kh/giao.js`: `goi_y: false`; `diaChi` trả `{ success, goi_y: false, data: [] }`; bỏ nhánh `kq.loi` chết ở đó; sửa chú thích đầu file. **Cửa, tên trường, trần lượt giữ nguyên.**
- `ma_goi_y` trong thân báo phí / điểm lấy: không còn đọc → bị bỏ qua (không lỗi); thiếu `dia_chi` thì `DIA_CHI_TRONG` như cách 2 hôm nay.
- Hai mã lỗi `DIA_CHI_PHAI_CHON_GOI_Y`, `GOI_Y_KHONG_CO` không còn phát ra. Hợp đồng `HOP_DONG_API_KH.md` (dòng 61, 520, 537, 861, 972) còn nhắc → **không đổi PHIEN_BAN** (hình dạng và tập mã App có thể nhận không đổi: App cũ vẫn
  chạy đúng, `goi_y` luôn false); xác nhận bằng `thu_HOPDONG_KH.js` xanh. Nếu bài đó đỏ vì mã lỗi bỏ đi → cần v57 → ghi `## Câu hỏi`? Không: phiếu cho phép "hợp đồng số kế tiếp + ghi rõ" → khi đó làm v57 + nhật ký + "Ghi chú v57".
- Bài thử cũ đang khoá cách 1 (6 file): `thu_GIAO1.js` (C1, C3, mock `/dplaces` `/gplaces`, d1/d2 điểm lấy), `thu_GIAOTOADO1.js` (T8), `thu_GIAOMATAI1.js` (W0c), `thu_KHMUA2.js` (A1a),
  `thu_SODIACHI1.js` (S53), `thu_GIAOMADAU1.js` (T4). Mỗi ca cách 1 được LẬT thành ca ngược ("đặt biến AHAMOVE_DIA_CHI_* vẫn cách 2") — nên bản mới ĐỎ trên code gốc, XANH trên code mới (CHECKLIST mục 6.8,
  không phải `## Bài thử cũ sửa`); mỗi file ghi `SỐ CA`. Các bài chỉ `delete process.env.AHAMOVE_DIA_CHI_*` (GIAO2/3/4, GIAOLOI1, GIAOMA1, GIAOMATAI1, GIAOTOADO1, HOPDONG_KH, GIAMCHO1) KHÔNG đụng — vô hại.
- Danh sách phần bỏ ghi vào `trang_thai.md` (nghiệm thu 3).
**Phương án B:** chỉ sửa chú thích + để nhánh cách 1 chạy tiếp (0 dòng đổi hành vi, 0 bài cũ sửa). Bị loại: phiếu bảo "bỏ phần chết", QUYET 30.11 bảo "dọn mã chờ khoá"; để lại là giữ đúng thứ chủ quán đã quyết bỏ.
Ngoài Phạm vi, chỉ ghi Phát hiện (không sửa): `client/src/pages/BanHang/KhungGiao.jsx:98,130`, `client/src/pages/CaiDat/GiaoHang.jsx:75,105` (nhánh `goi_y` giờ không bao giờ chạy; chữ liệt kê biến `AHAMOVE_DIA_CHI_*`).

## 3. Ca thử ↔ nghiệm thu (bài mới `cong_cu/thu_DIACHIHN1.js`, đăng ký ở `kiem_tra_truoc_khi_giao.js` — THÊM một dòng `chayBaiThat`)
Bài dùng `database.js` giả trong `require.cache` + **ahamove.js THẬT** với `globalThis.fetch` giả ghi thân yêu cầu (khuôn `thu_GIAOMADAU1.js`; không mạng ngoài, không Ahamove thật).
| Nghiệm thu | Ca |
|---|---|
| 1 nối khi thiếu | U1 không "Hà Nội" → `…, Hà Nội`; U2 chữ cuối có phẩy / chấm / khoảng trắng → không `, ,` / `.,`; U3 mã Plus Code ở đầu → `MÃ, chữ, Hà Nội`; U3b chỉ có mã → `MÃ, Hà Nội` |
| 1 đã có → không nối hai lần | U4 `Hà Nội` / `HÀ NỘI` / `ha noi` / `Hanoi` / `hn` / `HN` / `Hà  Nội` (hai khoảng trắng) / `TP. Hà Nội.` / NFD rời dấu; mỗi kiểu một ca |
| 1 biên (K3 ngay trên + ngay dưới) | U5 `HN` là từ riêng ("Q. Hai Bà Trưng, HN") giữ; `hn` DÍNH chữ ("Khn", "Nhna", "hn2") → vẫn NỐI; `Hà Nam`, `Hà Đông` (không phải Hà Nội) → NỐI; "Hà Nội" dính chữ liền ("HàNội") |
| 1 mọi chỗ gửi | T1 `aha.baoPhi` thật: thân gửi `path[1].address` có `, Hà Nội`, `path[0]` (điểm lấy) NGUYÊN; T2 `aha.taoChuyen` thật: cùng; T3 qua `gh.taoBaoPhi` thật (quầy) và (có `khachId` — đường App); T4 qua `thuMa` (mã giảm bật): lời hỏi báo phí CÓ mã cũng có `, Hà Nội`; T5 tĩnh: mọi `path: [` trong `ahamove.js` dựng bằng `diemGiao` |
| 2 chữ lưu giữ nguyên | T3: `pos_giao_bao_phi.dia_chi` (INSERT tham số 2) = chữ đã chuẩn như hôm nay (có Plus Code đầu, KHÔNG có `, Hà Nội` thêm), `r.dia_chi` cùng; T6 tĩnh: `TEN_THANH_PHO` khai báo đúng 1 lần, chuỗi `Hà Nội` không rải trong `giaoHang.js` / routes |
| 3 dọn | C1 tĩnh: `server/` không còn `coGoiY` / `goiYDiaChi` / `chiTietDiaChi` / `AHAMOVE_DIA_CHI`; C2 đặt hai biến `AHAMOVE_DIA_CHI_*` rồi gọi `gh.goiY`, `taoBaoPhi({ ma_goi_y, dia_chi })` → vẫn cách 2 (báo phí chữ 200, `can_xac_nhan: true`), `{ ma_goi_y }` không `dia_chi` → 400 `DIA_CHI_TRONG`; không lời gọi `fetch` tới `AHAMOVE_DIA_CHI_URL` |
| 4 không đổi `/api/kh` | C3 `GET /kh/giao/cai-dat` `goi_y: false`, `GET /kh/giao/dia-chi` `{ success, goi_y: false, data: [] }` (đã có ở `thu_KHMUA2` A1b/A6 — giữ); `thu_HOPDONG_KH.js` xanh |
Luồng hợp lệ phải KHÔNG bị chặn (K5): địa chỉ có sẵn Hà Nội (đa số ca thật — App gửi "…, Phường, Hà Nội", HOP_DONG), địa chỉ từ sổ (`tuSo`), điểm lấy hàng ở Cài đặt (`datDiemLay` — không nối), chuyến cũ đã có `dia_chi` lưu (gọi lại / tìm lại gửi lại qua `taoChuyen` → nối cùng quy tắc, KHÔNG nối hai lần vì đã có), địa chỉ HCM ("…, HCM" → bị nối `, Hà Nội`: ngoài giao 10 km nên không luồng thật; ghi Phát hiện).
Đường tiền: **không** đụng (không `orders.js`, không phí, không ví) → không cần ca hai người cùng bấm; phí / km / mã giảm vẫn do Ahamove tính — nhưng địa chỉ gửi đổi có thể đổi km/phí Ahamove trả: **CHƯA KIỂM thật** (không gọi Ahamove thật — luật phiếu).

## 4. Đột biến (`dot_bien.py`, mỗi chỗ vá một dòng)
`BV-bo-noi-bao-phi` (baoPhi dùng `diem(giao)` trần) · `BV-bo-noi-tao-chuyen` · `BV-bo-ham` (hàm trả nguyên) · `VS-noi-hai-lan` (không kiểm "đã có") · `VS-bo-so-dau` (so có dấu) · `VS-hn-dinh-chu` (bỏ biên từ: "Khn" bị coi là có) ·
`VS-khong-hoa-thuong` · `VS-phay-cuoi` (không bỏ phẩy cuối) · `VS-noi-ca-diem-lay` (nối cả `lay`) · `VS-luu-chu-da-noi` (ghi chữ đã nối vào bảng — kiểm nghiệm thu 2) · `BV-cach1-con` (đưa `coGoiY` / nhánh cách 1 trở lại) · `VS-goi-y-van-dung` (`goiY` gọi Ahamove khi có biến).
Mỗi tên neo chuỗi NGẮN, riêng, khớp đúng số lần ghi sẵn; chạy từng tên + đối chứng (K3).

## 5. Kích thước (so với "Nhỏ")
Mã chạy thật ≈ +16 / −32 dòng (4 file `server/`); bài mới ≈ 120 dòng; 6 bài cũ lật ca ≈ ±60 dòng; 1 dòng đăng ký ở `kiem_tra_truoc_khi_giao.js`. Ngoài Phạm vi: không đụng.

## 6. Soát kế hoạch (agent phụ chỉ đọc, 13.12.2026) — điều nhận và điều không
- **NHẬN — `thu_GIAOTOADO1.js` đỏ vì Phần A** (kế hoạch ban đầu sót): mock Ahamove tra bảng `DEN[gui.address]` theo chuỗi nguyên văn (dòng 50–67, 78–79); sau khi nối ", Hà Nội" tra trượt.
  Bài cũ chạy trên code mới ĐỎ → là bài sửa thường (mục 6.8–6.9 LUAT_XAY_APP), KHÔNG vào `## Bài thử cũ sửa`: đổi khoá mock sang khớp tiền tố (bỏ ", Hà Nội" cuối) VÀ thêm 1 ca ĐỎ trên gốc
  (chuỗi gửi có ", Hà Nội"). Phải chạy bản gốc của bài này trên code mới để xác nhận trước khi sửa. Quét lại TOÀN bộ `cong_cu/thu_*.js` bằng `npm test` sau khi vá (K4) — không tin lời "bài khác an toàn".
- **NHẬN — `cong_cu/tu_thu/` (kịch bản trình duyệt chạy tay) nằm NGOÀI Phạm vi** (`tu_thu/ahamove_gia.js:41–50` đặt `AHAMOVE_DIA_CHI_*`, `kich_ban/07_giao_hang.js:9–24` bấm gợi ý): không sửa → ghi `## Phát hiện`
  (kịch bản 07 sẽ đỏ khi chạy tay; không chạy trong `npm test`).
- **NHẬN — gọn hơn:** `routes/giao-hang.js:37` KHÔNG đụng (`gh.goiY` giữ hằng nên `/dia-chi` tự đúng); `routes/kh/giao.js` chỉ đổi `goi_y: false` ở `caiDat` + `diaChi` (bỏ nhánh `kq.loi` chết ở đó).
- **KHÔNG nhận — "xoá ca cách 1 thay vì lật":** bài cũ đã sửa mà xanh trên gốc thì A11 đòi `## Bài thử cũ sửa` mà phiếu không có. Mỗi bài cũ đụng vào giữ MỘT ca đỏ-trên-gốc (lật ca), phần còn lại xoá.
- **Còn thiếu ca (ghi CHƯA KIỂM):** đường `taoChuyenMoi` thật qua `gh.goiXe` (chỉ có ca tĩnh T5 + `aha.taoChuyen` thật T2); trần 200/300 kiểm TRƯỚC khi nối nên chuỗi gửi có thể dài hơn tối đa 9 ký tự — chưa biết Ahamove có trần riêng;
  chữ LƯU ở `pos_giao_chuyen.dia_chi` là bản chép của `pos_giao_bao_phi.dia_chi` (`giaoHang.js:435`) — giữ nguyên theo cấu trúc, không có ca riêng.
