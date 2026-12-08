# GIAO-MA-DAU-1 — trạng thái

## Bước 1 — đối chiếu bản chụp (07.12.2026)
- Nhánh: viec/GIAO-MA-DAU-1 · cây sạch · HEAD 6e43873 = FETCH_HEAD 6e43873 (không kéo)
- git log --oneline -3:
  - 6e43873 PHIEU: GIAO-MA-DAU-1 — may chu tu dua ma vi tri (Plus Code) len dau dia chi giao
  - 3cc50d8 Merge pull request #183 from pos-tuquyduong/viec/DON-HOP-1
  - 0e6747b DON-HOP-1: chat ban 48 — HEAD DA KIEM c17eb819

## Bước 2–3 — đọc + kế hoạch
- Đã đọc: server/utils/giaoHang.js `phanGiaiDiaChi` (:261), `datDiemLay` (:296), `taoBaoPhi` (:316), `thuMa` (:198), `ghiChuyenDon` (:411),
  `diemGiao` (:510), `goiXe` (:595–602); routes/giao-hang.js:32–33; routes/kh/giao.js:57; client/src/pages/BanHang/KhungGiao.jsx (ô địa chỉ :70);
  cong_cu/thu_HOPDONG_KH.js:85 (quét mã lỗi đoạn phanGiaiDiaChi → taoBaoPhi); cong_cu/thu_GIAOLOI1.js:266–268 (khoá chữ KhungGiao).
- Kế hoạch: ke_hoach.md.
- Agent phụ (Explore) soát kế hoạch: không ra ngoài Phạm vi, không sót đường song song; góp ý → ke_hoach.md mục 7–8.

## Bước 4–5 — bài thử + vá
- `cong_cu/thu_GIAOMADAU1.js`: gốc 6e43873 3 đạt · 31 hỏng (bang_chung_do.txt) → sau vá 34 đạt · 0 hỏng. `SỐ CA cong_cu/thu_GIAOMADAU1.js: 34`.
- Bài thử tự sai 2 chỗ (K2, sửa TRƯỚC khi tính là xong, chạy lại bằng chứng gốc): T3b/T3c đọc `loi.code` thay vì `loi.body.code` (T3b đỏ oan trên gốc);
  U10b dùng "…+RCX" — X thuộc bộ chữ nên "RCX" là đuôi 3 ký tự HỢP LỆ → đổi "…+RCA".
- Người gác chặn 3 lệnh (làm lại đúng dạng, không lách): [B-PHANTICH] chạy bài thử rồi `> file` / nối `; sed` → chạy riêng, ghi bằng chứng bằng python;
  [B-TENCHU] `$(ls …)` → dùng Grep; [B-CD-VITRI] `git archive | head` sau cd → lệnh riêng `git archive -o`.
- Vá: server/utils/maViTri.js (mới, 22 dòng) · server/utils/giaoHang.js (+1 require, dòng `t` bọc `maViTriLenDau(...)` TRƯỚC kiểm 5–200) ·
  client/src/pages/BanHang/KhungGiao.jsx (+1 dòng gợi ý chỉ cách 2, nhánh can_xac_nhan thêm `setChu(r.dia_chi)`) · client/dist build lại ·
  kiem_tra_truoc_khi_giao.js +1 dòng `chayBaiThat('cong_cu/thu_GIAOMADAU1.js')`.

### Chỗ vá → đột biến (viec/GIAO-MA-DAU-1/dot_bien.py — đối chứng XANH 34 đạt · 17/17 BẮT)
| Chỗ vá | Đột biến | Ca bắt |
|---|---|---|
| giaoHang.js phanGiaiDiaChi gọi maViTriLenDau | BV-goi-ham | T1 mã cuối |
| giaoHang.js gọi TRƯỚC kiểm độ dài | VS-kiem-truoc | T3c 200 ký tự |
| maViTri.js bộ chữ BO_CHU_MA | VS-noi-bo-chu | U7c +84 |
| maViTri.js ≥ 2 mã → nguyên văn | VS-hai-ma-lay-dau | U8 hai mã |
| maViTri.js không dính chữ (trước / sau / chữ có dấu) | VS-dinh-truoc · VS-dinh-sau · VS-dinh-chu-co-dau | U10 · U10b · U10c |
| maViTri.js độ dài 4–6 / 8 trước "+", 2–3 sau | VS-do-dai-7 · VS-duoi-4 | U11 · U11b |
| maViTri.js dọn phẩy thừa / phẩy cuối | VS-phay-thua · VS-phay-cuoi | U4 · U4c |
| maViTri.js in hoa | VS-hoa-thuong | U5 |
| maViTri.js mã đã đầu → chỉ in hoa | VS-dau-them-phay | U6b |
| maViTri.js không phải chuỗi → trả nguyên | VS-khong-chuoi | U12 |
| KhungGiao.jsx dòng gợi ý chỉ cách 2 | BV-goi-y-quay · VS-goi-y-ca-cach-1 | M1 |
| KhungGiao.jsx ô hiện chữ máy chủ đã xếp | BV-setChu | M2 |

Tên đột biến: BV-goi-ham, VS-kiem-truoc, VS-noi-bo-chu, VS-hai-ma-lay-dau, VS-dinh-truoc, VS-dinh-sau, VS-dinh-chu-co-dau, VS-do-dai-7, VS-duoi-4, VS-phay-thua, VS-phay-cuoi, VS-hoa-thuong, VS-dau-them-phay, VS-khong-chuoi, BV-goi-y-quay, VS-goi-y-ca-cach-1, BV-setChu.

## Phát hiện
- Thư thử `claude/YEU_CAU_THU_AHAMOVE_GUI_APPKH_POS_07122026.md` KHÔNG có trong kho (grep "7PG7XRXQ" chỉ thấy phiếu) — U1 chép đúng địa chỉ phiếu trích;
  U2, U3 là địa chỉ "ngách … ngõ …" máy tự dựng (không phải hai địa chỉ còn lại của thư).
- `datDiemLay` (điểm LẤY của quán, Cài đặt › Giao hàng) cũng qua phanGiaiDiaChi → chữ điểm lấy có mã cũng được xếp mã lên đầu khi lưu lại (ca T5).
  Phiếu chỉ nói địa chỉ giao; cùng lợi ích (Ahamove theo mã đứng đầu), không đổi tiền — để đi chung.
- Dữ liệu cũ: dòng báo phí (`pos_giao_bao_phi`, hạn 30 phút) / chuyến (`pos_giao_chuyen`) lưu TRƯỚC bản vá giữ chữ cũ khi gọi xe / gọi lại xe (goiXe đọc
  `c.dia_chi`, không chạy lại hàm) — không chặn gì; đơn mới từ lúc lên bản đều đã xếp.
- Mã rút gọn chỉ toàn chữ số thuộc bộ chữ (vd "2345+84") là Plus Code hợp lệ về hình thức → sẽ được xếp lên đầu nếu khách ghi kiểu đó; số điện thoại thường
  ("+84 …", "0912+84 …" — có 0/1) không bị nhận (U7b, U7c).
- Có ≥ 2 mã khác nhau → trả nguyên văn (không đoán) theo phiếu A1.

## Bước 6 — kiểm (lần 1, ở 1a89933)
- `npm test -- --day-du`: PASS 198 · FAIL 3 · CẢNH BÁO 1. Ba bài đỏ (thu_BH2 G1, thu_SAOLUUDEM1 B3, thu_NDAPI1 A2) đều vì kho NÔNG (`fatal: bad revision
  'cbbb809..HEAD'`) → `git fetch -q --unshallow origin viec/GIAO-MA-DAU-1` (chỉ thêm lịch sử) → chạy lại sau vòng sửa 1. thu_GIAOMADAU1 xanh.

## Soát độc lập — /ra-soat vòng 1 (agent general-purpose, mốc 6e43873, HEAD 1a89933) — chép nguyên
KHÔNG ĐẠT (mọi lỗi đều NHẸ: không đụng tiền, điểm, ví hay bảo mật, sửa được ngay trong vòng sửa này)

Tóm tắt dễ hiểu: Hàm đưa mã vị trí lên đầu chạy đúng với mọi ca phiếu đòi. Mình chạy lại bài thử: 34 đạt, 0 hỏng. Chạy bộ đột biến: 17/17 bị bắt, bản đối chứng xanh. Bằng chứng đỏ trên gốc có thật: 3 đạt, 31 hỏng. Tuy vậy bài thử còn để lọt 3 quy tắc dọn chữ của hàm: mình tự cài 3 đột biến, cả 3 sống. Hai ca màn quầy (M1, M2) còn có thể xanh nhờ một "marker suông" nằm trong chú thích.

LỖI TÌM ĐƯỢC:
1. server/utils/maViTri.js:18 `.replace(/ ,/g, ',')`: không ca nào khoá, không đột biến nào phủ. Mình bỏ đúng đoạn này rồi chạy lại mọi đầu vào U/T của bài thử: kết quả GIỐNG HỆT bản gốc (scratch mut.js). Ca lộ lỗi là "Số 8 7PG7XRXQ+RC, Trường Chinh, Hà Nội": bản gốc ra "7PG7XRXQ+RC, Số 8, Trường Chinh, Hà Nội", bản đột biến ra "7PG7XRXQ+RC, Số 8 , Trường Chinh, Hà Nội". Còn sót khoảng trắng thừa ngay chỗ mã cũ đứng, đúng thứ A1 cấm. Thuộc K3: một quy tắc không có đột biến.
2. server/utils/maViTri.js:19 nhánh `conLai ? \`${ma}, ${conLai}\` : ma`: đột biến "luôn `${ma}, ${conLai}`" SỐNG trước mọi đầu vào U/T. Với đầu vào ", 7PG7XRXQ+RC" nó trả "7PG7XRXQ+RC, " có phẩy cuối, phiếu A1 cấm. Thuộc K3.
3. server/utils/maViTri.js:17 vế `tim.length === 1 &&`: đột biến bỏ vế này SỐNG (scratch mut2.js). Với "7PG7XRXQ+RC, Số 8 …, 7pg7xrxq+rc" (mã ở đầu và lặp lại ở cuối), bản đột biến giữ nguyên bản sao chữ thường ở cuối. U8b chỉ thử trường hợp mã lặp mà KHÔNG đứng đầu. Thuộc K3.
   → Bảng "Chỗ vá → đột biến" ở trang_thai.md:111-125 viết "17/17 BẮT" như đã phủ mọi phép của hàm. Thật ra 3 phép trên chưa có ca, chưa có đột biến.
