# DONVI-1b — trạng thái

Mở phiên làm code (26.12.2026): nhánh `viec/DONVI-1b`, HEAD = FETCH_HEAD = `8248273` (bằng nhau — không kéo).
```
8248273 PHIEU: DONVI-1b — chat ghép main 4d8c9e71, đủ việc trước, mở máy được
fa339f7 Merge remote-tracking branch 'origin/main' into viec/DONVI-1b
4d8c9e7 Merge pull request #280 from pos-tuquyduong/viec/LICH-HO-2
```
(Phiên kế hoạch 25.12 mở ở `f1d92b0`.) Code GỐC để so = `8248273`.

## Đã làm gì (lời thường)
Đổi hộ ở quầy giờ như mở một phần mềm khác: màu và dải tên trên cùng đổi theo hộ; tới giờ đổi mà quầy còn giỏ dở thì máy tự chờ; mỗi hộ một khay két, khay
rút ra thì "chờ đếm" chứ không bắt dừng bán; đơn của hộ khác muốn huỷ / hoàn / đền phải có quyền và gõ PIN, tiền luôn trừ vào hộ của bill gốc.

## Chỗ vá ở đâu
| Phần | File |
|---|---|
| Hộ đang bán do máy chủ giữ, chờ giỏ, nhiều máy | `server/ho/doi.js` (một hàm `doi`), `server/ho/nhip.js`, `server/ho/duLieu.js` (`hoLuc`, `duocDoi`), `client/src/components/hoQuay.js` |
| Két theo hộ, chờ đếm, mở két | `server/ho/ket.js` (mỗi lần đếm: sổ = "để lại" lần trước + tiền từ lúc đó), `server/utils/doiSoat.js` (`ghiMoi` nhận `khay`), `server/utils/donThu.js`, `client/src/components/KetHo.jsx`; bước CSDL `server/nang_cap/120_ho_quay.js` (chỉ THÊM) |
| Cổng đơn hộ khác | `server/ho/cong.js` (một cổng) ← `orders.js` huỷ + xoá, `damages.js`, `refunds.js` gửi + duyệt, `packages.js` kết thúc gói, `server/hoan/`; xin huỷ đích danh `server/viec/` (loại `huy_ho_khac`, quyền `qt_don_ho_khac`) |
| Dòng hộ trên bill | `server/routes/hoaDon.js` (`hoaDonCuaQuay`), `server/utils/hangDoiIn.js`, `client/src/utils/hoaDon.js`, `InvoicePreview.jsx` |
| Tông màu, dải tên | `client/src/tong.css`, `client/src/index.css`, `banHang.css`, `DaiHo.jsx` |
| Thẻ Hộ kinh doanh | `client/src/pages/CaiDat/TuyChinhHo.jsx`, `HoKinhDoanh.jsx`; `server/ho/duong.js` (`PUT /ho/tuy-chinh`, `GET /ho/nhat-ky`, `POST /ho/nhip`) |

## Ảnh hưởng (LUAT §9.1)
**ĐỔI:** cách chọn hộ lúc ghi đơn ở quán hai hộ (trạng thái máy chủ, có chờ giỏ) · két Đối soát tách theo khay từ lúc mở khay hộ 2; `POST /reports/doi-soat/ghi` loại két ở quán hai khay phải kèm `khay` (không có → 409 `KHAY_CHUA_RO`) · đường huỷ / xoá / đền / hoàn / kết
thúc gói thêm cổng hộ · bill có thể thêm một dòng (công tắc mặc định TẮT) · màu màn quầy khi hai hộ · lịch sang hộ chưa có cổng chuyển khoản bị từ chối.
**GIỮ NGUYÊN (có ca khoá):** số két của ngày cũ thời một khay (ca K16) · quán một hộ — không khoá mới, không dải, không đổi màu, két và bill y cũ (nhóm ca A) · mọi công thức tiền (`cauDongTienSo` chỉ thêm
cột hộ khi được hỏi; ca C4: Σ hai khay = cả quán, tiền mặt lẫn chuyển khoản, có cả đơn cũ chưa có hộ) · `/api/kh` và `HOP_DONG_API_KH.md` không đổi · bill trong App
(ca D6) · chặn mã QR của hộ chưa có cổng · thu bill cũ, duyệt huỷ ở mục Việc, đánh dấu đơn thử không bị cổng hộ chặn · nút Huỷ / chữ cảnh báo giữ đỏ mọi tông (ca T2) ·
tem ly, màn khách · khôi phục file sao lưu cũ.

## Chỗ vá → đột biến
Chạy: `python3 viec/DONVI-1b/dot_bien.py [tên]` (có đối chứng). Kết quả: xem "Kết quả kiểm".

