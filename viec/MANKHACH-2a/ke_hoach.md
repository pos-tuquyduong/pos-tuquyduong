# Kế hoạch MANKHACH-2a (16.12.2026) — Màn khách lúc rảnh: danh sách phát ảnh / video

**CHỜ DUYỆT KẾ HOẠCH** (phiếu dặn). Mình chưa sửa dòng code nào. Chủ quán xem hình vẽ ở mục 1, trả lời 4 câu ở mục 2, mình mới làm.

## Nói ngắn gọn (lời thường)
- Hôm nay màn "Màn khách" trong Cài đặt có một danh sách các trang chạy lúc quầy rảnh: Thực đơn, Giờ vàng, QR App, Chữ. Có sẵn một chỗ tên "Ảnh" nhưng đang **khoá chết** (chưa có chỗ lưu ảnh).
- Mình đề xuất **không làm "danh sách phát" riêng**, mà **thêm hai loại dòng vào chính danh sách đó: "Ảnh" và "Video"**. Chủ quán thêm / xoá / bật tắt / đổi số giây / xếp ↑ ↓ ngay trong danh sách đang có — các nút này có sẵn rồi.
- **Ảnh**: tải từ máy lên, máy tự thu nhỏ, lưu chung kho ảnh đang dùng cho ảnh món / ảnh thẻ (không nâng cấp CSDL, không thêm bảng).
- **Video**: dán **link YouTube**, màn khách nhúng khung YouTube, **luôn tắt tiếng**. Không tải tệp video lên máy chủ (lý do ở mục 3).
- Lúc quầy bấm thu tiền, màn khách đổi sang QR như cũ — khung video bị gỡ hẳn (dừng cả tải mạng), việc này không phải sửa gì thêm vì code đã vẽ "trang rảnh" CHỈ khi chế độ rảnh (`ManChay.jsx:84`).

## 1. Hình vẽ bố cục

### 1a. Cài đặt › Màn khách (máy quầy) — phần đổi
```
┌ Màn khách ──────────────────────────────────────────────────────────────────┐
│ Các trang lúc rảnh (chạy từ trên xuống, hết vòng quay lại đầu)               │
│ ───────────────────────────────────────────────────────────────────────────  │
│ ☑ Bật  Thực đơn (giá, hết hàng tự cập nhật)            [ 15 ] giây ↑ ↓ 🗑   │
│ ───────────────────────────────────────────────────────────────────────────  │
│ ☑ Bật  ┌──────┐ Ảnh   [Đổi ảnh]                         [ 10 ] giây ↑ ↓ 🗑   │ ← MỚI
│        │ ảnh  │       (hiện trọn ảnh, không cắt)                              │
│        └──────┘                                                              │
│ ───────────────────────────────────────────────────────────────────────────  │
│ ☑ Bật  ▶ Video YouTube  [ https://youtu.be/AbC123xyz_- ]  [ 30 ] giây ↑ ↓ 🗑 │ ← MỚI
│        Luôn tắt tiếng · video dài hơn số giây thì cắt, ngắn hơn thì lặp       │
│        (link sai → báo đỏ ngay dưới ô)                                       │
│ ───────────────────────────────────────────────────────────────────────────  │
│ ☑ Bật  Thực đơn (giá, hết hàng tự cập nhật)            [ 15 ] giây ↑ ↓ 🗑   │
│ ☐ Bật  QR tải App / tích điểm                          [ 10 ] giây ↑ ↓ 🗑   │
│ ───────────────────────────────────────────────────────────────────────────  │
│ + Thực đơn  + Giờ vàng  + QR App  + Chữ    [ + Ảnh ]  [ + Video ]    ← MỚI    │
│                                                                              │
│ [ Lưu ]                          (thanh "Có thay đổi chưa lưu" như cũ)        │
└──────────────────────────────────────────────────────────────────────────────┘
```
- Bấm **+ Ảnh** → chọn tệp → máy thu nhỏ (cạnh dài ≤ 1.280, WebP, ≤ 200 KB — cùng cách ảnh món) → tải lên → dòng mới hiện ngay ở cuối, **chưa có hiệu lực cho tới khi bấm Lưu** (như mọi thay đổi khác của thẻ này).
- Bấm **+ Video** → dòng mới có ô dán link; link phải là YouTube (youtube.com, youtu.be, m.youtube.com, shorts / embed / watch).
- Xoá dòng ảnh rồi **Lưu** thành công → máy cũng xoá luôn ảnh trong kho (tránh rác). "Bỏ thay đổi" thì không xoá gì.