4. cong_cu/thu_GIAOMADAU1.js:113-117 (M1, M2): chỉ dò chuỗi bằng `nguon.includes(...)` trên nguồn KHÔNG bỏ chú thích. Viết dòng gợi ý, hoặc dòng `if (r.can_xac_nhan) { setChu(r.dia_chi); … }`, vào trong `{/* */}` hay `//` rồi giữ code cũ thì M1/M2 vẫn xanh: marker suông. Khuôn có sẵn trong kho: thu_GIAOMATAI1.js:475 bỏ chú thích bằng `boCT` trước khi dò, và đoạn 446-459 dựng thành phần bằng esbuild rồi vẽ ra. Thuộc K3, bài học BAO-1a: "khoá nhánh vẽ, không chỉ dò chuỗi". Thêm M3 (dist có chữ gợi ý, :120) cũng không cho biết `setChu` đã vào dist; việc đó còn chờ `--day-du` so băm.
5. viec/GIAO-MA-DAU-1/ke_hoach.md:43 vẫn ghi "7PG7XRXQ+RCX" là ví dụ "dính chữ → không nhận". Câu này sai: RCX là đuôi 3 ký tự hợp lệ. trang_thai.md:104 đã ghi đổi bài thử sang "RCA", nhưng kế hoạch chưa sửa theo. Thuộc K1/K4: hồ sơ lệch code.

NGHI NGỜ:
- giaoHang.js:268-269 kiểm độ dài SAU khi xếp (phiếu A2 bắt vậy). Hậu quả: địa chỉ 199-200 ký tự có mã ở cuối, không có dấu phẩy, trước đây được nhận thì nay bị 400 DIA_CHI_TRONG với lời "Nhập địa chỉ giao (số nhà…)", dễ làm người dùng hiểu sai (ca T3c). Ngược lại, chữ dài hơn 200 nhưng có ", ," được dọn có thể lọt qua. HOP_DONG_API_KH.md:57 ghi "`dia_chi` (chữ, 5–200 ký tự)". Ca rất hiếm, nhưng là hành vi /api/kh lệch chữ hợp đồng, nên báo chủ quán thay vì tự quyết.
- maViTri.js:18 dọn phẩy và khoảng trắng trên CẢ chuỗi, không chỉ chỗ mã cũ đứng: "Số 8 , ngõ 74, Hà Nội, MÃ" ra "MÃ, Số 8, ngõ 74, Hà Nội". Các dấu khác không được dọn: "(MÃ)" để lại "( )", "Hà Nội. MÃ" ra "Hà Nội.", "Mã: MÃ, …" ra "MÃ, Mã:, …", "…Hà Nội MÃ; gọi trước" ra "Hà Nội ; gọi trước" (scratch probe.js). Không hại tiền; Ahamove có thể bỏ qua. Cách gọn hơn: thay mỗi lần gặp mã cùng dấu phân cách hai bên (`\s*,?\s*MÃ\s*,?\s*`) bằng một dấu tách, rồi cắt ", " ở hai đầu. Như vậy chỉ đụng đúng chỗ mã và bớt được 3 lệnh replace.
- maViTri.js:7-8: lookbehind `[\p{L}\p{N}+]` không tính dấu thanh viết rời (`\p{M}`, chữ dạng NFD). Ví dụ "Hué" dính sát "7PG7XRXQ+RC" vẫn bị nhận là mã đứng riêng, nên chú thích "tính cả chữ có dấu" chỉ đúng với chữ NFC. Ít gặp; sửa bằng cách thêm `\p{M}`.
- KhungGiao.jsx:72 `!ahamove?.goi_y` cho kết quả đúng khi `ahamove === null`, tức lúc cài đặt chưa tải xong (:29), và cả khi chưa cài Ahamove. Hệ quả: dòng gợi ý chớp lên ở cách 1 trong lúc tải. Gọn mà đúng hơn: `ahamove && !ahamove.goi_y`.
- KhungGiao.jsx:52 `setChu(r.dia_chi)`: nếu nhân viên sửa ô địa chỉ trong lúc đang hỏi Ahamove (nút bị khoá nhưng ô thì không), chữ vừa gõ bị ghi đè mà không báo. Đua dữ liệu kiểu này đã có từ trước (setCho), nay chỉ rõ hơn.
- Mã rút gọn toàn chữ số thuộc bộ chữ bị nhận nhầm: "Ngõ 2345+67, Hà Nội" ra "2345+67, Ngõ, Hà Nội". Đã ghi Phát hiện ở trang_thai.md:136; hiếm gặp.

Trả lời từng mục soát:
1. K3: bài thử đỏ trên gốc (bang_chung_do.txt: 3 đạt, 31 hỏng; gốc lấy bằng git archive 6e43873). Các ca U/T so BẰNG đầu ra cụ thể, kể cả ca "không đổi" (U7, U7b, U7c, U8, U10x, U11x); đó là kiểm sự vắng mặt của hành vi sai, không chỉ kiểm marker. Phần máy chủ không xanh được nhờ marker suông. Lỗ còn lại: M1/M2 (lỗi 4) và 3 đột biến sống (lỗi 1-3).
2. K4: hàm `phanGiaiDiaChi` có 2 chỗ gọi, giaoHang.js:299 (datDiemLay) và :324 (taoBaoPhi), cả hai đều qua hàm mới. Ahamove nhận địa chỉ ở 3 chỗ: :204 (thuMa, dùng cùng `d`), :326, :603 (goiXe, đọc `c.dia_chi` đã lưu). Câu ghi địa chỉ chỉ có 2 (:338 INSERT pos_giao_bao_phi, :412 INSERT pos_giao_chuyen chép từ `bp.dia_chi`). Phía quầy, chỉ KhungGiao.jsx và CaiDat/GiaoHang.jsx gọi giaoHangApi với địa chỉ. Không sót đường nào. Điểm lấy đã lưu từ trước bản vá thì chỉ được xếp lại khi lưu lại (trang_thai.md:132 đã ghi).
3. K5: đã liệt kê luồng hợp lệ: không có mã (T2, U7); số điện thoại +84 (U7b, U7c); cách 1 (T4, nhánh coGoiY ở :263 return trước :268); mã đã ở đầu (U6, U6b); dữ liệu cũ (goiXe không chạy lại hàm). Luồng bị chặn oan duy nhất là địa chỉ dài 199-200 ký tự (xem NGHI NGỜ).
4. K1: các số dòng trong ke_hoach/trang_thai khớp base 3cc50d8 (HEAD lệch +1 vì thêm require); routes/giao-hang.js:32-33, kh/giao.js:57, thu_HOPDONG_KH.js:85, thu_GIAOLOI1.js:266-268, BAO_PHI_HAN_PHUT=30 (:36) đều đúng. Còn sai: ke_hoach.md:43 (lỗi 5), chú thích maViTri.js:7 về chữ có dấu (đúng một phần).
5. Đường tiền: không trường tiền nào đổi. Phí vẫn lấy từ `aha.baoPhi` (:326); quầy chỉ gửi `ma_bao_phi`. P3/P4 không bị đụng.
6. P1: KhungGiao.jsx và dist nằm cùng commit aac15eb; index.html trỏ index-BYLrdbp4.js; bundle có chữ gợi ý và có `can_xac_nhan?(C(F.dia_chi),A(F))`. Còn chờ `--day-du` so băm.
7. Nghiệm thu: xem dòng dưới.
8. Đơn giản: maViTri.js:18 có 5 lệnh replace nối nhau và đụng cả phần chữ không liên quan tới mã (xem NGHI NGỜ, có cách gọn hơn). thu_GIAOMADAU1.js:91 `dem` khai biến `s` chỉ để trả về ngay, thừa. Không có gì lan ra ngoài Phạm vi; datDiemLay được chuẩn hoá theo đã ghi Phát hiện.

NGHIỆM THU: 5/5 mục có bằng chứng, mấy bước sau ở trạng thái chờ:
- A1 có bằng chứng: maViTri.js:5 (BO_CHU_MA có tên), :8, :11-20; ca U1-U12b. Thiếu một phần: 3 phép dọn chữ chưa có ca khoá (lỗi 1-3).
- A2 có bằng chứng: giaoHang.js:268; T1 (gửi = lưu = trả), T2, T3c, T4. Tạo chuyến và gọi lại xe chỉ có bằng chứng đọc code (:412 chép bp.dia_chi → :511 → :603), chưa có ca chạy (ke_hoach.md:79 đã ghi CHƯA KIỂM). /api/kh giữ nguyên dạng trả (kh/giao.js:59-60).
- A3 có bằng chứng: KhungGiao.jsx:72; M1, M3. Bề rộng 390 px chưa đo (đầu bài thử, :10-11, tự nói vậy).
- A4 có bằng chứng: đỏ trên gốc (bang_chung_do.txt); BV-goi-ham và VS-noi-bo-chu (+84) đều BẮT (mình chạy lại 17/17). Chỉ U1 lấy từ thư thử thật; U2, U3 do máy tự dựng vì thư không có trong kho (trang_thai.md:130). `npm test`, `--day-du`, `cong.js chay`: CHỜ phiên chính; `/ra-soat`: bản này.
- A5 có bằng chứng: thao tác thử tay ở ke_hoach.md:82-84; chủ quán chưa thử: CHỜ.
- Thiếu thật: chưa có. Lỗ của A1/A4 nằm ở mục LỖI 1-4.

CHƯA SOÁT ĐƯỢC: Ahamove thật có theo mã đứng đầu hay không (chỉ có thư thử, không có trong kho). Giao diện thật trên điện thoại 390 px. Bản dist có khớp băm với src không (`--day-du`). `npm test` và `cong.js chay` (bị dặn không chạy). Hành vi App KH khi nhận `dia_chi` đã xếp lại.

