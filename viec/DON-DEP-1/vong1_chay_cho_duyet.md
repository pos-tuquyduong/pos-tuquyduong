# Vòng sửa 1 — phần CHỜ DUYỆT (cần `cong_cu/gia_lap/chay.js` ghi ĐÚNG TÊN trong `## Phạm vi`)

Người gác chặn sửa `cong_cu/gia_lap/chay.js` (file luật) khi Phạm vi chưa ghi đúng tên. Máy KHÔNG áp phần này. Khi chat thêm dòng
`- cong_cu/gia_lap/chay.js` vào Phạm vi: chạy `python3 viec/DON-DEP-1/vong1_chay_cho_duyet.py` ở gốc kho (sửa đúng 2 chỗ, mỗi chỗ phải khớp 1 lần),
rồi thêm hai ca dưới vào `cong_cu/thu_DONDEP1.js` phần [H] (ca ĐỎ trên `chay.js` hiện tại — đã thử), và một đột biến cho mỗi ca.

Sửa trong `chay.js` (soát độc lập vòng 1, lỗi 5 / 7 / đơn giản):
1. `khoTamTrongKhoThat`: `--may-chu` đứng cuối thiếu giá trị → `thamSo` trả undefined → `path.resolve(undefined)` ném thoát 1 kèm stack
   (trước khoá rơi vào `sap()` thoát 2). Dùng `thamSo('--may-chu', '') || path.join(GOC, 'server')`. Cùng chỗ: điều kiện "bằng / bên trong" gọn lại
   `(tam + path.sep).startsWith(kho + path.sep)` (cả hai đã realpath; bỏ `path.relative`, `..`, `isAbsolute`, `new Set`).
2. `--kho` đã có `kho.db` (liên kết về `data/pos_thu.db`; thư mục `--kho` nằm ngoài data/ nên phép trong/bằng lọt) → TỪ CHỐI thoát 3.
   Kho của cha luôn là thư mục MỚI, rỗng, nên không chặn oan luồng hợp lệ.
(Chú thích đầu file: thêm một dòng nhắc khoá — sửa bằng tay, script không đụng.)

Ca thử thêm (ĐỎ trên `chay.js` hiện tại: H8 thoát 1 kèm `node:internal/errors`; H13 thoát 2 "SẬP — Cannot find module 'dotenv'" = chạy tiếp qua khoá):
```js
  const h8 = await chay([path.join(glChep, 'chay.js'), '--cau-hinh', cauHinh, '--chi-kiem-an-toan', '--may-chu'], 60000, moiTruong(''));
  k('H8 --may-chu đứng cuối, THIẾU giá trị → khoá không ném lỗi thô; phép an toàn vẫn qua', h8.status === 0 && !/ERR_INVALID_ARG_TYPE/.test(h8.ra), `thoát ${h8.status}`);
  // H13: sau h7 — kho.db CÓ SẴN trong --kho là liên kết về data/pos_thu.db (cần may/data/pos_thu.db có nội dung 'kho that')
  const khoCoDb = fs.mkdtempSync(path.join(os.tmpdir(), 'gia_lap_'));
  fs.writeFileSync(path.join(cay, 'may', 'data', 'pos_thu.db'), 'kho that');
  fs.symlinkSync(path.join(cay, 'may', 'data', 'pos_thu.db'), path.join(khoCoDb, 'kho.db'));
  const h13 = await chayKho(khoCoDb);
  k('H13 --kho đã có kho.db → TỪ CHỐI, thoát 3; kho thật không bị chạm', h13.status === 3 && /TỪ CHỐI chạy — --kho đã có kho\.db/.test(h13.ra)
    && fs.readFileSync(path.join(cay, 'may', 'data', 'pos_thu.db'), 'utf8') === 'kho that', `thoát ${h13.status}`);
  fs.rmSync(khoCoDb, { recursive: true, force: true });
```
Đột biến gợi ý: `BV-bo-kiem-kho-db-co-san` (bỏ dòng kiểm lstat, bắt bởi H13), `VS-may-chu-thieu-gia-tri-nem-loi` (bỏ `|| path.join(GOC, 'server')`, bắt bởi H8).