| Chỗ vá | Đột biến |
|---|---|
| đổi hộ + nhịp (doi.js, duLieu.js, nhip.js) | `VS-HO-DOI-KHI-CO-GIO` · `VS-HO-DOI-KHONG-CAS` · `BV-HO-DOI-KIEM-LAI` · `VS-NHIP-HET-76` · `VS-NHAC-SAU-16-PHUT` · `BV-VUA-KHOI-DONG` · `BV-TRAN-MAY-GIU-GIO` · `VS-HO-LICH-KHI-DANG-CHO` · `VS-KET-HO-CU-KHI-TAT-MAY` · `BV-QUAN-MOT-HO` · `BV-LICH-HO-CHUA-CONG` · `BV-MAC-DINH-CHUA-CONG` · `BV-TUY-CHINH-PIN` · `BV-TIEN-DAU-KET-SO-NGUYEN` |
| két theo hộ (ket.js, doiSoat.js) | `VS-KET-HO-THEO-DANG-BAN` · `VS-DOI-SOAT-MOT-DUONG-GHI` · `BV-KET-THUC-GOI-PIN` · `BV-KET-LOC-HO` · `BV-KET-LOC-HO-1` · `VS-SOKET-MAC-DINH-HO1` · `BV-KET-CHOT-LUC-DEM` · `VS-KET-DEM-LAI-GIU-MOC-CU` · `BV-MO-KET-MOT-LAN` · `VS-MO-KET-SO-0` · `BV-KHAY-CHUA-CO` · `BV-KET-SUA-SO-GO-NHAM` · `BV-KET-CHUA-CAT-TIEN` · `VS-KET-LUI-MOT-LAN` · `BV-KET-BO-MOC-DA-THAY` · `VS-KET-BO-CA-MOC-DUNG` · `BV-KET-LIEN-TRUOC-LAN-NHAM` · `VS-KET-CHI-SO-DAY-DA-GOP` · `BV-KET-LUU-HAI-LAN` · `BV-KET-NGAY-CU-MOT-KHAY` · `VS-KET-CHE-DONG-LECH` · `BV-KET-SUA-KHI-KHONG-CO-TIEN` · `VS-KET-SUA-KHI-CO-TIEN` · `VS-KET-SO-VOI-SO-TRUOC-KHI-CAT` · `VS-KET-DEM-BU-CHOT-LUC-GO` · `BV-KET-CHO-DEM-KHI-CO-TIEN` · `VS-KET-CHO-DEM-THEO-LUC-RUT` · `VS-KET-GHI-KHAY-DANG-BAN` · `BV-KET-KHAY-CHUA-RO` · `BV-KET-SAU-DEM` · `BV-NHIP-DAU-GIO-HO-2` · `BV-DON-THU-THEO-KHAY` · `BV-SAO-LUU-DOI-HO` |
| dòng hộ trên bill | `VS-BILL-HO-DANG-BAN` · `BV-CONG-TAC-BILL` · `BV-BILL-TRAM-IN` |
| cổng đơn hộ khác: mỗi đường một đột biến | `BV-DON-HO-KHAC-HUY` · `BV-DON-HO-KHAC-XOA` · `BV-DON-HO-KHAC-DEN` · `BV-DON-HO-KHAC-HOAN-THANG` · `BV-DON-HO-KHAC-HOAN-XIN` · `BV-NGUOI-DUYET-HOAN` · `BV-DON-HO-KHAC-HOAN-VI-GUI` · `BV-DON-HO-KHAC-HOAN-VI-DUYET` · `BV-DON-HO-KHAC-KET-THUC-GOI` · `BV-DON-HO-KHAC-XIN-HUY` · `BV-DON-HO-KHAC-QUYEN` · `VS-HO-KHAC-HOI-NHAM-PIN` · `BV-DON-HO-KHAC-PIN` · `BV-DON-HO-KHAC-TRONG-GIAO-DICH` · `VS-HO-KHAC-SO-HO-1` · `BV-NHAT-KY-HO-KHAC` · `BV-NHAT-KY-DUYET-HOAN` · `BV-XIN-HUY-LY-DO-SAN` · `VS-XIN-HUY-SAN-MAT-BO-DI` · `BV-LOI-LY-DO-SAN` |
| màn | `VS-TONG-CHU-MO` · `VS-TONG-DOI-MAU-CANH-BAO` · `BV-DAI-QUAN-MOT-HO` · `BV-GO-TONG` · `VS-DAI-VANG-LUON-HIEN` · `VS-DAI-LAP-CHU-HO` · `BV-NHIP-NOI-DUOI` · `BV-NHIP-CHI-KHI-DOI` · `VS-NHIP-LOI-VE-MOT-HO` · `VS-PIN-DUYET-GUI-NHAM` · `BV-HO-KHAC-DUOC-LAM` · `BV-DONG-O-PIN` · `VS-DONG-O-PIN-DE-KET-QUA` · `BV-NHAC-KHAY` · `BV-HOP-HUY-GUI-DUYET` · `VS-GUI-DUYET-LOAI-CU` · `BV-GUI-DUYET-DO-DA-PHA` · `VS-GUI-DUYET-MAT-DO-DA-PHA` · `VS-GUI-DUYET-MAT-CACH-HOAN` · `BV-MAN-GUI-KHAY` · `BV-MAN-SAU-DEM` · `BV-MAN-SAU-DEM-HAI-LAN` · `BV-MAN-DEM-BU` · `BV-MAN-DA-DEM-TRUOC` · `BV-MAN-XOA-O-SAU-LUU` · `BV-KHAY-RUT-CHI-HOM-NAY` · `BV-KET-QUYEN-GHI` · `VS-TONG-SAI-HO` · `BV-BAO-THIEU-O` · `BV-CANH-BAO-CHUYEN-KHOAN` · `BV-HOI-GIO-DO` · `BV-DONG-HO-CHI-KHI-GUI` · `VS-DONG-HO-CAT-CHU` |