### 1b. Màn khách lúc rảnh (máy tính bảng) — ngang 1.280 × 720
```
 TRANG ẢNH                                 TRANG VIDEO
┌──────────────────────────────────┐      ┌──────────────────────────────────┐
│ nền tối                           │      │ ┌──────────────────────────────┐ │
│    ┌────────────────────────┐    │      │ │                              │ │
│    │                        │    │      │ │   khung YouTube 16:9         │ │
│    │   ảnh quán tải lên     │    │      │ │   (tự chạy, TẮT TIẾNG,       │ │
│    │   (hiện TRỌN, không    │    │      │ │    không nút điều khiển)     │ │
│    │    cắt chữ trên ảnh)   │    │      │ │                              │ │
│    └────────────────────────┘    │      │ └──────────────────────────────┘ │
└──────────────────────────────────┘      └──────────────────────────────────┘
 Dọc 720 × 1.280: ảnh / khung video thu vừa chiều ngang, nền tối còn lại ở trên và dưới.
```

### 1c. Vòng xoay mẫu (chủ quán tự xếp, đây chỉ là ví dụ)
```
Thực đơn Trà (15s) → Ảnh khai trương (10s) → Thực đơn Nước ép (15s) → Video quảng cáo (30s) → Giờ vàng* (10s) → QR App (10s) → quay lại đầu
 * Giờ vàng chỉ chen vào khi đang chạy (như cũ).   Quầy bấm thu tiền → màn khách ngừng vòng xoay, hiện QR; thu xong 8 giây "Cảm ơn" → về rảnh, **bắt đầu lại từ trang đầu** (như hôm nay).
```

## 2. Câu hỏi cho chủ quán (mỗi câu kèm đề xuất — chỉ cần trả lời "đồng ý" hoặc nói khác)
1. **Xen kẽ thế nào?** Đề xuất: mỗi ảnh / video là **một dòng trong cùng danh sách** với Thực đơn / Giờ vàng, chủ quán tự xếp bằng ↑ ↓ (thêm mới rơi xuống cuối). Cách khác: gom hết ảnh / video thành MỘT khối chạy sau cùng — ít linh hoạt hơn, mình không chọn.
2. **Video thế nào?** Đề xuất: link YouTube, **luôn tắt tiếng**, số giây do chủ quán đặt (3–120 giây, như các trang khác); hết giờ thì sang trang kế dù video chưa xong. "Chờ video chạy hết mới sang trang" và "bật tiếng" **để sau**: trình duyệt máy tính bảng chặn tiếng tự phát (phải có người chạm màn mỗi lần mở lại trang), và chờ hết video phải nạp thêm công cụ của YouTube. Nếu chủ quán muốn có công tắc "Có tiếng" ngay đợt này, nói mình thêm (~15 dòng, nhưng có thể vẫn câm cho tới khi ai đó chạm màn).
3. **Ảnh hiện thế nào?** Đề xuất: **hiện trọn ảnh** trên nền tối (ảnh quảng cáo có chữ không bị cắt mất). Cách khác: phủ kín màn, ảnh lệch tỉ lệ thì bị cắt viền.
4. **Ai được làm gì?** Đề xuất: **tải / xoá ảnh CHỈ chủ quán** (giống mọi ảnh khác của quán: ảnh món, ảnh thẻ); quản lý vẫn bật / tắt, xếp, đổi giây, đổi link video. Tối đa **20 ảnh + video** trong danh sách (giữ nguyên tối đa 12 trang loại cũ).