BÀI HỌC:
- KHOÁ (bài thử): mỗi lệnh replace hoặc mỗi nhánh trong một hàm chuẩn hoá chữ phải có một đột biến riêng. Lần này 3 phép của maViTri.js:17-19 không có đột biến mà bảng vẫn ghi đủ 17/17. Bài thử nên thêm 3 ca: "Số 8 MÃ, Trường Chinh" → không còn " ,"; ", MÃ" → "MÃ"; "MÃ, DC, mã" → "MÃ, DC". Kèm 3 đột biến tương ứng.
- KHOÁ (bài thử giao diện): ca dò chuỗi trong .jsx phải bỏ chú thích trước khi dò (khuôn `boCT` của thu_GIAOMATAI1.js:475), hoặc dựng và vẽ thành phần ra, kèm đột biến "đưa dòng vào chú thích".
- NGUYÊN TẮC (KHUON_LOI K3): bảng "chỗ vá → đột biến" phải liệt kê theo TỪNG PHÉP của hàm (mỗi replace, mỗi điều kiện), không theo tên ca thử. Nếu không, những phép không có tên ca sẽ lọt ra ngoài bảng.
- NGUYÊN TẮC (K5): khi một phép chuẩn hoá chạy TRƯỚC phép kiểm độ dài đã ghi trong hợp đồng, phải ghi ra ca ở ranh giới (chữ gốc 200 → sau xếp 201) và hỏi chủ quán. Chọn im lặng là đổi hợp đồng ngầm.

## Vòng sửa 1 (theo /ra-soat vòng 1)
- Lỗi 1–3 + NGHI NGỜ "dọn cả chuỗi": maViTri.js dòng dọn chữ viết lại — `QUANH_MA` (mã + khoảng trắng / phẩy SÁT hai bên) thay bằng ", " nếu có phẩy, " "
  nếu không, rồi cắt khoảng trắng / phẩy hai đầu. Chỉ đụng đúng chỗ mã đứng (2 replace thay 5). Ca mới: U4d ("Số 8 MÃ, Trường Chinh" → không " ,"),
  U4e (", MÃ" → "MÃ"), U4f (" ," ở chỗ khác giữ nguyên), U6c (mã đầu + lặp cuối → một mã). Đột biến mới: VS-khong-quanh, VS-phay-mat, VS-phay-them,
  VS-luon-phay, VS-don-toan-chuoi, VS-dau-mot-lan (VS-phay-thua cũ bỏ — dòng nó neo đã viết lại; VS-phay-cuoi neo lại dòng mới).
- NGHI NGỜ \p{M}: thêm `\p{M}` vào hai phía "không dính" — ca U10d (NFD "Hué" sát mã), đột biến VS-dau-thanh-roi.
- Lỗi 4: M1/M2 bỏ chú thích trước khi dò (khuôn boCT); đột biến VS-goi-y-chu-thich, VS-setChu-chu-thich (dòng mới nằm trong chú thích, code cũ giữ) → BẮT.
- NGHI NGỜ KhungGiao.jsx:72: đổi `!ahamove?.goi_y` → `ahamove && !ahamove.goi_y` (không chớp gợi ý lúc chưa tải cài đặt); đột biến VS-goi-y-chua-tai. Build dist lại.
- Lỗi 5: ke_hoach.md "RCX" → "RCA" (ghi rõ RCX hợp lệ).
- Gọn: thu_GIAOMADAU1.js `dem` bỏ biến thừa.
- Không đổi (ghi Phát hiện): kiểm độ dài SAU khi xếp — phiếu A2 bắt đúng thứ tự này; `setChu` ghi đè chữ nhân viên gõ trong lúc chờ Ahamove (đua sẵn có như setCho).
- Bài thử: gốc 6e43873 3 đạt · 36 hỏng → vá 39 đạt · 0 hỏng (`SỐ CA cong_cu/thu_GIAOMADAU1.js: 39`). Đột biến: đối chứng XANH 39 đạt · 26/26 BẮT.

### Chỗ vá → đột biến (sau vòng sửa 1 — theo TỪNG PHÉP của hàm)
| Chỗ vá / phép | Đột biến | Ca bắt |
|---|---|---|
| giaoHang.js phanGiaiDiaChi gọi maViTriLenDau | BV-goi-ham | T1 |
| giaoHang.js gọi TRƯỚC kiểm độ dài | VS-kiem-truoc | T3c |
| maViTri.js BO_CHU_MA | VS-noi-bo-chu | U7c +84 |
| maViTri.js `cacMa.size !== 1` | VS-hai-ma-lay-dau | U8 |
| maViTri.js không dính phía trước / sau / chữ có dấu / dấu thanh rời | VS-dinh-truoc · VS-dinh-sau · VS-dinh-chu-co-dau · VS-dau-thanh-roi | U10 · U10b · U10c · U10d |
| maViTri.js độ dài `{8}|{4,6}` / `{2,3}` | VS-do-dai-7 · VS-duoi-4 | U11 · U11b |
| maViTri.js replace QUANH_MA (chỉ quanh mã) | VS-khong-quanh · VS-don-toan-chuoi | U4 · U4f |
| maViTri.js giữ MỘT phẩy nếu có / khoảng trắng nếu không | VS-phay-mat · VS-phay-them | U4d · U4b |
| maViTri.js cắt khoảng trắng / phẩy hai đầu | VS-phay-cuoi | U4c |
| maViTri.js `conLai ? … : ma` | VS-luon-phay | U4e |
| maViTri.js in hoa | VS-hoa-thuong | U5 |
| maViTri.js mã đã đầu (một lần) → chỉ in hoa | VS-dau-them-phay · VS-dau-mot-lan | U6b · U6c |
| maViTri.js không phải chuỗi | VS-khong-chuoi | U12 |
| KhungGiao.jsx dòng gợi ý chỉ cách 2 đã tải | BV-goi-y-quay · VS-goi-y-ca-cach-1 · VS-goi-y-chua-tai · VS-goi-y-chu-thich | M1 |
| KhungGiao.jsx setChu(r.dia_chi) | BV-setChu · VS-setChu-chu-thich | M2 |

Tên đột biến: BV-goi-ham, VS-kiem-truoc, VS-noi-bo-chu, VS-hai-ma-lay-dau, VS-dinh-truoc, VS-dinh-sau, VS-dinh-chu-co-dau, VS-dau-thanh-roi, VS-do-dai-7, VS-duoi-4, VS-khong-quanh, VS-phay-mat, VS-phay-them, VS-phay-cuoi, VS-luon-phay, VS-don-toan-chuoi, VS-hoa-thuong, VS-dau-them-phay, VS-dau-mot-lan, VS-khong-chuoi, BV-goi-y-quay, VS-goi-y-ca-cach-1, VS-goi-y-chua-tai, VS-goi-y-chu-thich, BV-setChu, VS-setChu-chu-thich.

### Phát hiện thêm (vòng sửa 1)
- Kiểm độ dài 5–200 chạy SAU khi xếp (phiếu A2 chốt thứ tự): chữ 200 ký tự có mã ĐỨNG GIỮA / CUỐI mà KHÔNG có phẩy quanh mã thành 201 → 400
  DIA_CHI_TRONG "Nhập địa chỉ giao…" (ca T3c), trong khi HOP_DONG_API_KH.md:57 ghi "dia_chi (chữ, 5–200 ký tự)". Chỉ xảy ra ở 199–200 ký tự + mã không
  phẩy; chủ quán muốn khác (vd kiểm trên chữ gốc, cho lưu 201) thì báo — máy giữ đúng phiếu.
- KhungGiao.jsx: `setChu(r.dia_chi)` ghi đè chữ nhân viên gõ trong lúc đang hỏi Ahamove (ô không khoá khi đang tính — đã có từ trước với setCho).

## Soát độc lập — /ra-soat vòng 2 (agent general-purpose, mốc 6e43873, HEAD 462e26d9) — chép nguyên
KHÔNG ĐẠT

Tóm tắt dễ hiểu: Vòng sửa 1 đã sửa đủ 5 lỗi của vòng 1. Mình chạy lại thì bài thử ra 39 đạt · 0 hỏng, đột biến 26/26 BẮT, và bản gốc 6e43873 vẫn ĐỎ (3 đạt · 36 hỏng). Nhưng còn một lỗi NẶNG do chính bản vá gây ra: máy chủ giờ chạy biểu thức tìm mã lên chữ địa chỉ TRƯỚC khi kiểm độ dài, mà biểu thức này chạy chậm theo bình phương độ dài chữ. Chỉ một lần "Tính phí" với địa chỉ khoảng 30 kB toàn ", " là máy chủ treo 6 giây, chữ dài hơn thì treo hàng phút. Đây là lỗi bảo mật kiểu làm treo máy chủ, nên theo LUAT_XAY_APP 6.5 phải dừng và ghi `## Câu hỏi`, không vá luôn như lỗi nhẹ.

LỖI TÌM ĐƯỢC:
1. [NẶNG · bảo mật, chặn dịch vụ] server/utils/giaoHang.js:268 gọi maViTriLenDau trên chữ CHƯA giới hạn độ dài. Phép kiểm 5–200 ở :269 chạy SAU đó. Thân yêu cầu được nhận tới 5 MB (server/index.js:81 `express.json({ limit: '5mb' })`). Trong server/utils/maViTri.js có hai biểu thức chạy chậm theo bình phương độ dài:
   - :10 `QUANH_MA = [\s,]*MÃ[\s,]*`
   - :20 `.replace(/^[\s,]+|[\s,]+$/g, '')`
   Đầu vào làm treo: `', '.repeat(n) + 'x 7PG7XRXQ+RC'`. Bước gộp khoảng trắng ở :268 không làm ngắn được chuỗi này.
   Số đo (/tmp/claude-0/s/517912824742/scratchpad/v2/redos.js, redos_bao_phi.js; taoBaoPhi thật, database và ahamove giả):
   - 10 kB: 736 ms
   - 29 kB: 6053 ms
   - Cùng hai đầu vào trên GỐC 6e43873 (redos_goc.js): 15 ms và 5 ms, trả 400 DIA_CHI_TRONG.
   Cách 2 mở cho mọi khách App đã đăng nhập (routes/kh/giao.js:57, chỉ có giuLuot giới hạn vài lần, một lần là đủ treo) và mọi nhân viên (routes/giao-hang.js:33). Node chỉ có một luồng nên cả quầy treo theo.
   Hệ quả phụ: chuỗi 30 kB này còn được NHẬN thành "7PG7XRXQ+RC, x", vì dòng cắt hai đầu ở :20 bỏ cả dải ", , ," ở đầu chuỗi, không chỉ chỗ mã đứng.
   Khuôn: K4 (dời phép chuẩn hoá lên trước phép kiểm độ dài là mở rộng bề mặt tấn công) và K3 (không ca nào có đầu vào dài).
   Cách vá gọn: ở phanGiaiDiaChi chặn `t.length > 200` (hoặc 200 + một biên nhỏ có tên) TRƯỚC khi gọi maViTriLenDau, rồi giữ phép kiểm sau như cũ. Hoặc maViTriLenDau tự trả nguyên văn khi chuỗi quá dài. Cần thêm một ca tất định ("chữ 100 k ký tự → 400, không gọi hàm") và đột biến bỏ giới hạn.