## Bài thử
`viec/DONVI-1b/bang_chung_do.txt`: 15 bài đỏ trên gốc `8248273`, xanh trên code đã vá (dòng `SỐ CA`). Hai bài mới: `cong_cu/thu_DONVI1b.js` (máy chủ thật + CSDL tạm),
`cong_cu/thu_DONVI1bUI.js` (thành phần màn + CSS). 13 bài cũ sửa vì hành vi đã duyệt đổi — bản GỐC của các bài đó chạy trên code mới cũng ĐỎ → bài sửa thường (luật 6.8),
không cần `## Bài thử cũ sửa`. Các danh sách trắng chỉ thêm đúng mục mới, vẫn so BẰNG (luật 6.7).

## Phát hiện
- **Thu bill cũ chưa thu:** màn quầy hiện KHÔNG có chỗ nào gọi `payDebt` (`grep payDebt client/src` chỉ ra định nghĩa ở `utils/api.js`). Máy chủ đã tính đúng khay của bill;
  nhãn "Bill hộ A — bỏ tiền vào khay hộ A" chưa có màn để gắn. Không dựng màn mới.
- **Bill và NĐ 254/2026 Điều 10 khoản 4:** (d) thời điểm lập — có in. (c) tên hàng, số lượng, thành tiền — có; **đơn giá không in riêng** (món 2 ly chỉ thấy thành tiền). Để HDDT-SAN-1
  hoặc một việc bill riêng.
- Hai hộ có thể chọn cùng một tông màu (máy không cấm).
- Đơn giao Ahamove của hộ khác: huỷ chuyến Ahamove diễn ra trước, rồi mới gặp cổng hộ khác ở bước huỷ đơn.
- Chuông nổi chạm nút ở vài màn điện thoại — có sẵn từ trước, không đụng.
- Chữ trắng trên phần sáng nhất của thanh bên tông Hồng pastel chỉ khoảng 2,9:1 (màu chủ quán cho). Sami dùng Xanh thiên thanh nên không gặp.
- Người gác chặn `git ls-remote` → không đọc được nhánh `viec/*` đang mở (LUAT §9.3). Số bước CSDL 120 là số tạm theo phiếu.
- **Đổi cách trả chuyển khoản → tiền mặt SAU khi đã đếm khay:** sổ tính theo giờ tạo đơn nên lần đếm cũ đổi số (đổi cách trả vốn là sửa ghi nhầm — lúc đếm tiền mặt ấy đã nằm
  trong khay). Hành vi có sẵn, không đổi công thức; đếm lại là khớp.
- **Người duyệt yêu cầu gửi TRƯỚC lúc đổi hộ** (hoàn tiền / huỷ + hoàn ngoài máy) không bị hỏi thêm quyền "đơn hộ khác": theo kế hoạch đã duyệt, đường duyệt ở mục Việc không chặn. Vẫn cần
  quyền duyệt + PIN, tiền trừ đúng hộ của bill, có nhật ký.
- Xoá hẳn (nút xoá của chủ quán) một đơn hộ 2 đã có dòng thu nợ / hoàn: dòng mồ côi không còn đơn để tra hộ → tính về khay hộ 1.
- Đầu màn Báo cáo ở 1024: sáu nút tab đè lên chữ "Báo cáo" — việc này không thêm tab, không sửa ở đây.
- `cong_cu/thu_VOUCHER2.js` ca A4 đỏ 1 lần khi chạy song song nhiều bài, chạy lại xanh.

## Câu hỏi
**Bản mẫu giao diện (`ban_mau_pos/`) chưa thêm dòng hộ trên bill.** Người gác và cổng CI coi thư mục này là file luật: phiếu ghi `ban_mau_pos/**` chưa đủ, phải ghi ĐÚNG TÊN file.
Mình không lách. Code thật của bill đã làm theo đúng Q12 (công tắc mặc định TẮT nên bill đang chạy y như cũ). Đề xuất: chat thêm ba dòng này vào `## Phạm vi` rồi mình
(hoặc chat) thêm vào bản mẫu:
`ban_mau_pos/ban_mau_pos.html` · `ban_mau_pos/DAC_TA.md` · `ban_mau_pos/thu/thu_hoquay.js`.

