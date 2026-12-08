# TRAM-MAC-1 — kế hoạch

## Đã đọc (code thật, main acb30874)
- `tram_in/tram_in.js:62-66` hoiMay dùng `cauHinh.ip[k]`; `:69` inLenh dùng `cauHinh.ip[lenh.may]`; `:90` cauHinh thay trọn mỗi lần `/may/nhan` trả.
- `tram_in/may_in.js:73` `noi(ip, du, soByte, cong)` chờ 4 s; `hoiTrangThai` không ip → `mat_ket_noi`.
- `server/utils/hangDoiIn.js:29` docTram (ip JSON); `:128` tramNhan(may) → cau_hinh { che_do, ip, nhip_giay }; `:37` mayCuaTo: chế độ 2 phiếu pha chế
  → máy `bill` ⇒ trạm in phiếu pha chế bằng `ip.bill` (không dùng `ip.pc`). `:195` luuCauHinh ghi đè ip.
- `server/routes/in.js:60` `/may/nhan` sau `xacThucTram`; `:113` PUT /tram (chiChuQuan, net.isIPv4); `:22` TEP_TRAM + `cai_tram_in.cmd:20` danh sách tệp tải (thu_tram T4 so khớp).
- `server/nang_cap/chay.js` tự tìm bước `NNN_*.js`; thêm cột qua `themCot` (tự sao lưu) — KHÔNG cần sửa chay.js.

## Phần 1 — lưu MAC + lịch sử đổi ở POS
- A: thêm MỘT cột JSON `mac` vào pos_tram_in bằng bước **072** (`{ bill: { mac, doi: { cu, moi, luc }, canh: { mac, ip, luc } } }`). 1 tệp ~12 dòng.
- B: nhét MAC vào cột `ip` có sẵn → `ip` đang gửi thẳng cho trạm và bị PUT /tram ghi đè trọn; phải đổi dạng dữ liệu cũ (rủi ro hỏng trạm đang chạy).
- B': cột `may` có sẵn → bị ghi đè mỗi 5 s bởi tramNhan. Không dùng được.
- **Chọn A** (ít rủi ro nhất, chỉ THÊM, dữ liệu cũ không đổi).

## Phần 2 — POS nhận báo địa chỉ (hangDoiIn.js `hocDiaChi`, gọi từ tramNhan)
Trạm gửi kèm `/may/nhan`: `dia_chi: { bill: { ip, mac, tu } }` — `tu` = IP POS đang lưu mà trạm dựa vào (so-rồi-ghi: chủ quán vừa sửa tay thì `tu` lệch → bỏ).
Luật, từng máy k (chỉ bill / tem / pc):
1. `ip` không phải IPv4 NỘI BỘ (10/8, 172.16/12, 192.168/16) hoặc `mac` sai mẫu `AA:BB:CC:DD:EE:FF` hoặc `tu !== ip[k]` đang lưu → bỏ qua.
2. `ip === ip[k]`: chưa có MAC → **học**; MAC khác MAC đã lưu → **cảnh báo** `canh` (KHÔNG đè); MAC trùng mà còn `canh` → xoá `canh`.
3. `ip !== ip[k]` và MAC trùng MAC đã lưu → **đổi IP**: mọi máy khác đang cùng IP cũ (cùng một máy thật — vd 3 máy mà pc = bill) đổi theo; ghi `doi`.
4. Ghi MỘT câu `UPDATE … SET ip, mac WHERE id = 1 AND ip = <ip đọc lúc đầu>` (đua với PUT /tram → sửa tay thắng).
- cau_hinh gửi trạm thêm `mac: { k: 'AA:…' }` (chỉ chuỗi MAC).
- Chế độ 2: phiếu pha chế đi máy `bill` (mayCuaTo) → IP bill đổi là phiếu pha chế theo; ip.pc cùng IP cũ cũng đổi theo (luật 3).
- PUT /tram (luuCauHinh): IP sửa tay ghi như cũ, MAC GIỮ; ô IP để TRỐNG → quên MAC máy đó (đường duy nhất để học lại khi thay máy in — không thêm nút).
- GET /tram trả thêm `mac` (chủ quán xem).
- Phương án B: route tự kiểm rồi gọi hàm ghi → quy tắc tách hai nơi (trái LUAT §3). Chọn A (một hàm trong hangDoiIn.js, ~35 dòng).