2. server/utils/maViTri.js:10/:20: hai mã GIỐNG NHAU đứng sát nhau vẫn để lại ", ," hoặc hai khoảng trắng, đúng thứ A1 cấm (probe2.js):
   - "Số 8, MÃ mã, HN" ra "MÃ, Số 8, , HN"
   - "Số 8 MÃ, mã HN" ra "MÃ, Số 8,  HN"
   Lý do: mỗi lần gặp mã được thay riêng thành ", " hoặc " ". Sửa trong cùng một dòng: `[\s,]*(?:MÃ[\s,]*)+` để gộp các mã liền nhau thành một lần thay. Khuôn K3: U8b/U6c chỉ thử mã lặp đứng xa nhau.
3. viec/GIAO-MA-DAU-1/trang_thai.md, bảng "Chỗ vá → đột biến (theo TỪNG PHÉP của hàm)": bảng ghi đủ mọi phép nhưng chưa đủ. Mình chạy 18 đột biến tự dựng (dot_bien_them.py) qua đúng bộ máy của dot_bien.py, đối chứng xanh 39 đạt; 5 đột biến SỐNG:
   - X-truoc-bo-cong: bỏ `+` khỏi điều kiện không dính phía trước (:8)
   - X-sau-bo-cong: bỏ `+` khỏi điều kiện không dính phía sau (:8)
   - X-rut-gon-3: `{4,6}` thành `{3,6}`, nên "ngõ 234+56" sẽ bị nhận nhầm là mã, mà không ca nào khoá
   - X-duoi-1: `{2,3}` thành `{1,3}`, không ca nào có "…+R"
   - X-duoi-2: `{2,3}` thành `{2}`, không ca nào khẳng định mã 11 ký tự "…+RCX" được xếp lên đầu; U10b chỉ nhắc trong tên ca
   Đây là cùng khuôn với lỗi 1–3 của vòng 1. Khuôn K3, kèm K1 vì bảng tự nhận đã phủ đủ.
4. viec/GIAO-MA-DAU-1/ke_hoach.md lệch code sau vòng sửa 1. Vòng sửa chỉ sửa dòng 43 (RCX):
   - :17 ghi `\p{L}\p{N}`, code đã thêm `\p{M}`
   - :20 ghi "xoá mọi lần mã… dọn ', ,' · ' ,'", nay đã đổi thành chỉ dọn quanh mã (QUANH_MA)
   - :27 và :53 ghi `!ahamove?.goi_y`, code là `ahamove && !ahamove.goi_y`
   - :62–63 ghi tên đột biến VS-khong-dinh và VS-phay-thua, dot_bien.py không có tên nào như vậy
   Khuôn K4/K1: đổi một câu thì phải grep cả file tìm câu cùng nghĩa.

NGHI NGỜ:
- cong_cu/thu_GIAOMADAU1.js:121-124 (M1/M2) vẫn chỉ dò chuỗi. Bản này đã bỏ chú thích trước khi dò, nhưng chưa dựng thành phần ra để xem nó vẽ gì. Hai đột biến tự dựng SỐNG (dot_bien_m.py):
   - X-goi-y-trong-nhanh-goiY: chuyển dòng gợi ý vào khối `goiY.length > 0`, nơi cách 2 không bao giờ vẽ
   - X-tra-null: thêm `if (bat) return null;`
   Luật bổ sung 11.11 (BAO-1a) đòi bài thử phải khoá nhánh vẽ. Dựng KhungGiao khó vì `ahamove` chỉ có sau useEffect. Nếu không dựng thì phải ghi CHƯA KIỂM, mà hiện chưa ghi.
- Các dấu khác quanh mã vẫn để lại rác (probe.js): "(MÃ)" ra "( )"; "Mã: MÃ, Số 8" ra "MÃ, Mã:, Số 8"; "MÃ." ra " ."; "…/MÃ" ra "…/". Không hại tiền, nhưng chưa ghi vào Phát hiện.
- `{4,6}` nhận cả tiền tố 5 ký tự. Plus Code rút gọn thật chỉ có 2, 4 hoặc 6 ký tự trước "+", nên "Tòa 23456+78 Hà Nội" ra "23456+78, Tòa Hà Nội". Phiếu A1 tự ghi "4–6", nên đây là chỗ phiếu chưa chính xác, không phải lỗi máy; chỉ báo lại.
- Chữ 199–200 ký tự có mã không kèm phẩy thì sau khi xếp thành 201 và bị 400 DIA_CHI_TRONG (T3c), trong khi HOP_DONG_API_KH.md:57 ghi "dia_chi (chữ, 5–200 ký tự)". Đã ghi Phát hiện, cần chủ quán quyết. Nếu vá lỗi 1 bằng cách kiểm độ dài trên chữ gốc trước, có thể gỡ luôn chỗ lệch này.
- KhungGiao.jsx:72: lúc chưa cài Ahamove (`da_cai` false) dòng gợi ý vẫn hiện cạnh "Chưa cài Ahamove". Vô hại.
- Thao tác thử tay ở ke_hoach.md:82-84 ngầm coi bản thử đang ở cách 2. Nếu bản thử có khoá gợi ý (`coGoiY`, ahamove.js:19) thì không gõ chữ tự do được và hàm mới không chạy. Nên ghi rõ "chỉ khi Cài đặt đang ở cách 2".

(Trả lời từng mục 1–8, NGHIỆM THU 5/5 có bằng chứng — A1/A4 chưa trọn vì lỗi 1–3; A2 lỗi 1; A3 nhánh vẽ chưa khoá; npm test / --day-du / cong.js chay CHỜ; CHƯA SOÁT ĐƯỢC: Ahamove thật, bản thử / bản thật đang cách 1 hay 2, giao diện 390 px, thời gian treo với 5 MB chỉ suy theo bình phương.)

BÀI HỌC:
- KHOÁ: biểu thức chạy trên chữ người dùng phải đứng SAU một phép chặn độ dài. Bài thử chuẩn hoá chữ phải có một ca đầu vào rất dài (vd 100 k ký tự ", " + mã → 400, không gọi hàm), kèm đột biến "bỏ chặn độ dài".
- NGUYÊN TẮC (K4): dời một phép chuẩn hoá lên TRƯỚC phép kiểm độ dài là đổi bề mặt tấn công. Phải rà xem biểu thức đó có chạy chậm theo bình phương với đầu vào xấu không (mẫu mở đầu bằng `[\s,]*`, `[\s,]+$` có cờ g). Phiếu ghi "Soát bảo mật: không" vẫn phải rà điều này khi đầu vào đến từ cửa khách (/api/kh).
- NGUYÊN TẮC (K3): bảng "theo từng phép" của một biểu thức chính quy phải liệt kê TỪNG ký hiệu: cận dưới và cận trên của mỗi lượng từ, từng phần tử của điều kiện nhìn trước / nhìn sau. Vòng này còn 5 đột biến sống ở đúng các chỗ đó. Ca "mã lặp" phải có cả lặp sát nhau lẫn lặp xa nhau.
- NGUYÊN TẮC (K3 giao diện, BAO-1a): dò chuỗi đã bỏ chú thích vẫn chưa khoá nhánh vẽ. Hoặc dựng thành phần ra (esbuild + renderToStaticMarkup như thu_GIAOMATAI1.js:446-459, giả `giaoHangApi.caiDat`), hoặc ghi CHƯA KIỂM kèm tên đột biến sống.
(Phần "Trả lời từng mục" dài của báo cáo rút gọn ở dòng ngoặc trên — mọi LỖI / NGHI NGỜ / BÀI HỌC chép nguyên.)

## Vòng sửa 2 (theo /ra-soat vòng 2)
- Đo lại lỗi 1 trước khi sửa (K1): `maViTriLenDau(', '.repeat(n) + 'x 7PG7XRXQ+RC')` 4 k ký tự 86 ms · 10 k 548 ms · 20 k 2184 ms — đúng chậm theo bình phương.
  Lỗi do chính bản vá (đưa hàm lên trước kiểm độ dài), trong Phạm vi, vòng sửa 2/3 → sửa luôn (LUAT §6.5 "dừng hỏi khi còn lỗi bảo mật" áp khi HẾT 3 vòng).
- Lỗi 1: maViTri.js thêm hằng `DIA_CHI_TOI_DA = 200` — chữ dài hơn → trả nguyên, KHÔNG chạy biểu thức; giaoHang.js phép kiểm 5–200 dùng cùng hằng (một
  nguồn cho số 200). Chữ 30 k ký tự giờ → 400 DIA_CHI_TRONG ngay (T6), đúng như gốc. Ca U13a (200 vẫn xếp) · U13b (201 → nguyên văn) · T6.
  Đột biến BV-tran · VS-tran-bang · VS-tran-qua-rong.
- Lỗi 2: `QUANH_MA` = `[\s,]*(?:MÃ[\s,]*)+` — mã lặp sát nhau gộp một lần thay. Ca U4g · U4h, đột biến VS-ma-sat.
- Lỗi 3: ca U9d (mã 11 ký tự lên đầu) · U10e / U10f (dấu + sát trước / sau) · U11c ("ngõ 234+56") · U11d (đuôi 1 ký tự); đột biến VS-duoi-2 · VS-truoc-bo-cong ·
  VS-sau-bo-cong · VS-rut-gon-3 · VS-duoi-1. VS-khong-chuoi neo lại dòng mới.
- Lỗi 4: ke_hoach.md :17 (`\p{M}`), :20 (QUANH_MA + trần), :27 / :53 (`ahamove && !ahamove.goi_y`), :62–63 (bỏ tên dự kiến, trỏ bảng thật), A5 thêm "chỉ khi cách 2".
- Không đổi giao diện vòng này (không build lại).
- Bài thử: gốc 6e43873 4 đạt · 45 hỏng → vá 49 đạt · 0 hỏng (`SỐ CA cong_cu/thu_GIAOMADAU1.js: 49`). T6 xanh trên gốc là đúng (gốc kiểm độ dài trước) —
  ca canh bản vá, VS-tran-qua-rong bắt. Đột biến: đối chứng XANH 49 đạt · 35/35 BẮT.