**Có thêm nút "Sửa lần đếm vừa rồi" ở két không?** Bây giờ nhân viên đếm lại thì máy tự đoán đó là "sửa số gõ nhầm" hay "lần đếm mới". Máy đoán đúng ở mọi tình huống thường gặp đã thử, nhưng bốn lượt soát đều tìm
thêm được trường hợp hiếm. Đề xuất: làm nút đó ở một việc nhỏ sau — nhân viên nói rõ ý, máy thôi đoán, bớt được đoạn code khó nhất. Không gấp, không chặn bản này.

## Soát code độc lập (`/ra-soat`)
**Lần 1 (HEAD `0d22422f`) — KHÔNG ĐẠT** → vòng sửa 1 (`cabd0913`):
- L1 NẶNG `server/ho/ket.js`: đếm lại khay đã rút sau khi có tiền vào / ra → lệch oan rồi cộng tiền hai lần ở ca sau (12:30 đếm 105.000 khớp, để lại 100.000; 12:40 thu bill 30.000; 12:50 đếm
  lại 130.000 → báo +25.000 sai). Sửa: mỗi lần đếm chốt đúng lúc đếm. Ca K1–K5.
- L2 NẶNG `doiSoat.js` + `KetHo.jsx`: hộ đổi trong lúc đang đếm → số khay hộ 1 ghi vào khay hộ 2 (−195.000 oan). Sửa: màn gửi kèm khay đang hiện. Ca K6, K7, màn K3.
- L3 VỪA: đếm khay rút hôm nay âm thầm sửa sổ hôm qua → ca K12. L5 VỪA: đếm ngay trước giờ đổi vẫn đòi đếm và lệch −85.000 oan → ca K2.
- L6 VỪA / NHẸ `doi.js`: nhịp đầu tiên rơi vào giờ hộ 2 → khay hộ 1 không đếm được → ca K15.
- L4 VỪA (đổi cách trả sau khi đếm) và L7 NHẸ (người duyệt sau lúc đổi hộ): giữ, xem Phát hiện. L8: hồ sơ thiếu mục → đã điền.
- Nghi ngờ: đơn hộ 2 bị xoá để lại dòng mồ côi; máy chủ vừa khởi động lại mà hôm nay chưa có đơn thì đổi ngay; phiên tiền mặt tạo trước / chốt sau; khay đếm sau nửa đêm thuộc ngày sau.
  Nghiệm thu 22/25 (thiếu: chênh két đúng, bản mẫu, kết quả chạy đột biến).

**Lần 2 (HEAD `5b325f42`) — KHÔNG ĐẠT**, xác nhận L1, L2, L3, L5, L6 đã hết; "không tìm thấy dãy đếm nào giấu mất tiền thừa / thiếu thật" → vòng sửa 2 (`52295346`):
- 1 VỪA `ket.js`: gõ nhầm số rồi đếm lại đúng mà ngày vẫn lệch (gõ 100, thu 50, đếm đúng 1.050 → −900 và +900; lưu nhầm hai lần; đếm lại vẫn thiếu nhưng gần số nhầm hơn). Ca K9c, K9d, K9e.
- 2 NHẸ: ngày cũ thời một khay đếm hai lần bị đổi số → ca K16. 3 NHẸ: không đếm bù được ngày cũ cho khay không đang bán → ca K13, màn K12, K14.
- 4 NHẸ: khay đã đếm hôm trước, không tiền mới, vẫn báo "chưa đếm" → màn K11; ô nhập giữ số sau khi lưu → màn K13. 5 NHẸ (ba hộ, vài giây quanh giờ đổi bị 409): hết, vì nay ghi thẳng
  vào khay màn gửi. 6 NHẸ: chú thích `@media print` → sửa chữ.
- Nghi ngờ: đếm 500, khai cất hết, rồi đếm 300 — máy coi là sửa (−200), thật có thể là thừa 300; cả hai đều báo lệch. Nghiệm thu 13/14 nhóm (thiếu bản mẫu — chờ Phạm vi).
- Gợi ý gọn hơn: nút "Sửa lần đếm vừa rồi" thay cho luật đoán — thêm cột + đổi màn, cần chủ quán quyết.