## Phần 3 — trạm (tram_in/)
- Tệp mới `tram_in/tim_may.js` (~75 dòng, chỉ `net`, `os`, `child_process`, `fs` có sẵn): `chuanMac`, `phanTichArp` (dạng `6c-c1-…` Windows và
  `6c:c1:…`, dòng rác bỏ, bỏ FF:FF… / 00:00…), `mangNoiBo(os.networkInterfaces())` (IPv4 không loopback, NỘI BỘ), `daiDo(cidrs)` (mặt nạ thật, cửa sổ ≤
  `TRAN_DIA_CHI` 1.024 quanh IP của máy, bỏ địa chỉ mạng / quảng bá / chính nó), `goNhieu` (thử nối cổng máy in, trần `DO_SONG_SONG` 64, chờ `CHO_DO_MS`),
  `docArp` (`arp -a` hoặc tệp khi thử), `timTheoMac`, `nenDo` (luật dò: có MAC · mất ≥ `MAT_LIEN_TIEP` 2 lần hoặc vòng đầu sau khởi động / đổi mạng ·
  cách lần dò trước ≥ `DO_LAI_MS` 60 s).
- Phương án B: gộp vào may_in.js (khỏi sửa danh sách tải) → tệp nói chuyện máy in lẫn việc dò mạng. Chọn A (mỗi tệp một việc); thêm `tim_may.js` vào
  TEP_TRAM (`server/routes/in.js`) + `cai_tram_in.cmd` (thu_tram T4 canh hai danh sách khớp).
- `tram_in.js` (~35 dòng thêm): `ipCua(k)` (IP vừa tìm được dùng NGAY khi POS chưa nhận, bỏ khi IP POS đổi — sửa tay thắng), hoiMay ghi IP đã hỏi,
  `docDiaChi` (đọc ARP khi máy đang trả lời — vòng có máy chưa học MAC hoặc ≥ 60 s một lần — báo `{ ip, mac, tu }`), `timLai` (đếm mất liên tiếp
  CHỈ khi đã hỏi đúng IP hiện tại, dò theo nenDo). Cờ thử `--arp=<tệp>` `--mang=<cidr>` (như `--cong-may`).
- Không mở cổng nghe (thu_tram T1 canh), không tự in lại, không gửi danh sách thiết bị (chỉ cặp IP + MAC của máy in của trạm).

## Phần 4 — màn Trạm in
- Dưới mỗi ô IP: chữ nhỏ `MAC … · tự đổi cu → moi lúc hh:mm dd/mm`; cảnh báo đỏ nếu `canh`. Không thêm nút. ~6 dòng. Build dist.

## Ca thử ↔ nghiệm thu (`cong_cu/thu_TRAMMAC1.js`, mới)
| Nghiệm thu | Ca |
|---|---|
| A1 phân tích ARP | U1 dạng Windows `6c-c1-…` + dạng `6C:C1:…`/Linux `(ip) at mac` → cùng một dạng; U2 dòng rác / Interface / FF:FF / thiếu byte bị bỏ |
| A1 học MAC (POS) | S1 báo cặp ở IP đang lưu → mac học; S2 lần sau MAC khác ở cùng IP → `canh`, MAC giữ; S2b MAC cũ trả lời lại → hết `canh` |
| A1 trạm báo MAC | E1 trạm thật + máy in giả + ARP tệp dạng gạch → POS giả nhận `dia_chi.bill = { ip, mac AA:…, tu }` |
| A2 dải từ giao diện | U3 /24 → 253 địa chỉ (bỏ mạng, quảng bá, chính nó); /23 → 509; /16 → khối 1.024 (trần) căn theo bội 1.024, chứa IP máy; /22 → 1.021; loopback / ngoài nội bộ bị bỏ ở mangNoiBo |
| A2 luật dò | U4 nenDo: mất 1 lần → không (không vòng đầu), 2 → có; cách 59.999 s → không, 60 s → có; chưa MAC → không |
| A2 trọn vòng | E2 máy giả dời 127.0.0.4 → 127.0.0.11 giữa chừng → trạm tìm lại, báo POS IP mới, lệnh kế in ra ở máy mới |
| A2 MAC khác → không đổi | U5 timTheoMac ARP chỉ có MAC khác → null; S3 POS: MAC khác ở IP mới → không đổi |
| A2 trần dò | U6 goNhieu: đồng thời tối đa = 64 với 200 địa chỉ (không 65); E4 máy chứng nghe trong dải: 8 lượt mất liên tục chỉ bị dò 1 lần; E4b các lượt cách nhau ≥ nhịp |
| A3 bật lên là chạy | E3 trạm khởi động khi máy in đã ở IP mới → dò ngay vòng đầu có cấu hình (≤ 2 lượt báo mất, không đợi 3) |
| A4 IP nội bộ | S4 172.15.255.254 / 172.32.0.1 / 8.8.8.8 / 127.0.0.1 / 192.169.0.1 → không đổi; 172.16.0.1 / 172.31.255.254 / 10.0.0.9 → đổi (ca ngay trên / dưới) |
| A4 khoá trạm | S5 không khoá / khoá sai → 401, không đổi gì |
| A4 chế độ 2 | S6 2 máy: bill đổi → cau_hinh.ip.bill mới, lệnh phiếu pha chế mang may = bill; ip.pc cùng IP cũ đổi theo (3 máy pc = bill) |
| A4 sửa tay thắng | S7 PUT /tram đổi tay → ip mới, MAC giữ; S7b báo cũ `tu` = IP trước → bỏ; S7c ô trống → quên MAC |
| A4 lịch sử đổi | S2c GET /tram trả `doi { cu, moi, luc }` |
| A4 bước 072 | D1 cột `mac` có sau khởi động; dữ liệu cũ đọc được (mac '{}') |
| A5 màn | C1–C3, C6 dựng MayInMac.jsx thật (esbuild + React) rồi vẽ: MAC chữ nhỏ, dòng tự đổi, cảnh báo đỏ, gộp IP khi Lưu; C4 không thêm nút; C7 gắn vào màn |
| A6 | đột biến VS + BV mỗi chỗ chặn (viec/TRAM-MAC-1/dot_bien.py) |
| A7 | hướng dẫn ở cuối trang_thai.md |