- `npm test -- --day-du` ở 462e26d9 (sau unshallow): PASS 201 · FAIL 0 · CẢNH BÁO 1.

### Chỗ vá → đột biến (sau vòng sửa 2 — từng phép, từng ký hiệu regex)
| Chỗ vá / phép | Đột biến | Ca bắt |
|---|---|---|
| giaoHang.js gọi maViTriLenDau / gọi TRƯỚC kiểm độ dài | BV-goi-ham · VS-kiem-truoc | T1 · T3c |
| maViTri.js trần DIA_CHI_TOI_DA (có / `>` / giá trị 200) | BV-tran · VS-tran-bang · VS-tran-qua-rong | U13b · U13a · T6 |
| maViTri.js BO_CHU_MA | VS-noi-bo-chu | U7c |
| maViTri.js `cacMa.size !== 1` | VS-hai-ma-lay-dau | U8 |
| nhìn trước: cả khối / chữ có dấu / \p{M} / `+` | VS-dinh-truoc · VS-dinh-chu-co-dau · VS-dau-thanh-roi · VS-truoc-bo-cong | U10 · U10c · U10d · U10e |
| nhìn sau: cả khối / `+` | VS-dinh-sau · VS-sau-bo-cong | U10b · U10f |
| `{4,6}` cận dưới / cận trên (và `{8}`) | VS-rut-gon-3 · VS-do-dai-7 | U11c · U11 |
| `{2,3}` cận dưới / cận trên (hai phía) | VS-duoi-1 · VS-duoi-2 · VS-duoi-4 | U11d · U9d · U11b |
| QUANH_MA (chỉ quanh mã · gộp mã sát nhau) | VS-khong-quanh · VS-don-toan-chuoi · VS-ma-sat | U4 · U4f · U4g |
| thay ", " khi có phẩy / " " khi không | VS-phay-mat · VS-phay-them | U4d · U4b |
| cắt hai đầu · `conLai ? … : ma` | VS-phay-cuoi · VS-luon-phay | U4c · U4e |
| in hoa · mã đã đầu (một lần) · không phải chuỗi | VS-hoa-thuong · VS-dau-them-phay · VS-dau-mot-lan · VS-khong-chuoi | U5 · U6b · U6c · U12 |
| KhungGiao.jsx dòng gợi ý | BV-goi-y-quay · VS-goi-y-ca-cach-1 · VS-goi-y-chua-tai · VS-goi-y-chu-thich | M1 |
| KhungGiao.jsx setChu(r.dia_chi) | BV-setChu · VS-setChu-chu-thich | M2 |

Tên đột biến: BV-goi-ham, VS-kiem-truoc, VS-noi-bo-chu, VS-hai-ma-lay-dau, VS-dinh-truoc, VS-dinh-sau, VS-dinh-chu-co-dau, VS-dau-thanh-roi, VS-do-dai-7, VS-duoi-4, VS-khong-quanh, VS-phay-mat, VS-phay-them, VS-phay-cuoi, VS-luon-phay, VS-don-toan-chuoi, VS-hoa-thuong, VS-dau-them-phay, VS-dau-mot-lan, VS-khong-chuoi, BV-tran, VS-tran-bang, VS-tran-qua-rong, VS-ma-sat, VS-truoc-bo-cong, VS-sau-bo-cong, VS-rut-gon-3, VS-duoi-1, VS-duoi-2, BV-goi-y-quay, VS-goi-y-ca-cach-1, VS-goi-y-chua-tai, VS-goi-y-chu-thich, BV-setChu, VS-setChu-chu-thich.

### Phát hiện thêm (vòng sửa 2)
- Dấu khác quanh mã (ngoặc, hai chấm, chấm, gạch chéo) không được dọn: "(MÃ)" → "( )", "Mã: MÃ, Số 8" → "MÃ, Mã:, Số 8". Phiếu A1 chỉ nói phẩy / khoảng trắng; để nguyên.
- Phiếu A1 ghi mã rút gọn "4–6 ký tự"; Plus Code rút gọn thật chỉ có 2 / 4 / 6 ký tự trước "+" → tiền tố 5 ký tự toàn chữ số thuộc bộ chữ ("23456+78") cũng bị
  nhận. Máy giữ đúng phiếu; chủ quán muốn chặt hơn ({4}|{6}|{8}) thì báo.
- KhungGiao.jsx: chưa cài Ahamove (`da_cai` false) dòng gợi ý vẫn hiện cạnh "Chưa cài Ahamove" — vô hại.

## Bước 6 — kiểm (lần 2, 3)
- `npm test -- --day-du` ở 74959727: PASS 201 · FAIL 0 · CẢNH BÁO 1.
- Stop hook một lần đỏ `thu_DONHOP1.js` D5 (màn 800 px đơn mã Ahamove, "-1 3000 5000 35000") khi máy đang chạy chồng bộ kiểm nền + agent soát; chạy RIÊNG
  `node cong_cu/thu_DONHOP1.js` → 45 đạt · 0 hỏng. Bài không đụng file nào của việc này — đỏ chập chờn do máy nặng (K2, ghi lại, không sửa).

## Soát độc lập — /ra-soat vòng 3 (agent general-purpose, mốc 6e43873, HEAD 74959727) — chép nguyên phần kết luận
KHÔNG ĐẠT (chỉ còn lỗi NHẸ: không đụng tiền, điểm, ví hay bảo mật, không ra ngoài Phạm vi)

Tóm tắt dễ hiểu: Lỗi nặng của vòng 2 (máy chủ treo khi nhận địa chỉ rất dài) đã được sửa đúng. Mình đo lại: chữ 5 MB giờ chạy hết khoảng 330–550 ms, ngang bản gốc (292–312 ms, phần lớn là bước gộp khoảng trắng đã có từ trước), không còn chậm theo bình phương. Mình chạy lại bài thử ra 49 đạt · 0 hỏng, bộ đột biến 35/35 BẮT, bản gốc 6e43873 vẫn đỏ (4 đạt · 45 hỏng). Phần còn thiếu nằm ở bài thử và hồ sơ: mình tự cài thêm 22 đột biến, 7 cái sống. Trong 7 cái đó, 5 cái là lỗ thật của bài thử: 3 ký hiệu regex chưa có ca thử, và nhánh vẽ màn quầy vẫn chưa khoá (vòng 2 đã nêu, vòng sửa 2 bỏ qua mà không ghi CHƯA KIỂM). Theo LUAT §6.5, đây là việc của vòng sửa 4 do máy tự làm, không cần hỏi chủ quán.

Kiểm từng lỗi vòng 2: Lỗi 1 ĐÃ SỬA ĐÚNG (maViTri.js:16 trả nguyên văn khi quá trần trước mọi biểu thức; ", "×2,5 triệu + mã 331 ms, gốc 292–312 ms; dò ngẫu nhiên 20.000 chuỗi ≤ 200: chậm nhất 0,28 ms; BV-tran, VS-tran-bang, VS-tran-qua-rong BẮT; T6 bắt nhờ phần tất định). Lỗi 2 ĐÃ SỬA (U4g, U4h, VS-ma-sat). Lỗi 3 ĐÃ SỬA (5 đột biến BẮT). Lỗi 4 ĐÃ SỬA. NGHI NGỜ M1/M2 CHƯA XỬ LÝ.

LỖI TÌM ĐƯỢC:
1. server/utils/maViTri.js:9 — 3 ký hiệu regex chưa có ca thử. Đột biến tự dựng sống cả 3: X-sau-bo-M (bỏ `\p{M}` phía sau); X-day-du-9 (`{8}` → `{8,9}`; "Số 8, 27PG7XRXQ+RC"); X-cong-bat-ky (`\+` → `[+-]`; "2222-22"). Bảng ở trang_thai.md:218 tự ghi "từng phép, từng ký hiệu regex", và :227 ghi "(và `{8}`)", nhưng chỉ phía 7 ký tự (U11) được thử. Lần thứ 3 liên tiếp cùng khuôn. K3 + K1. NHẸ.
2. cong_cu/thu_GIAOMADAU1.js:136-139 (M1/M2) vẫn chỉ dò chuỗi, chưa khoá nhánh vẽ. X-goi-y-trong-nhanh (dời dòng gợi ý vào khối `goiY.length > 0`) và X-tra-null (`if (bat) return null;`) → 49 đạt (sống). Vòng sửa 2 không dựng thành phần, không ghi CHƯA KIỂM, không nhắc nghi ngờ này. K3 (BAO-1a) + K1. NHẸ.
3. server/utils/maViTri.js:21 `tim[0].index === 0`: đột biến `<= 1` sống (X-dau-index-le1) — không ca mã ở vị trí 1 (",7PG7XRXQ+RC Số 8" → bản đột biến "7PG7XRXQ+RCC Số 8"). K3. NHẸ.
4. ke_hoach.md lệch nhẹ: :23 "1 dòng sửa + 1 dòng require" (thật đổi 2 dòng :268, :269); :47 "U12 … (undefined / số)" (bài chỉ thử undefined); §3 (:36-55) thiếu ca vòng 2. K1. NHẸ.

NGHI NGỜ:
- maViTri.js:7 đặt `DIA_CHI_TOI_DA = 200` (luật ô địa chỉ giao) trong module Plus Code, giaoHang.js:18 lấy luật địa chỉ từ module này — sai chỗ; kho đã có hai hằng CÙNG TÊN khác nghĩa (maKhach.js:29, manKhach.js:29 = 300). Gọn hơn: giaoHang giữ hằng 200; maViTri chỉ có một trần riêng để biểu thức chạy an toàn. NHẸ.
- maViTri.js:26 xuất `BO_CHU_MA` không file nào dùng.
- thu_GIAOMADAU1.js:119-120 T6 có vế `ms < 1000` thừa, có thể đỏ oan khi máy nặng.
- Rác quanh mã: "https://plus.codes/7PG7XRXQ+RC Số 8" → "7PG7XRXQ+RC, https://plus.codes/ Số 8"; "(MÃ)" → "( )"; "Tòa 2345+67" → "2345+67, Tòa, …".
- T3c: 200 ký tự có mã không phẩy → 400, HOP_DONG_API_KH.md:57 ghi "5–200 ký tự"; phiếu A2 chốt thứ tự, đã ghi Phát hiện.