## 3. Phương án A / B — chọn ít dòng nhất vẫn đạt
| Phần | A (chọn) | B (loại) | Vì sao |
|---|---|---|---|
| Chỗ lưu ảnh | Dùng lại bảng `pos_anh_the_them` (bước 074, không CHECK loại, đã nằm ngoài tệp Excel `backup.js:218`) với loại mới `mk`; chỉ thêm một dòng vào bảng `LOAI` của `utils/anhThe.js:23–30` + tên nhật ký `anhThe.js:33`. Luật nhận ảnh (chỉ chủ quán, kiểm kiểu THẬT theo byte, ≤ 200 KB → 413, nhật ký, GET công khai có phiên bản, cache) **dùng nguyên** `anhThe.gan` (`anhThe.js:49–83`). ~10 dòng, **0 bước nâng cấp CSDL** | Bảng riêng `pos_man_khach_muc` + bước 089 + thêm vào danh sách sao lưu + route riêng (~+80 dòng) | Phiếu cho phép "có thể đổi cấu trúc" nhưng không cần |
| Danh sách | Mở rộng chính `man_khach_trang` (thêm loại `video`, dùng lại loại `anh` đã có tên ở `manKhach.js:33`) — một nguồn, một thứ tự | Bảng danh sách phát riêng + khối "danh sách phát" trong danh sách trang | Hai nơi sắp thứ tự là hai nguồn sự thật |
| Video | Link YouTube. Máy chủ **rút mã video 11 ký tự** từ link (dùng lại `linkYoutube`, `thongTinMon.js:25`, chỉ thêm vào `module.exports` ở `:82`); `noiDung` chỉ trả **mã**, màn khách tự dựng `https://www.youtube-nocookie.com/embed/<mã>?autoplay=1&mute=1&controls=0&playsinline=1&loop=1&playlist=<mã>&rel=0` — màn không nhận link thô nên không thể bị gài địa chỉ lạ | Tệp video tải lên máy chủ | Thân yêu cầu JSON tối đa 5 MB (`index.js:83`); ảnh đã lưu dạng base64 trong **một hàng Turso** (`anhThe.js:60`) — video vài MB làm Render chậm và kho phình; chủ quán đã dặn "không làm chậm máy chủ Render" |
| Đọc mục phát | `noiDung` thêm MỘT truy vấn đọc cột nhỏ (`ma`, `phien_ban`) của loại `mk` rồi ghép; mục có ảnh đã bị xoá thì **bỏ qua** (không lỗi, không hiện khung trống) | Nhúng byte ảnh vào JSON | Giữ nhẹ — như `kemAnh` (`anhThe.js:86–92`) |

## 4. Việc sẽ làm, theo file (ước ~290 dòng code + bài thử ~250 — dưới ngân sách "Vừa ~500" cho phần code)
**Máy chủ (~85 dòng)**
- `server/utils/danhSachPhat.js` **MỚI** (~45 dòng, hàm thuần, có bài thử): `maYoutube(link)` (watch?v= / youtu.be / shorts / embed / live → mã 11 ký tự `[A-Za-z0-9_-]` hoặc null, đi qua `linkYoutube` trước), `kiemMuc(t)` (kiểm một dòng ảnh / video). Dùng ở **hai chỗ** (kiểm lúc lưu + dựng lúc đọc) nên đúng luật "một quy tắc — một hàm" mà không nhồi thêm vào `manKhach.js` (đang 371 dòng).
- `server/utils/manKhach.js`: `LOAI_TRANG` thêm `video` (`:33`); thay luật "ảnh BẬT → từ chối" (`:348`) bằng `kiemMuc`; đổi trần: **≤ 12 trang loại cũ** (giữ nguyên số, `:26`) **và ≤ 20 mục ảnh / video** (hằng số mới có tên); `noiDung` (`:356–367`) thêm `anh` (đường dẫn) cho dòng ảnh và `video` (mã) cho dòng video.
- `server/utils/anhThe.js`: thêm loại `mk` (`goc '/api/pos/man-khach/muc'`, `tien '/muc'`, `bang BANG_THEM`; `tim` nhận số của một ảnh đã có **hoặc** chữ `moi` = máy chủ cấp số kế tiếp), tên nhật ký `Màn khách › Danh sách phát`, và thêm `ma` vào phản hồi PUT (`:63`, chỉ THÊM trường).
- `server/routes/man-khach.js`: một dòng `anhThe.gan(router, 'mk', …)` — GET ảnh công khai nằm cùng router (router này không có cổng chung, từng route tự gắn cổng — `man-khach.js:39–59`).
- `server/utils/thongTinMon.js:82`: thêm `linkYoutube` vào export.