**Lần 3 (HEAD `52295346` + bằng chứng) — KHÔNG ĐẠT, còn đúng 1 lỗi NHẸ** ("không ghi sai tiền, không giấu thừa/thiếu, không đụng điểm, ví hay bảo mật") → vòng sửa 3 (`8dab6e44`, `7f9d6b53`):
- `server/ho/ket.js`: vừa cất tiền xong mà gõ dư số 0, đếm lại đúng vẫn báo thiếu oan (5.000.000 cất 4.000.000 → gõ 10.000.000 → đếm đúng 1.000.000 → THIẾU 4.000.000). Sửa: mỗi lần đếm chọn
  một mốc để nối, xét cả mốc đã bị thay. Ca M1; nhóm giả lập M2, M3; đột biến `VS-KET-CHI-SO-DAY-DA-GOP`.
- Sáu lỗi của lần 2: hết. Lướt toàn diff: không thấy lỗi mới. Nghiệm thu 5/5 mục thuộc 1b (không tính bản mẫu).
- Nghi ngờ: gõ nhầm, có tiền ở giữa, đếm lại và THIẾU THẬT → ngày vẫn báo lệch đúng, tổng đúng, nhưng tách hai số to (mất 20 hiện −180 và +160). Lúc mọi quầy trống giỏ, tới 30 giây sau giờ đổi,
  khay hộ cũ chưa từng rút chưa có ô nhập; tự hết ở nhịp sau.

**Phiên chính tự bắt ở vòng 3 (bộ kiểm đầy đủ báo, người soát lần 3 không thấy):** vòng sửa 2 bỏ tham số đường dẫn của `ghi` trong `DoiSoat.jsx` → nút "Xử lý" của Đối soát gửi nhầm sang cửa ghi
két. Đã trả lại; `thu_DOISOATXULY1.js` ca A11i bắt, thêm đột biến `VS-DOI-SOAT-MOT-DUONG-GHI`. Bản đang bán chưa hề có lỗi này. Cùng lần đó `thu_GOI1.js` ca B5c đỏ vì lời gọi kết thúc gói nay kèm PIN
(Q6) → sửa ca, thêm `BV-KET-THUC-GOI-PIN`.

**Lần 4 (HEAD `7f9d6b53`, soát hẹp phần két vừa viết lại) — KHÔNG ĐẠT** ("không thấy dãy nào làm mất tiền thật, không thấy giấu một khoản mất đơn lẻ"; `DoiSoat.jsx` và `client/dist` ổn) → vòng sửa 4
(`30e124df`), vòng CUỐI theo LUAT 6.5:
- L1 VỪA `ket.js`: cất tiền, gõ dư số 0, đếm lại mà thiếu nhẹ thật → báo −4.050 thay vì −50 (nghìn). Sửa: so cả với lần đếm liền trước lần gõ nhầm. Ca M1b, đột biến `BV-KET-LIEN-TRUOC-LAN-NHAM`.
- L2 VỪA `ket.js`: gõ dư số 0 trúng đúng sổ trước khi cất → báo thiếu cả khoản đã cất. Sửa: đếm khớp chỉ bỏ các mốc có dòng lệch. Ca M1c, đột biến `VS-KET-BO-CA-MOC-DUNG`.
- L3 VỪA (bài thử): hàm ngẫu nhiên tự viết lặp vòng — "12.000 ngày" chỉ có 894 ngày khác nhau, M2 xanh oan. Sửa: bộ sinh số đúng, ca M0 đếm số ngày khác nhau.
- L4 NHẸ (bài thử): M3 bỏ qua tổng chênh khi có gõ nhầm → thêm ca M4 (số tiền kiểu quán, đòi tổng đúng từng đồng cả khi có gõ nhầm). L5 NHẸ: nhánh không tới được → bỏ, chọn hướng báo lệch.
- M1b, M1c, M2, M4 ĐỎ trên `7f9d6b53`, xanh trên `30e124df`. Mô phỏng ngẫu nhiên riêng của người soát chạy lại trên bản mới: 39.780 ngày không mất tiền → 0 báo oan; 39.713 ngày có mất và gõ nhầm → 0 hiện khớp.
- **Nói rõ:** L1–L3 người soát xếp VỪA, không phải NHẸ. Phiên chính vẫn sửa ở vòng 4 vì chỉ sai con số "thừa / thiếu" hiện ở Đối soát, không đổi tiền, điểm, ví, bảo mật và nằm trong Phạm vi. Bản sau vòng 4
  CHƯA có người soát độc lập đọc lại → cần chat soát thay.