(Trả lời 8 mục: K4 0 chỗ cùng khuôn chưa xử lý — maViTriLenDau chỉ gọi ở giaoHang.js:268, mọi regex khác tuyến tính / trên chuỗi đã giới hạn; K5 bị chặn oan duy nhất T3c; tiền không đổi; dist khớp src (C(F.dia_chi), u&&!u.goi_y). NGHIỆM THU 5/5 có bằng chứng, lỗ ở A1/A3; CHƯA SOÁT ĐƯỢC: Ahamove thật, 390 px, cách 1/2 ở bản thử, so băm + npm test + cong.js trên HEAD.)

BÀI HỌC:
- KHOÁ: bảng "chỗ vá → đột biến" cho một regex nên được SINH từ chính regex: tách từng ký tự đặc biệt, lượng từ, phần tử lookaround, rồi máy kiểm mỗi phần tử có ít nhất một đột biến trong dot_bien.py. Bảng viết tay đã thiếu ở cả 3 vòng (3 → 5 → 3 ký hiệu).
- NGUYÊN TẮC (K3/K1): nghi ngờ của người soát mà vòng sửa không làm thì phải ghi rõ "không làm + lý do", hoặc CHƯA KIỂM kèm tên đột biến sống. Bỏ im lặng = báo xanh oan (M1/M2 vòng này).
- NGUYÊN TẮC (đơn giản / đồng bộ): hằng luật nghiệp vụ (trần địa chỉ giao) nằm ở module nghiệp vụ, không nằm ở hàm tiện ích; tránh đặt cùng tên `DIA_CHI_TOI_DA` cho 3 hằng khác nghĩa (200 / 300 / 300).
- NGUYÊN TẮC (K3): ca chống treo nên kiểm bằng kết quả tất định (400, không lưu), không thêm ngưỡng thời gian vào bộ kiểm chạy chung.

## Vòng sửa 3 (theo /ra-soat vòng 3)
- Lỗi 1: ca U10g (dấu thanh rời sát SAU) · U11e (9 ký tự) · U11f (gạch nối thay "+"); đột biến VS-sau-bo-M · VS-day-du-9 · VS-cong-bat-ky.
- Lỗi 2: ca M4a–M4d VẼ THẬT KhungGiao.jsx (esbuild + renderToStaticMarkup, khuôn thu_GIAOMATAI1; lệnh useState đầu tiên — ô `ahamove` — trả giá trị thử vì vẽ tĩnh
  không chạy useEffect): cách 2 → đúng một dòng gợi ý; cách 1 / chưa tải / chưa bật giao → không. Đột biến VS-goi-y-trong-nhanh-goiY · VS-tra-null → BẮT M4a.
  dot_bien.py nối symlink `client/node_modules` (chỉ thư viện) cho bản sao. M2 (setChu sau Tính phí) vẫn dò nguồn đã bỏ chú thích — bấm thật: CHƯA KIỂM.
- Lỗi 3: ca U6d (",MÃ Số 8" → "MÃ, Số 8"); đột biến VS-dau-index.
- Lỗi 4: ke_hoach.md :21 (trần mới), :47 (U12 chỉ undefined), §3 thêm danh sách ca vòng 1–3. Dòng :23 "1 dòng sửa + 1 dòng require" nay ĐÚNG (giaoHang.js về lại `> 200`).
- NGHI NGỜ hằng sai chỗ: maViTri.js trần riêng `CHU_TOI_DA = 300` (an toàn biểu thức), giaoHang.js về đúng dòng kiểm 5–200 của gốc (diff giaoHang.js
  so với 6e43873 chỉ còn 1 require + 1 dòng `t`). Bỏ xuất thừa `BO_CHU_MA`. T6 bỏ vế thời gian (chỉ in ms khi hỏng).
- Không làm: rác quanh dấu khác (ngoặc, "https://…/", "Tòa 2345+67") — ngoài A1 (chỉ phẩy / khoảng trắng), đã ở Phát hiện.
- Bài thử: gốc 6e43873 7 đạt · 50 hỏng → vá 57 đạt · 0 hỏng (`SỐ CA cong_cu/thu_GIAOMADAU1.js: 57`). Đột biến: đối chứng XANH 57 đạt · 41/41 BẮT.

### Chỗ vá → đột biến (sau vòng sửa 3)
| Chỗ vá / phép | Đột biến | Ca bắt |
|---|---|---|
| giaoHang.js gọi maViTriLenDau / gọi TRƯỚC kiểm độ dài | BV-goi-ham · VS-kiem-truoc | T1 · T3c |
| maViTri.js trần CHU_TOI_DA (có / `>` / giá trị 300) | BV-tran · VS-tran-bang · VS-tran-qua-rong | U13b · U13a · T6 |
| maViTri.js BO_CHU_MA | VS-noi-bo-chu | U7c |
| maViTri.js `cacMa.size !== 1` | VS-hai-ma-lay-dau | U8 |
| nhìn trước: cả khối / chữ có dấu / \p{M} / `+` | VS-dinh-truoc · VS-dinh-chu-co-dau · VS-dau-thanh-roi · VS-truoc-bo-cong | U10 · U10c · U10d · U10e |
| nhìn sau: cả khối / \p{M} / `+` | VS-dinh-sau · VS-sau-bo-M · VS-sau-bo-cong | U10b · U10g · U10f |
| `{8}` cận trên · `{4,6}` cận dưới / cận trên | VS-day-du-9 · VS-rut-gon-3 · VS-do-dai-7 | U11e · U11c · U11 |
| `\+` | VS-cong-bat-ky | U11f |
| `{2,3}` cận dưới / cận trên | VS-duoi-1 · VS-duoi-2 · VS-duoi-4 | U11d · U9d · U11b |
| QUANH_MA (chỉ quanh mã · gộp mã sát nhau) | VS-khong-quanh · VS-don-toan-chuoi · VS-ma-sat | U4 · U4f · U4g |
| thay ", " khi có phẩy / " " khi không | VS-phay-mat · VS-phay-them | U4d · U4b |
| cắt hai đầu · `conLai ? … : ma` | VS-phay-cuoi · VS-luon-phay | U4c · U4e |
| in hoa · mã đã đầu (một lần, đúng vị trí 0) · không phải chuỗi | VS-hoa-thuong · VS-dau-them-phay · VS-dau-mot-lan · VS-dau-index · VS-khong-chuoi | U5 · U6b · U6c · U6d · U12 |
| KhungGiao.jsx dòng gợi ý (nguồn) | BV-goi-y-quay · VS-goi-y-ca-cach-1 · VS-goi-y-chua-tai · VS-goi-y-chu-thich | M1 |
| KhungGiao.jsx dòng gợi ý (vẽ thật) | VS-goi-y-trong-nhanh-goiY · VS-tra-null | M4a |
| KhungGiao.jsx setChu(r.dia_chi) | BV-setChu · VS-setChu-chu-thich | M2 |

Tên đột biến: BV-goi-ham, VS-kiem-truoc, VS-noi-bo-chu, VS-hai-ma-lay-dau, VS-dinh-truoc, VS-dinh-sau, VS-dinh-chu-co-dau, VS-dau-thanh-roi, VS-do-dai-7, VS-duoi-4, VS-khong-quanh, VS-phay-mat, VS-phay-them, VS-phay-cuoi, VS-luon-phay, VS-don-toan-chuoi, VS-hoa-thuong, VS-dau-them-phay, VS-dau-mot-lan, VS-khong-chuoi, BV-tran, VS-tran-bang, VS-tran-qua-rong, VS-ma-sat, VS-truoc-bo-cong, VS-sau-bo-cong, VS-rut-gon-3, VS-duoi-1, VS-duoi-2, VS-sau-bo-M, VS-day-du-9, VS-cong-bat-ky, VS-dau-index, BV-goi-y-quay, VS-goi-y-ca-cach-1, VS-goi-y-chua-tai, VS-goi-y-chu-thich, VS-goi-y-trong-nhanh-goiY, VS-tra-null, BV-setChu, VS-setChu-chu-thich.

## Soát độc lập — /ra-soat vòng 4 = LẦN SOÁT CUỐI (agent general-purpose, mốc 6e43873, HEAD e2a22f9c) — chép nguyên phần kết luận
KHÔNG ĐẠT (chỉ còn lỗi NHẸ: không đụng tiền, điểm, ví hay bảo mật, không ra ngoài Phạm vi, không chạm file Cấm)

Tóm tắt dễ hiểu: Bốn lỗi vòng 3 đã được sửa đúng. Mình chạy lại thì bài thử ra 57 đạt · 0 hỏng, bộ đột biến 41/41 BẮT (đối chứng xanh 57 đạt), và trên cây gốc 6e43873^ tự dựng lại (git archive) bài vẫn ĐỎ: 7 đạt · 50 hỏng, khớp bang_chung_do.txt:73. Mình tự cài thêm 20 đột biến, 17 cái bị bắt. 3 cái còn sống, cùng một lỗ: bài thử chỉ khoá trường hợp NỚI bộ chữ Plus Code, chưa khoá trường hợp THU HẸP. Bỏ chữ "8" (hoặc "3", "4") khỏi `BO_CHU_MA` thì bài vẫn xanh trọn, trong khi mã thật chứa chữ đó sẽ không được xếp lên đầu nữa. Theo LUAT §6.5, phần này máy tự làm vòng sửa 4, không cần hỏi chủ quán.

Kiểm từng lỗi vòng 3: Lỗi 1 ĐÃ SỬA (U10g, U11e, U11f; VS-sau-bo-M, VS-day-du-9, VS-cong-bat-ky BẮT). Lỗi 2 ĐÃ SỬA (M4a–M4d vẽ thật; VS-goi-y-trong-nhanh-goiY, VS-tra-null BẮT M4a; M2 dò chuỗi đã ghi CHƯA KIỂM). Lỗi 3 ĐÃ SỬA (U6d, VS-dau-index). Lỗi 4 ĐÃ SỬA. Nghi ngờ vòng 3 đã xử lý (CHU_TOI_DA = 300 riêng; giaoHang.js:269 giữ `> 200` như gốc; bỏ xuất thừa; T6 bỏ ngưỡng thời gian).