## Luồng hợp lệ phải KHÔNG bị chặn (K5)
- Trạm cũ (chưa cài lại) gọi `/may/nhan` không có `dia_chi` → chạy như cũ (S0).
- PUT /tram như cũ (S7). Máy chưa học MAC → không dò (U4 chưa MAC). In bình thường ở IP đúng (thu_tram E2–E13 giữ xanh).

## Đường song song cần canh (K4)
- Mọi chỗ trạm dùng IP: hoiMay, inLenh (gui + hoiTrangThai sau in) → cùng `ipCua`.
- Mọi chỗ ghi `ip`: luuCauHinh (PUT) + hocDiaChi → cả hai đụng `mac` đúng luật.
- Danh sách tệp tải: TEP_TRAM + cai_tram_in.cmd.

## Ngân sách
Code ~190 dòng (tim_may.js 75, tram_in.js 35, hangDoiIn.js 40, in.js 3, 072 12, màn 8, cmd 1); thử ~350.

## Sau soát kế hoạch (agent phụ chỉ đọc, 07.12)
- Bỏ "IP tạm" `ipCua` ở trạm: dò NGAY trong hoiMay (trước `/may/nhan`), hỏi lại trạng thái ở IP mới, báo `dia_chi` cùng lượt → POS trả cau_hinh.ip mới
  + lệnh trong CÙNG lượt → inLenh dùng IP mới. Ít code, không đua.
  (Vòng sửa 2 — SAI khi POS từ chối IP mới: POS vẫn giao lệnh và trạm gửi vào IP cũ. Nay: lượt báo đổi máy đó vẫn báo MẤT, POS nhận → trạm hỏi lại NGAY.)
- A3 gộp vào A2: bộ đếm mất của mỗi máy bắt đầu ở MAT_LIEN_TIEP − 1 khi trạm bật và khi dải mạng của chính máy đổi → lượt mất đầu tiên dò luôn;
  `nenDo` chỉ còn { coMac, mat, doLuc, bayGio }. Thử đổi mạng: cờ `--mang=<tệp>` (đọc mỗi lượt) — ca E5; E3 khởi động: 1 lượt mất (không 2).
- `hocDiaChi` ghi `WHERE ip = <cũ> AND mac = <cũ>` (đua với PUT xoá MAC). MAC 00…, quảng bá, multicast bị từ chối ở POS (S4d) và ở trạm (U1/U2).
- Màn: bấm Lưu → đọc lại /tram, ô IP chủ quán KHÔNG sửa lấy IP mới nhất (trạm vừa tự đổi không bị ghi ngược) — ca C6.
- thu_tram.js: T1 thêm tim_may.js; T4 danh sách tải 5 tệp (bài cũ sửa — đỏ trên gốc vì gốc 4 tệp).
- Luật THÊM ngoài phiếu (ghi rõ để chat soát duyệt): ô IP để trống + Lưu → quên MAC máy đó (đường học lại khi THAY máy in, không thêm nút).
- Rủi ro chấp nhận (ghi Phát hiện): ai có khoá trạm đọc được MAC đã lưu (cau_hinh) và báo MAC đó ở IP nội bộ khác → POS đổi IP. Khoá trạm vốn đã đọc
  được dữ liệu đơn; muốn chặn thêm phải giới hạn tần suất đổi — chưa làm. Học MAC lần đầu là tin ngay (trust-on-first-use).
- Chưa thử: vừa màn 390 px (chỉ thêm hai dòng chữ nhỏ trong nhãn có sẵn) — thử tay; A7 hướng dẫn — chat đọc.