## Soát bảo mật
Số lỗi trước lọc / sau lọc: lần 1 (HEAD `0d22422f`) 0 / 0 · lần 2 (HEAD `0f24c165`) 0 / 0. Báo cáo cả hai lần: "No vulnerabilities found".
Đã kiểm (lần 2): câu SQL đều dùng tham số; `khay` gửi lên không chọn được khay tuỳ ý; ghi két cần quyền `view_reports`; tiền tính ở máy chủ; `batDau` → `doi`; `KetHo.jsx` không chèn HTML thô; cổng đơn hộ
khác ở huỷ, xoá, đơn thu, đền, hoàn, kết thúc gói; `server/viec` duyệt `huy_ho_khac` kiểm lại quyền + PIN + đích danh; `/api/pos/ho`; bốn khoá mới trong sao lưu / khôi phục; không lộ PIN hay khoá.
Quan sát (không phải lỗ hổng): (1) yêu cầu hoàn gửi trước lúc đổi hộ không kiểm lại `qt_don_ho_khac` khi duyệt — có chủ ý, xem Phát hiện; (2) `GET /settings` có thể cho nhân viên thấy tiền đầu két và hộ
đang bán — không phải bí mật.
Sau lần 2 còn hai vòng sửa code: vòng 2 BỎ một cửa ghi két và siết kiểm `khay`, vòng 3 chỉ đổi phép tính hiển thị trong `ket.js` và trả lại đường gọi cũ — không thêm cửa, quyền hay dữ liệu trả ra. Đã
dùng hết hai lần soát bảo mật cho phép, nên phần này do phiên chính tự rà, không phải người soát độc lập.

SOÁT BẢO MẬT: ĐẠT

## Ảnh để chủ quán chốt
Thư mục `viec/DONVI-1b/anh/`, mỗi màn có bản `_390` (điện thoại) và `_1024` (máy tính bảng):
- `1_ban_hang_tu_quy_duong` — đang bán hộ Tứ Quý Đường (đỏ son, có dải tên)
- `2_ban_hang_sami_thien_thanh` — đang bán Sami 15 (Xanh thiên thanh, nút Sáng, thanh bên Đậm); `2b` Hồng pastel, `2c` Xanh ngọc phỉ thuý
- `3_dai_cho_doi` — dải vàng nhắc khi quá 15 phút còn giỏ dở
- `4_ho_kinh_doanh` — thẻ Hộ kinh doanh trong Cài đặt riêng (tông, tiền đầu két, công tắc bill, nhật ký)
- `5_doi_soat_ket` — Đối soát: khay đang bán và khay chờ đếm
- `6_bill_dong_ho_sami` — bill bật dòng hộ
- `7_huy_don_ho_khac` — huỷ đơn hộ khác: ô PIN ghi rõ hộ
- `7_lich_su_don` — màn Đơn với dải tên hộ (chưa lọc theo hộ: phần lọc ở DONVI-1c)
Tab Thuế làm ở DONVI-1c nên chưa có ảnh.

## CHƯA KIỂM
- **Máy in thật, Turso, nhiều máy quầy thật cùng lúc:** mới thử bằng máy chủ thật + kho tạm trong máy mây.
- Đơn ghi trong khoảng 75 giây đầu sau khi máy chủ khởi động lại, đúng lúc giao giờ, có thể còn tính hộ cũ (máy đang chờ nghe hết các quầy). Tab đang có giỏ bị đóng ngang vẫn được tính tối đa
  75 giây. Giỏ mở đúng khoảnh khắc nhịp của máy khác đang đổi: giỏ ấy chốt theo hộ mới.
- Máy chủ vừa ngủ dậy mà hôm nay chưa bán đơn nào: đổi ngay theo lịch, không hỏi giỏ (chủ ý, để đơn đầu ngày đúng hộ).
- **Công thức két sau vòng sửa 4** chưa có người soát độc lập đọc lại (hết số vòng) — chat soát thay.
- **Thừa rồi mất đúng bằng số thừa → hiện "khớp"** (sổ 1.000, đếm 1.050, bán 200, ai đó lấy 50, đếm 1.200): máy không phân biệt được với gõ nhầm 1.050; lần đếm 1.050 vẫn còn trong lịch sử. Tương tự, số
  đếm trùng tình cờ đúng một mốc cũ có thể thay mất dòng lệch trước đó — dựng tay thì ra, giả lập không gặp.
- Máy đoán "sửa số vừa ghi" hay "lần đếm mới" từ con số: đã khoá các tình huống thường gặp, vẫn có dãy số nhập nhằng (đếm 500, khai cất hết, rồi đếm 300). Khi đó ngày vẫn báo lệch, dòng nào
  cũng còn trong lịch sử — không mất tiền, chỉ khác cách gọi tên.
- Khay đếm sau nửa đêm thuộc ngày mới; ngày trước hiện "chưa đếm" cho tới khi đếm bù.
- Nhánh việc khác đang mở (người gác chặn lệnh xem) — chat đối chiếu lúc ghép. Đơn đã đặt giao Ahamove của hộ khác: chưa thử với Ahamove thật.