LỖI TÌM ĐƯỢC:
1. server/utils/maViTri.js:5 `BO_CHU_MA`: chỉ có đột biến theo chiều NỚI (VS-noi-bo-chu → U7c). Chiều THU HẸP chưa có ca nào khoá. X-bo-3, X-bo-4, X-bo-8 (bỏ một chữ khỏi bộ chữ) SỐNG cả 3 — các mã trong bài thử không chứa 3, 4, 8. Hậu quả nếu ai sửa nhầm hằng: mọi mã thật có chữ đó lặng lẽ không được xếp lên đầu. Bảng ghi `BO_CHU_MA | VS-noi-bo-chu | U7c` như đã phủ hằng — lần thứ 4 liên tiếp cùng khuôn "bảng tự nhận đủ ký hiệu". Cách sửa: thêm 1–2 ca mã cuối → lên đầu, chép tay mã phủ đủ 20 chữ (vd "23456789+CF", "GHJMPQRV+WX", có cả chữ thường). Không SINH ca từ `BO_CHU_MA` (TU-CHAY-5). Kèm đột biến VS-bo-chu-hep. K3 + K1. NHẸ.
2. cong_cu/thu_GIAOMADAU1.js:7 và :11: chú thích đầu bài đã cũ ("M màn quầy KhungGiao.jsx (nguồn + dist)", "màn quầy chỉ đọc chữ nguồn + dist") — từ vòng sửa 3 bài đã vẽ thật (M4). ke_hoach.md:54 "Màn quầy (đọc nguồn + dist)" cũng lệch. K1/K4. NHẸ.

NGHI NGỜ:
- Mã rút gọn bị tách khỏi tên địa phương đi kèm: "Số 8 ngõ 74, XRXQ+RC Đống Đa, Hà Nội" ra "XRXQ+RC, Số 8 ngõ 74, Đống Đa, Hà Nội". Mã rút gọn cần tên địa phương đứng cạnh; Ahamove có hiểu bản đã tách hay không thì không kiểm được ở đây. Nên đưa vào thao tác thử tay A5.
- Số nhà / số phòng có "+" bị nhận nhầm là mã rút gọn ("Phòng 2222+33" → "2222+33, Phòng"; "Số 8 ngõ 2345+678 Hà Nội" → "2345+678, Số 8 ngõ Hà Nội") — đúng chữ phiếu A1 ("4–6"), đã ở Phát hiện.
- Rác quanh dấu khác ("(MÃ)" → "( )", "MÃ." → " .", "https://plus.codes/MÃ" → "…/"; "MÃ,, Số 8" mã đã đầu giữ ",,") — đúng phiếu, đã ở Phát hiện.
- T3c ranh 200 ký tự vs HOP_DONG_API_KH.md:57 — phiếu A2 chốt, đã ở Phát hiện, cần chủ quán quyết.
- M4 phụ thuộc thứ tự hook (đổi thì đỏ, không xanh oan; đã ghi chú) — chấp nhận được.

(8 mục: K3 41/41 + 17/20 đột biến tự dựng BẮT; K4 0 chỗ chưa xử lý; K5 chặn oan duy nhất T3c; K1 lỗi 2; tiền không đổi; P1 dist khớp src, 1.167.275 vs 1.167.091 byte, không phình; đơn giản: không cần gọt. NGHIỆM THU 5/5 có bằng chứng, lỗ A1/A4 = lỗi 1. CHƯA SOÁT ĐƯỢC: Ahamove thật (kể cả mã rút gọn tách tên địa phương), 390 px, cách 1/2 ở bản thử, so băm / npm test / cong.js trên HEAD.)

BÀI HỌC:
- KHOÁ (K3): mỗi hằng "tập cho phép" (bộ chữ, danh sách mã) cần đột biến theo CẢ HAI chiều: nới (thêm phần tử lạ → ca phải không nhận) và thu hẹp (bỏ từng phần tử → ca phải vẫn nhận). Ca dương phải phủ mọi phần tử của tập bằng dữ liệu chép tay, không sinh từ hằng.
- NGUYÊN TẮC (K3/K1): bảng "chỗ vá → đột biến" đã thiếu ở cả 4 vòng (3 → 5 → 3 → 3 chỗ). Nên để máy SINH danh sách phần tử cần phủ từ chính regex / hằng, rồi kiểm mỗi phần tử có ít nhất một đột biến trong dot_bien.py.
- NGUYÊN TẮC (TU-CHAY-6): đổi cách bài thử kiểm (dò chuỗi → vẽ thật) thì sửa luôn chú thích GIỚI HẠN ở đầu bài và mục tương ứng trong kế hoạch.

## Vòng sửa 4 (LUAT §6.5 — hết 3 vòng, lần soát cuối chỉ còn lỗi NHẸ → máy làm luôn, không gọi agent soát nữa)
- Lỗi 1: ca U9e (`23456789+CF` — chữ số 2…9 + C F) · U9f (`ghjmpqrv+wx` chữ thường — G H J M P Q R V W X), chép tay phủ ĐỦ 20 chữ của bộ chữ (không sinh từ
  BO_CHU_MA). Đột biến thu hẹp VS-bo-chu-hep-8 · VS-bo-chu-hep-3 (→ U9e) · VS-bo-chu-hep-W (→ U9f).
- Lỗi 2: chú thích đầu thu_GIAOMADAU1.js (M = dò nguồn bỏ chú thích + dist + M4 vẽ thật; GIỚI HẠN: vẽ tĩnh, setChu chỉ dò nguồn); ke_hoach.md mục "Màn quầy".
- NGHI NGỜ mã rút gọn tách tên nơi: thêm bước 3 vào thao tác thử tay A5 (ke_hoach.md mục 8) — máy không kiểm được Ahamove thật.
- Không đổi code chạy thật (server/, client/src/) ở vòng này.
- Bài thử: gốc 6e43873 7 đạt · 52 hỏng → vá 59 đạt · 0 hỏng (`SỐ CA cong_cu/thu_GIAOMADAU1.js: 59`). Đột biến: đối chứng XANH 59 đạt · 44/44 BẮT.
- Bảng "chỗ vá → đột biến" = bảng sau vòng sửa 3, thêm dòng: `maViTri.js BO_CHU_MA thu hẹp | VS-bo-chu-hep-8 · VS-bo-chu-hep-3 · VS-bo-chu-hep-W | U9e · U9e · U9f`.

Tên đột biến: BV-goi-ham, VS-kiem-truoc, VS-noi-bo-chu, VS-hai-ma-lay-dau, VS-dinh-truoc, VS-dinh-sau, VS-dinh-chu-co-dau, VS-dau-thanh-roi, VS-do-dai-7, VS-duoi-4, VS-khong-quanh, VS-phay-mat, VS-phay-them, VS-phay-cuoi, VS-luon-phay, VS-don-toan-chuoi, VS-hoa-thuong, VS-dau-them-phay, VS-dau-mot-lan, VS-khong-chuoi, BV-tran, VS-tran-bang, VS-tran-qua-rong, VS-ma-sat, VS-truoc-bo-cong, VS-sau-bo-cong, VS-rut-gon-3, VS-duoi-1, VS-duoi-2, VS-sau-bo-M, VS-day-du-9, VS-cong-bat-ky, VS-dau-index, BV-goi-y-quay, VS-goi-y-ca-cach-1, VS-goi-y-chua-tai, VS-goi-y-chu-thich, VS-goi-y-trong-nhanh-goiY, VS-tra-null, BV-setChu, VS-setChu-chu-thich, VS-bo-chu-hep-8, VS-bo-chu-hep-3, VS-bo-chu-hep-W.

SOÁT LẦN CUỐI: chat soát thay

## Bước 6 / 11.4 — kiểm cuối ở HEAD c809f6c1 (cây sạch)
- `npm test -- --day-du`: PASS 201 · FAIL 0 · CẢNH BÁO 1 (dòng cảnh báo không lọt bộ lọc grep của mình — CHƯA ĐỌC nội dung; các việc trước ghi cảnh báo sẵn
  `route GET có lệnh ghi (1) — packages.js:196`, file việc này không đụng). thu_GIAOMADAU1 xanh trong bộ kiểm.
- `node tu_chay/cong.js chay . 3cc50d8b HEAD viec/GIAO-MA-DAU-1` (3cc50d8b = cha commit PHIEU 6e43873):
✓ CỔNG CHẠY ĐẠT
- Stop hook đỏ `thu_DONHOP1.js` D5 lần 2 (430 px) khi cổng đang chạy song song; chạy RIÊNG 3 lần liền: 45 đạt · 0 hỏng ×3. grep "KhungGiao|maViTri|phanGiaiDiaChi|
  ghi-chu-ngu" trong thu_DONHOP1.js: 0 chỗ — không dính việc này (Phát hiện).

### Phát hiện thêm (kiểm cuối)
- cong_cu/thu_DONHOP1.js D5 (màn 430 / 800 px, đơn mã Ahamove, đọc "-1 3000 5000 35000" = không thấy ô Phí giao) đỏ 2 lần khi máy chạy chồng (bộ kiểm + agent
  soát / cổng), xanh 4/4 khi chạy riêng. Ca giao diện chờ phần tử chưa đủ lâu khi máy nặng — ngoài Phạm vi, không sửa.

## Bài học
Sự cố của việc: (a) bài thử tự sai 2 chỗ trước khi vá (loi.code vs loi.body.code; "RCX" là đuôi hợp lệ); (b) người gác chặn phiên chính 7 lần (B-PHANTICH ×4:
nối lệnh chạy script sau python / ghi file; B-TENCHU: `$(ls …)`; B-CD-VITRI: `git archive | head`; B-CHUONGTRINH: `until`) — đều làm lại đúng dạng; (c) soát
độc lập 4 vòng: vòng 1 (3 phép dọn chữ không ca, M1/M2 marker suông), vòng 2 (NẶNG: biểu thức chậm theo bình phương chạy trên chữ chưa giới hạn — do chính bản vá
dời hàm lên trước kiểm độ dài; mã lặp sát nhau; 5 ký hiệu regex), vòng 3 (3 ký hiệu regex + ranh index, nhánh vẽ chưa khoá, hằng đặt sai chỗ), vòng 4 (bộ chữ
chỉ khoá chiều nới); (d) kho nông làm 3 bài đỏ oan (unshallow); (e) thu_DONHOP1 D5 chập chờn khi máy nặng.