**Quầy (~170 dòng)**
- `client/src/pages/CaiDat/ManKhach.jsx`: hai nút **+ Ảnh / + Video**, dòng ảnh (hình nhỏ + Đổi ảnh), dòng video (ô link, báo đỏ dưới ô), xoá ảnh trong kho sau khi Lưu thành công. **Chỗ dễ hỏng âm thầm (K4):** `luu()` đang chỉ chép `loai · bat · giay · tieu_de · noi_dung` (`:56`) — nếu không mở rộng, bấm Lưu sẽ **xoá mất mã ảnh / link của mọi dòng ảnh, video** mà không báo lỗi gì. Bài thử phải khoá chỗ này.
- `client/src/utils/api.js`: `manKhachApi.guiAnh / xoaAnh` theo khuôn `anhTheApi` / `guiAnh` (`api.js:460–471`, `:535`); ghi ảnh không phải đường tiền nên không bật tự gửi lại.
- Kho ảnh `Kho/anh.js` **không sửa** (ngoài phạm vi): bộ thu nhỏ ảnh dùng lại bằng cách truyền tuỳ chọn riêng (cạnh 1.280, giữ khung) vào `thuNhoAnh` có sẵn.

**Màn khách (~40 dòng)**
- `chiaTrang.js`: thêm 2 nhánh (`anh` có đường dẫn; `video` có mã) — thiếu thì bỏ qua như Giờ vàng chưa chạy (`chiaTrang.js:18`).
- `TrangRanh.jsx`: vẽ `<img>` (không có ảnh / ảnh lỗi → nền tối trống, hết giờ sang trang kế) và `<iframe>` YouTube (host cố định, `allow="autoplay; encrypted-media"`, `referrerPolicy`, `title`); vòng hẹn giờ `TrangRanh.jsx:30–38` **không đổi** (đã tính theo số giây của từng trang, `key={i}` đã đổi khung mỗi lần chuyển trang).
- `manKhach.css`: lớp `.mk-trang-phu` (sát mép, không đệm 2,5 rem), ảnh `object-fit: contain`, khung video `aspect-ratio: 16/9` — chỉ dùng màu có sẵn.
- `client/dist/`: build lại (P1).

**Không đổi:** `ManThu.jsx`, `ManChonVoucher.jsx`, `MaGhep.jsx`, mọi đường thu tiền / giữ voucher, `ban_mau_pos/`, hợp đồng `/api/kh` (màn khách không nằm trong cổng này), `HOP_DONG_API_KH.md`.

## 5. Mục tiêu của phiếu → ca thử (bài mới `cong_cu/thu_MANKHACH2a.js`)
Phiếu ghi **Mục tiêu 1–4**, không có mục "Nghiệm thu" riêng; mình ánh xạ từng mục tiêu:

| Mục tiêu | Ca thử (đỏ trên bản chưa vá) |
|---|---|
| **1. Cài đặt: thêm / xoá / xếp / giây / bật tắt ảnh + video** | A1 lưu danh sách có xen ảnh, video → 200 và `noiDung` trả ĐÚNG thứ tự xen kẽ, đúng số giây, tắt thì bỏ · A2 tải ảnh: **chỉ chủ quán** (nhân viên 403, không đăng nhập 401), kiểu THẬT theo byte (tệp `.exe` đặt tên `.jpg`, SVG, HTML → 400), > 200 KB → 413, `moi` cấp số mới, ghi đè đúng số cũ, xoá → 200 lặp lại được, có dòng nhật ký · A3 link video: watch / youtu.be / shorts / embed → đúng mã; Vimeo, `javascript:`, `youtube.com.evil.com`, có cổng / userinfo, mã sai độ dài → 400 `CAI_DAT_KHONG_HOP_LE` và **không ghi khoá nào** · A4 giao diện: `luu()` giữ nguyên `ma` / `anh` / `link` (đột biến "bỏ trường" phải ĐỎ), nút + Ảnh / + Video, báo đỏ dưới ô link sai |
| **2. Lúc rảnh xoay vòng trang thực đơn + mục phát** | B1 `chiaTrang` dựng thật bằng esbuild: xen kẽ đúng thứ tự, nhóm thực đơn không bị trộn · B2 `TrangRanh` vẽ thật: `<img src>` đúng đường dẫn có phiên bản; iframe có host `youtube-nocookie.com`, đúng mã, **có `mute=1`** · B3 mục ảnh mà ảnh đã bị xoá → bị bỏ qua, danh sách vẫn chạy · B4 màn khách đọc ảnh bằng đường dẫn công khai: đúng phiên bản → byte ảnh + `nosniff` + cache; sai phiên bản → 404 |
| **3. Lúc đang thu tiền màn khách KHÔNG đổi** | C1 dựng `ManChay` thật với `che_do: 'thu'` / `'cam_on'` / `'chon_voucher'` → **không có `<iframe>` / `<img>` của danh sách phát** · C2 bài cũ `thu_MANKHACH1.js` (ghép máy, thu, cảm ơn) và `thu_MANKHACHMENU1.js` S5 vẫn xanh nguyên · C3 phiên thu / đơn / ví / điểm không đổi một dòng sau mọi thao tác ảnh / video (đếm bảng trước – sau) |
| **4. Không phát tiếng tự động** | D1 URL iframe LUÔN có `mute=1` — đột biến xoá `mute=1` phải bị bắt · D2 `noiDung` không có trường "tiếng" nào (máy chủ không có chỗ để bật tiếng) |

**Luồng hợp lệ phải KHÔNG bị chặn (K5):** danh sách cũ (menu / Giờ vàng / QR App / Chữ) lưu như trước · đúng 12 trang loại cũ vẫn lưu được, 13 vẫn bị chặn (`thu_MANKHACH1.js` D2 giữ nguyên, vì mình **đếm riêng** trang cũ và mục ảnh / video — không phải sửa bài cũ) · dòng `{loai:'anh', bat:false, giay:8}` không kèm mã (bài cũ D1 `:243`) vẫn lưu được · dòng `{loai:'anh', bat:true}` không kèm mã vẫn bị chặn (bài cũ D2 `:252`, nay đúng lý do khác) · 20 mục ảnh / video lưu được, 21 bị chặn · số giây biên 3 và 120 · máy chủ khởi động lại không mất ảnh (nằm trong CSDL, không nằm đĩa) · hai ảnh trùng nội dung vẫn là hai dòng.
**Bài cũ có thể bị đụng:** `thu_MANKHACH1.js` (D1, D2, D5), `thu_MANKHACHMENU1.js` (S5), `thu_QUET2b.js` (dò chữ trong `CaiDat/ManKhach.jsx`), các bài `thu_ANHTHE1.js` / `thu_ANHMON*.js` (vì `anhThe.js` thêm trường `ma` ở phản hồi). Mình **chạy từng bài trên bản chưa vá** trước, ghi bài nào xanh nguyên; bài nào buộc phải sửa thì báo chủ quán thêm mục `## Bài thử cũ sửa` vào phiếu, không tự lách.