## Bài học
**KHOÁ (đã làm trong việc này)**
- Phép tính đoán ý từ con số phải có bài giả lập giữ số tiền THẬT trong khay: không mất thì không báo lệch, có mất thì không được khớp — ca M2, M3. Ba vòng ca viết tay đều sót một nhánh.
- Bài giả lập phải đếm số ca KHÁC NHAU, không chỉ số vòng lặp; nhân số lớn trong JS dùng `Math.imul` — ca M0. Đã gây: M2 xanh oan ngay ở vòng sửa 3.
- Ca đếm két phải có tiền chạy GIỮA hai lần đếm, "để lại" khác "đếm được", và kiểm cả lần đếm KẾ TIẾP bằng số tính tay — nhóm ca [K]. Bộ ca đầu chỉ đếm một lần nên xanh trong khi phép tính sai (K3).
- Lệnh ghi dựa trên trạng thái máy chủ tự đổi (hộ đang bán) phải mang theo thứ người dùng đang nhìn (`khay`) — ca K6, đột biến `VS-KET-GHI-KHAY-DANG-BAN`.
- Đổi cách tính cho dữ liệu mới thì khoá số của NGÀY CŨ có nhiều dòng — ca K16.
**NGUYÊN TẮC (đề xuất, `KHUON_LOI.md` ngoài Phạm vi)**
- K4: chuyển một mốc chốt từ "hết ngày" sang "giữa ngày" → rà mọi đường ghi tiền lùi giờ và mọi cách đếm lại / đếm bù. Đã gây: L1, L3, L5.
- K5: luật đoán ý người dùng từ con số phải có ca "gõ nhầm hai lần", "gõ nhầm rồi có tiền vào", kèm ca đối xứng "không che lệch thật" (K8c) và "không giữ lệch oan" (K9d).
- K3: điều kiện loại trừ trong phép kiểm (`không gõ nhầm mới xét tổng`) thường chính là chỗ lỗi nấp → in số ca bị loại mà sai. K4: chữa "nhầm rồi đếm đúng" thì thử luôn "nhầm rồi lệch nhẹ".
- K4: gọn một hàm dùng chung (bỏ tham số) → grep mọi chỗ GỌI truyền tham số đó. Đã gây: `ghi(…, url)` của `DoiSoat.jsx`. Khoá bằng `--day-du` sau MỖI vòng sửa, không để dồn cuối.
**BỎ**
- Phiếu ghi `ban_mau_pos/**` mà người gác đòi đúng tên file: chat ghi đúng tên từ đầu — đã có trong Câu hỏi.
- Người gác chặn `cd …;`, `for`, script nháp nhắc tên file luật: đúng luật sẵn có, làm theo hướng dẫn là qua.

## Kết quả kiểm
- Đột biến: 103 tên, 103 BẮT, 0 sống, 0 hỏng neo, 0 lạc; đối chứng bốn bài xanh (132 · 67 · 64 · 115 đạt).
- 15 bài đỏ trên gốc, xanh trên bản mới: `bang_chung_do.txt`.
- `bash ban_mau_pos/chay_thu.sh`: 460 đạt · 0 hỏng (không giảm phép).
- `npm test -- --day-du`: trên code của `30e124df` — PASS 270 · FAIL 0 · CẢNH BÁO 3 (lần trước ở `52295346`: FAIL 2 — đã sửa, xem Soát lần 3).
- Cổng `node tu_chay/cong.js chay`: chạy ở `6c94e155`, mốc so `4d8c9e7` (main đã ghép vào nhánh; mốc `f1d92b0^` đứng trước lần ghép nên A6 kể cả file của việc khác).
```
✓ CỔNG CHẠY ĐẠT
```
  Phần tĩnh: chỉ còn A19 đòi dòng cuối file này. Cảnh báo A16 ở ba bài: trên gốc bài dừng sớm hoặc thiếu nhóm ca, đúng như `bang_chung_do.txt`.

## Đếm nghiệm thu
| Mục của phiếu | Kết quả | Bằng chứng |
|---|---|---|
| 1. Đỏ trên gốc → xanh; quán MỘT hộ y như trước | ĐẠT | `bang_chung_do.txt`; `thu_DONVI1b` A1–A6, `thu_DONVI1bUI` N1, N6, S9, B4, K8, P15 |
| 2. Chờ giỏ, trần chờ, hai máy, mỗi đơn một `ho_id` | ĐẠT | B1–B12, C6; màn N1b, N3, N4, N7, N8 |
| 3. Két: không đòi đếm khi đổi; "Chờ đếm" có số máy tính; chênh đúng; hai khay cộng lại = cả quán | ĐẠT | C1, C2, C4, C4c, C4d, C10, C14, K1–K16, M0–M4; màn K1–K14 |
| 4. Báo cáo / Lịch sử đơn lọc theo hộ, tab Thuế | KHÔNG LÀM | chủ quán chuyển sang DONVI-1c (Q1) |
| 5. Bill: tắt → y cũ; bật → đúng hộ; bản mẫu không giảm phép | ĐẠT | A5, D1–D6; màn B1–B4; `chay_thu.sh` 460. Bản mẫu CHƯA có dòng hộ — xem Câu hỏi |
| 6. Ảnh 390 + 1024 | ĐẠT | `anh/` (tab Thuế ở 1c) |
| 7. Đơn hộ khác: quyền + PIN, duyệt từ xa, tiền đúng hộ | ĐẠT | nhóm E (E1–E11); màn P1–P16; mỗi đường một đột biến `BV-` |
| 8. Đơn App / sàn, tiền đầu két, dòng hộ đủ, lịch từ chối / đổi ngay cảnh báo | ĐẠT | B9, B9b, B10, C9, C9b, C16, H1–H6b, D2, S1, S3, S5, S7 |