- **KHOÁ (đã làm, trong Phạm vi):** thu_GIAOMADAU1 — U13a/U13b + T6 (chữ dài: không chạy biểu thức, 400 tất định) kèm BV-tran / VS-tran-bang / VS-tran-qua-rong;
  M4a–M4d vẽ thật KhungGiao (khoá nhánh vẽ, VS-tra-null / VS-goi-y-trong-nhanh-goiY); U9e/U9f phủ đủ 20 chữ + 3 đột biến thu hẹp. Đỏ trên gốc: bang_chung_do.txt.
- **KHOÁ (đề xuất, ngoài Phạm vi — `tu_chay/`):** công cụ `tu_chay/phu_regex.py <file> <tên hằng>`: tách một regex / hằng tập ký tự thành danh sách phần tử
  phải phủ (mỗi lượng từ × 2 cận, mỗi phần tử trong lookaround, mỗi phần tử tập × 2 chiều nới / thu hẹp) rồi kiểm `dot_bien.py` của việc có ≥ 1 đột biến neo
  vào từng phần tử. Ca đỏ: dot_bien.py của việc này ở commit e2a22f9c (thiếu chiều thu hẹp BO_CHU_MA) → công cụ phải báo thiếu. Lý do: bảng viết tay thiếu
  cả 4 vòng (3 → 5 → 3 → 3 phần tử).
- **NGUYÊN TẮC (đề xuất cho KHUON_LOI.md — ngoài Phạm vi):** K4 · "Dời một phép chuẩn hoá chữ lên TRƯỚC phép kiểm độ dài = mở bề mặt tấn công. Đã gây:
  GIAO-MA-DAU-1 vòng 2 — `[\s,]*MÃ[\s,]*` cờ g chạy trên thân 5 MB, 20 k ký tự treo 2,2 s (Node một luồng → cả quầy treo), cửa /api/kh mở cho mọi khách.
  Dấu hiệu: regex có lượng từ `*`/`+` ở đầu + cờ g, chạy trên req.body. Chặn: chặn độ dài TRƯỚC mọi regex trên chữ người dùng; ca 'chữ rất dài → kết quả
  tất định' + đột biến bỏ chặn." (Phiếu ghi "Soát bảo mật: không" vẫn phải xét điều này khi đầu vào đến từ /api/kh.)
- **NGUYÊN TẮC (đề xuất, gộp vào K3 có sẵn — ngoài Phạm vi):** "Hằng 'tập cho phép' (bộ chữ, danh sách) cần đột biến HAI chiều: nới (ca phải KHÔNG nhận) và
  thu hẹp (ca dương chép tay phủ MỌI phần tử). Đã gây: GIAO-MA-DAU-1 — bỏ '8' khỏi bộ chữ Plus Code vẫn xanh trọn tới vòng soát 4." Gộp vào dòng "so bằng /
  NGƯỠNG" của K3 để không vượt khuon_loi_toi_da.
- **NGUYÊN TẮC (đã có — BAO-1a, không thêm):** dò chuỗi .jsx phải bỏ chú thích và khoá nhánh vẽ; việc này nhắc lại bằng ví dụ thật (marker trong `{/* */}`
  làm M1/M2 xanh oan) — đề xuất ghi thêm cách vẽ tĩnh khi state đến từ useEffect: thay useState đầu tiên trong bản dựng esbuild (thu_GIAOMADAU1 M4).
- **BỎ:** bài thử đọc `loi.code` thay `loi.body.code` (một lần, bắt ngay trên gốc — K2 đã có); "RCX" tưởng dính chữ (hiểu sai định dạng một lần); kho nông
  (bước 1.3 của /lam-viec đã có lệnh unshallow, chỉ là phiên mở ở kho nông mà bước 1 không lệch hai phía nên không chạy); người gác chặn (mỗi lần đọc lý do,
  làm lại đúng — không phải lỗ).
- **Dọn:** không thấy lời dặn nào trong KHUON_LOI.md / CLAUDE.md mà việc này có phép kiểm làm thay.

## Báo cáo 7 mục
```
VIỆC:        GIAO-MA-DAU-1 — Máy chủ TỰ đưa mã vị trí (Plus Code) lên ĐẦU địa chỉ giao trước khi hỏi Ahamove
ĐÃ SỬA:      server/utils/maViTri.js (mới, 26 dòng) — maViTriLenDau: bộ chữ BO_CHU_MA có tên; mã 8 hoặc 4–6 + "+" + 2–3, không dính chữ / dấu thanh / số / "+";
               đúng MỘT mã (kể cả lặp) → "<MÃ IN HOA>, <phần còn lại>", chỉ dọn phẩy / khoảng trắng QUANH mã; mã đã đầu → chỉ in hoa; không mã / ≥ 2 mã /
               dài quá CHU_TOI_DA (300) → nguyên văn.
             server/utils/giaoHang.js:18, :268 — require + phanGiaiDiaChi (cách 2) gọi maViTriLenDau TRƯỚC kiểm 5–200 → lưu / trả / gửi Ahamove cùng một chuỗi
               (quầy + App + điểm lấy). Cách 1, /api/kh dạng trả, luật phí: không đổi.
             client/src/pages/BanHang/KhungGiao.jsx:52, :72 — Tính phí cách 2 xong ô địa chỉ hiện chữ máy chủ đã xếp; dòng gợi ý "Có mã vị trí (vd 7PG7XRXQ+RC) thì
               dán vào đâu cũng được — máy tự xếp lên đầu" chỉ khi cách 2 đã tải cài đặt. client/dist build lại (index-B_qReacZ.js).
             kiem_tra_truoc_khi_giao.js — +1 dòng chayBaiThat('cong_cu/thu_GIAOMADAU1.js').
BÀI THỬ:     cong_cu/thu_GIAOMADAU1.js chạy trên gốc 6e43873 → ĐỎ 7 đạt · 52 hỏng (U1–U13b hàm chưa có, T1/T3/T3c/T5 chuỗi gửi Ahamove còn mã cuối, M1/M2/M3/M4a
               chưa có gợi ý); sau khi vá → XANH 59 đạt · 0 hỏng. Đột biến viec/GIAO-MA-DAU-1/dot_bien.py: đối chứng XANH 59 · 44/44 BẮT (có BV-goi-ham, VS-noi-bo-chu
               phiếu đòi). npm test --day-du PASS 201 · FAIL 0 · CẢNH BÁO 1; cong.js chay ĐẠT.
ĐÃ RÀ K4:    grep "aha\.\w*(" trong giaoHang.js → chữ địa chỉ tới Ahamove ở 3 chỗ (:204 thuMa, :326 taoBaoPhi, :603 goiXe) đều lấy từ phanGiaiDiaChi (2 chỗ gọi:
               datDiemLay :299, taoBaoPhi :324) hoặc chuỗi đã lưu (:412 chép bp.dia_chi); grep "phanGiaiDiaChi" server/ → 1 định nghĩa + 2 chỗ gọi + 1 bài hợp
               đồng (chỉ quét mã lỗi). Ô địa chỉ quầy: grep "dia_chi" pages/*.jsx → KhungGiao (đã sửa) + CaiDat/GiaoHang (điểm lấy, đi chung qua máy chủ). Đã xử lý hết.
CHƯA KIỂM:   Ahamove THẬT có theo mã đứng đầu (kể cả mã rút gọn bị tách khỏi tên nơi) — chỉ có thư thử 07.12, thư KHÔNG có trong kho (U2, U3 máy tự dựng);
             bấm Tính phí thật trên quầy (setChu chỉ dò nguồn; vẽ tĩnh không chạy useEffect / click); màn 390 px trên điện thoại; bản thử / bản thật đang cách 1
             hay cách 2 (cách 1 thì hàm không chạy); tạo chuyến / gọi lại xe chỉ đọc code (:412 → :511 → :603) + thu_GIAO1, không có ca chạy riêng; App KH hiển
             thị dia_chi đã xếp; nội dung dòng CẢNH BÁO 1 của bộ kiểm (chưa đọc).
GIT:         c809f6c1 GIAO-MA-DAU-1: vong sua 4 (chat soat thay) — ca phu du 20 chu bo chu Plus Code, dot bien 44/44 BAT, bao cao soat cuoi
             e2a22f9c GIAO-MA-DAU-1: vong sua 3 — bai thu 57 ca (ve that KhungGiao), dot bien 41/41 BAT, bao cao soat vong 3
BÀI HỌC:     KHOÁ 4 · NGUYÊN TẮC 3 · BỎ 4 — chi tiết ở ## Bài học của trang_thai.md (bước 11 /lam-viec)
```

### Nghiệm thu — đếm từng mục
- A1 hàm thuần một chỗ, bộ chữ có tên, mã đầy đủ / rút gọn, hoa thường, đứng riêng, một mã → lên đầu không ", ," / phẩy cuối, đã đầu → giữ, không mã / ≥ 2 mã →
  nguyên văn: maViTri.js + U1–U13b (U8 hai mã; Phát hiện ghi ≥ 2 mã). ✓
- A2 gọi trước kiểm độ dài, lưu = trả = gửi Ahamove, cách 1 / /api/kh không đổi: giaoHang.js:268–269 + T1, T3/T3b/T3c, T4, T5, T6. ✓ (tạo chuyến / gọi lại xe:
  CHƯA KIỂM chạy riêng — đọc code + thu_GIAO1.)
- A3 dòng gợi ý ở ô địa chỉ quầy: KhungGiao.jsx:72 + M1, M3, M4a–M4d. ✓ (390 px: CHƯA KIỂM.)
- A4 bài thử đỏ trên gốc + đủ các ca phiếu kê + đột biến VS (nới bộ chữ → U7c +84) / BV (bỏ gọi hàm → T1) + npm test / --day-du / /ra-soat / cong.js chay:
  bang_chung_do.txt (7 · 52 → 59 · 0), dot_bien.py 44/44, PASS 201 · FAIL 0, soát 4 vòng (lần cuối chat soát thay), ✓ CỔNG CHẠY ĐẠT. ✓
- A5 thao tác thử tay: ke_hoach.md mục 8 (bước 1–3, chỉ khi cách 2). Chờ chủ quán thử.
HEAD ĐÃ KIỂM: c809f6c1

## Chat POS bàn 48 — ghép main + gộp
SOÁT LẦN CUỐI: chat soát thay
HEAD ĐÃ KIỂM: 1a4161f2
