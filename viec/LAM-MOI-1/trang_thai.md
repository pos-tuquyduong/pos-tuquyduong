# LAM-MOI-1 — trạng thái

## Bước 1 — đối chiếu bản chụp
Nhánh `viec/LAM-MOI-1`, cây sạch. HEAD = FETCH_HEAD = `f95a506` (đã đủ commit của origin, không kéo).
```
f95a506 PHIEU: LAM-MOI-1 — man Ban hang tu lam moi mon con / het (chat ban 47)
872e600 Merge pull request #171 from pos-tuquyduong/viec/TB-XEP-1
ffcea10 Merge pull request #173 from pos-tuquyduong/viec/KHO-CHAM-1
```

## Nhật ký
- Model phiên: sonnet (claude-sonnet-5-5).
- Agent soát kế hoạch (chỉ đọc) nêu: (1) thiếu đăng ký `chayBaiThat` vào `kiem_tra_truoc_khi_giao.js` → đã thêm; (2) đường (c) `hoanTat` không qua chốt chống chồng → thêm `luotSp` + `conHan` ở `napSanPham`; (3) `thu_VOUCHER2` Q14c dựng BanHangMoi thật, không có `document` → hook chịu thiếu `document`/`window.addEventListener` (xanh trong `npm test`); (4) `viec/BAN-THU-1/dot_bien.py` dò chuỗi `NHIP_DOC_MS`/`setInterval(doc…` trong BanKhongKiemKho.jsx → sẽ LẠC nếu chạy lại, file cũ ngoài Phạm vi (xem Phát hiện).
- Bài thử treo: bản đầu `toiNhip` đợi kết quả nhịp → đột biến `BV-bo-chan-goi-chong` làm bài treo, Node thoát 0 không dòng tổng, `dot_bien.py` ghi SỐNG oan. Sửa: bài không đợi nhịp + tự báo hỏng nếu chạy không tới cuối (thoát 3); `dot_bien.py` coi "thoát 0 không dòng tổng" là LẠC.
- Kho nông (shallow): `thu_BH2`, `thu_SAOLUUDEM1`, `thu_NDAPI1` đỏ vì thiếu lịch sử git (không liên quan việc) → `git fetch --unshallow origin viec/LAM-MOI-1` (chỉ tải lịch sử) rồi xanh.

## Bảng chỗ vá → đột biến (`python3 viec/LAM-MOI-1/dot_bien.py` → 32/32 BẮT · SỐNG 0 · LẠC 0 · HỎNG 0; đối chứng 34 đạt)
| Chỗ vá | Đột biến |
|---|---|
| hook: bỏ qua khi tab ẩn | VS-bo-kiem-tab-an |
| hook: đang tải bỏ lượt | BV-bo-chan-goi-chong · VS-ket-co-dang-tai |
| hook: nghe visibilitychange / focus | BV-bo-nghe-visibilitychange · BV-bo-nghe-focus |
| hook: nhịp 60 000 ms một hằng số, truyền được | VS-nhip-sai · VS-nhip-bo-doi-so · VS-hang-so-nhip-sai |
| hook: dọn khi rời màn / đổi hàm | BV-bo-don-nhip · VS-quen-go-visibilitychange · VS-quen-go-focus · VS-khong-dung-lai-khi-doi-ham |
| napDanhSach: so nội dung | VS-luon-coi-la-doi · VS-so-theo-so-luong-mon · VS-mac-dinh-luon-het-han |
| napDanhSach: lỗi ngầm / lần đầu / bản muộn | VS-loi-ngam-van-bao · VS-loi-dau-khong-bao · BV-bo-ban-ve-muon · VS-loi-muon-van-bao |
| dải vàng dùng hook | BV-dai-bo-hook · VS-dai-nhip-rieng |
| BanHangMoi: gắn hook, một nhịp cho món + Flash | BV-bm-bo-hook · VS-bm-thieu-flash · VS-bm-lam-moi-co-bao-loi · VS-bm-flash-nhip-rieng |
| BanHangMoi: napSanPham so nội dung / lượt / không đụng giỏ | BV-bm-khong-datsp · VS-bm-luon-set-lai · BV-bm-bo-luot · VS-bm-lam-moi-xoa-gio |
| BanHangMoi: lần đầu báo lỗi, đơn xong làm mới ngầm | VS-bm-lan-dau-ngam · VS-bm-hoan-tat-khong-lam-moi-ngam · BV-bm-hoan-tat-khong-lam-moi |

Tên đột biến (đủ 32): VS-bo-kiem-tab-an, BV-bo-chan-goi-chong, BV-bo-nghe-visibilitychange, BV-bo-nghe-focus, VS-nhip-sai, VS-nhip-bo-doi-so, VS-hang-so-nhip-sai, BV-bo-don-nhip, VS-quen-go-visibilitychange, VS-quen-go-focus, VS-khong-dung-lai-khi-doi-ham, VS-ket-co-dang-tai, VS-luon-coi-la-doi, VS-so-theo-so-luong-mon, VS-loi-ngam-van-bao, VS-loi-dau-khong-bao, BV-bo-ban-ve-muon, VS-loi-muon-van-bao, VS-mac-dinh-luon-het-han, BV-dai-bo-hook, VS-dai-nhip-rieng, BV-bm-bo-hook, VS-bm-thieu-flash, VS-bm-lam-moi-co-bao-loi, VS-bm-flash-nhip-rieng, BV-bm-khong-datsp, VS-bm-luon-set-lai, BV-bm-bo-luot, VS-bm-lam-moi-xoa-gio, VS-bm-lan-dau-ngam, VS-bm-hoan-tat-khong-lam-moi-ngam, BV-bm-hoan-tat-khong-lam-moi.

## Kết quả kiểm
- `node cong_cu/thu_LAMMOI1.js`: gốc 3 đạt · 22 hỏng (ĐỎ); đã vá 34 đạt · 0 hỏng.
- `npm test`: PASS 187 · FAIL 0 · CẢNH BÁO 1 (cảnh báo có sẵn từ trước). `npm test -- --day-du`: PASS 191 · FAIL 0. Build dist: `index-B_oSbd_j.js`.

## Phát hiện (ngoài phạm vi, không sửa)
- `viec/BAN-THU-1/dot_bien.py` (việc cũ) dò chuỗi `NHIP_DOC_MS` / `setInterval(doc, NHIP_DOC_MS)` / `.catch((e) => console.warn(…` trong `BanKhongKiemKho.jsx`: sau LAM-MOI-1 các đột biến VS-bo-doc-lai, VS-nhip-sai, VS-loi-xoa-trang-thai, VS-loi-ve-tat sẽ báo HỎNG nếu ai chạy lại. Bộ kiểm (`npm test`) không chạy các file `viec/*/dot_bien.py` cũ nên không đỏ; cần chủ quán / chat soát quyết có cập nhật neo không.
- App KH (tuquyduong.com) màn Menu có cùng lỗi — phiếu đã dặn chat POS gửi thư riêng; không làm ở đây.
- Màn Kho (`Kho/index.jsx`) có hai chỗ dùng `useCongTac` (dải + thẻ): khi quay lại tab đọc `/settings` hai lần (như nhịp cũ, mỗi nơi một vòng). Chấp nhận được; gộp một lần đọc là việc riêng.