## Báo cáo
```
VIỆC:        DONVI-1b — đổi hộ ở quầy như sang phần mềm khác
ĐÃ SỬA:      xem bảng "Chỗ vá ở đâu" — server/ho/ (doi, nhip, ket, cong, duong, duLieu), server/utils/doiSoat.js, donThu.js, các cửa huỷ / đền / hoàn / gói / việc, routes/hoaDon.js;
             client: DaiHo, hoQuay, DonHoKhac, KetHo, TuyChinhHo, HopHuyDon, tong.css + dựng lại client/dist
BÀI THỬ:     chạy trên bản chưa vá → ĐỎ ở 15 bài (thu_DONVI1b 84 ca, thu_DONVI1bUI 19 ca, 13 bài cũ 1–4 ca); sau khi vá → XANH cả 15. Đột biến 103/103 bị bắt
ĐÃ RÀ K4:    cổng đơn hộ khác: huỷ, xoá, đền, hoàn (gửi + duyệt), hoàn ví, kết thúc gói, xin huỷ — mọi đường gọi một cổng server/ho/cong.js; mọi chỗ gọi `ghi(` của DoiSoat.jsx (4 chỗ).
             KHÔNG đổi: quán một hộ, mọi công thức tiền, /api/kh + hợp đồng, bill khi công tắc tắt, thu bill cũ, ngày cũ thời một khay (xem "Ảnh hưởng")
CHƯA KIỂM:   xem mục "CHƯA KIỂM" — máy in thật, Turso, nhiều máy quầy thật; công thức két sau vòng 4 chưa có người soát độc lập đọc lại
GIT:         xem dòng HEAD ĐÃ KIỂM ở cuối file
BÀI HỌC:     KHOÁ 5 · NGUYÊN TẮC 4 · BỎ 2 — mục "Bài học"
```

Thử tay trên điện thoại: (1) Cài đặt riêng › Hộ kinh doanh: chọn màu cho hộ 2, bấm "Đổi ngay" → màu và dải tên đổi. (2) Để một món trong giỏ lúc tới giờ đổi → quầy chưa đổi; bán xong mới đổi.
(3) Đối soát → nhập số đếm khay "chờ đếm" → hiện khớp hay lệch bao nhiêu.

## Ghi chú phiên
- Hook mở phiên nhắc gọi bộ nhớ; người gác chặn công cụ đó nên không dùng.

## Chat POS bàn 54 soát và ghép main (27.12)
Đọc `server/ho/ket.js` (kể cả vòng sửa 4), `doiSoat.js`, bước 120, xem ảnh các màn: không thấy chỗ làm mất tiền. Phép đoán "sửa số vừa đếm / đếm lần mới" chạy đúng các dãy đã khoá; việc sau (DONVI-1c) thay bằng hai nút cho hết đoán.
Ghép main sau PR #281–#285. Ba chỗ phải xử lý khi ghép:
1. `server/routes/hoaDon.js`: giữ `dongHoBill` của việc này và `docComboDon` của COMBO-1c.
2. Tab Khách (KHACH-TQ-1) còn 12 chỗ màu đỏ viết cứng → theo tông của hộ (`client/src/pages/Khach/khach.css`), ca T6 đỏ trước, đột biến VS-TONG-TAB-KHACH bắt.
3. `cong_cu/thu_DOCBAOCAO3.js` huỷ đơn hộ 1 lúc đang bán hộ 2 → nay cần PIN; sửa bài thử, số tiền không đổi; thêm ca T14 (không gõ PIN → 409) vì cổng A11 đòi bài sửa phải đỏ trên gốc.
Chạy lại trên bản ghép 11676fcc: DONVI1b 132, DONVI1bUI 68, DOCBAOCAO1 101, DOCBAOCAO2 69, DOCBAOCAO3 48, COMBO1a 79, COMBO1b 88, COMBO1c 156, KHACHTQ1 124; 0 hỏng. Bộ kiểm đầy đủ trước khi ghép Chi Mai: 275 đạt, 0 hỏng; bản cuối do cổng GitHub chạy ở PR.
Bản mẫu giao diện chưa có dòng hộ trên bill (công tắc mặc định TẮT): chat bổ sung sau, không chặn gộp.

SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: aa3e4dcc