**Đột biến (viec/MANKHACH-2a/dot_bien.py)** — mỗi chỗ vá hai loại: `BV-` (gỡ vá) và `VS-` (vá sai): bỏ cổng chủ quán · nhận kiểu theo Content-Type thay vì byte · nới trần 12 → gộp chung 32 · mất `mute=1` · nhận link thô thay vì mã · chỉ kiểm `youtube.com` mà bỏ `youtu.be` · `luu()` làm rơi `ma` / `link` · dòng ảnh mất ảnh vẫn được phát · cho `bat:true` không kèm mã · xoá ảnh trong kho khi chưa Lưu.

## 6. Việc ngoài phạm vi / để sau (không làm, ghi Phát hiện nếu gặp)
- Chờ video chạy hết · bật tiếng · phát tệp video tải lên · thư viện ảnh dùng lại giữa các nơi · thu nhỏ ảnh ở máy chủ.
- `ban_mau_pos/` không động tới (Cấm). Màn khách lúc thu tiền không động tới (MANKHACH-2b).

## 7. Soát bảo mật (phiếu: có) — đã dự trù
Điểm nóng: tải tệp lên (chỉ chủ quán, kiểm kiểu theo byte, trần cỡ, GET công khai chỉ trả byte + `nosniff`) · chỗ chèn link vào iframe (chỉ nhận **mã 11 ký tự** đã kiểm, host cố định) · khách A / khách B không liên quan vì màn khách không chứa dữ liệu khách. Chạy `/soat-bao-mat` ở bước 8b sau khi code xong.

## 8. CHƯA KIỂM (dự báo — nói thẳng từ bây giờ)
- **Video YouTube thật trên máy tính bảng thật:** môi trường làm việc của mình không với tới `youtube.com`, nên mình chỉ kiểm được URL dựng ra và khung iframe, **không kiểm được video có chạy**, có bị YouTube từ chối nhúng (một số video chủ kênh tắt nhúng) hay có quảng cáo hiện không. Chủ quán thử tay (3 thao tác sẽ ghi ở báo cáo cuối).
- Chụp màn hình bằng Chromium: ảnh thì chụp được; khung video chỉ chụp được khung trống.
- Hai lần "+ Ảnh" bấm cùng lúc từ HAI trình duyệt khác nhau có thể cấp trùng số (máy chủ cấp `moi` = số kế tiếp, không khoá chống đua) → ảnh sau ghi đè ảnh trước. Chỉ chủ quán tải được, nút bị khoá trong lúc đang tải ở MỘT trình duyệt; mình coi là rủi ro thấp và ghi ở đây thay vì thêm khoá.

## 9. Soát kế hoạch bằng agent phụ
Chưa gọi: phiếu dặn dừng chờ duyệt ngay sau khi viết kế hoạch; chủ quán duyệt xong, trước khi viết code mình tự rà lại bốn câu (ra ngoài phạm vi? có cách ngắn hơn? ca nghiệm thu nào chưa có bài thử? đường song song nào sót?). Các chỗ mình đã tự rà: `grep man_khach_trang` → 4 chỗ (`manKhach.js:341, 357–358`, `ManKhach.jsx:32, 57`) đều có trong kế hoạch; `grep anhThe.gan` → 6 nơi gọi (`goi-nap.js:97`, `rewards.js:172`, `products.js:557–558`, `tiers.js:168`, `gift-card.js:161`), chỉ thêm trường nên không đổi hành vi; `grep TOI_DA_TRANG|LOAI_TRANG|GIAY_TOI` → chỉ `manKhach.js` và `kiemCaiDat.js` (giây 3–120 giữ nguyên, hai bên khớp).
