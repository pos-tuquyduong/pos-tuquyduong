/**
 * KHOP-TIEN-1 — GÓI DỮ LIỆU CHO APP KH. Tầng nhanh chạy với `--xuat <thư mục>`: mỗi lần đặt đơn App ghi MỘT file JSON gồm yêu cầu đã gửi, các câu trả lời
 * `/api/kh` THẬT của máy chủ tạm, và số "phải hiện" do trọng tài tính tay. Chat App KH đưa `tra_loi` vào hàm vẽ của App → số hiện ra phải bằng `phai_hien`.
 * Cách dùng + ý nghĩa từng trường: cong_cu/khop/thu_app_kh.md. Không gửi đi đâu — chủ quán chuyển file như mọi thư giữa hai chat.
 *
 *   node cong_cu/khop/chay.js --xuat /tmp/mau_app      (thư mục phải CHƯA có hoặc RỖNG — không ghi đè file cũ)
 */
const fs = require('fs');
const path = require('path');
const { TEN } = require('./so.js');

/** Thư mục xuất: chưa có → tạo; có mà không rỗng → lỗi (không trộn mẫu cũ với mẫu mới). Trả đường dẫn tuyệt đối. */
function chuanBi(thuMuc) {
  const dich = path.resolve(thuMuc);
  if (fs.existsSync(dich) && fs.readdirSync(dich).length) throw new Error(`thư mục xuất ${dich} không rỗng — chọn thư mục mới`);
  fs.mkdirSync(dich, { recursive: true });
  return dich;
}

/** Số phải hiện: mọi đại lượng trọng tài tính được (tên tiếng Việt kèm), lấy từ `m` = mong(...) của so.js. */
function phaiHien(m) {
  const so = {};
  for (const k of Object.keys(TEN)) if (typeof m[k] === 'number') so[k] = { ten: TEN[k], so: m[k] };
  return { ...so, dong: (m.dong || []).map((d) => ({ goc: d.goc, gia_gio_vang: d.gv, gia_dot: d.dot, giam_hang: d.giam_hang, cuoi: d.cuoi })) };
}

/** Ghi một file mẫu. nhan = "D07 App"; kq = kết quả datApp (bao, dat, yeu_cau); kh = câu trả lời đọc thêm (docDon `_kh`); hong = dòng lệch của đơn này. */
function ghi(dich, { nhan, don, kq, kh, m, hong }) {
  const ten = `${nhan.replace(/\s+/g, '_')}.json`;
  const mau = {
    don: { ma: don.ma, mo_ta: don.ten, ma_don_app: kq.ma },
    yeu_cau: kq.yeu_cau,
    tra_loi: { bao_gia: kq.bao, dat: kq.dat, danh_sach_don: kh?.danh_sach ?? null, chi_tiet_don: kh?.chi_tiet ?? null },
    phai_hien: phaiHien(m),
    lech_that: hong,   // dòng lệch máy chủ ↔ trọng tài của chính đơn này (Phát hiện KHOP-TIEN-1) — App vẽ đúng máy chủ thì vẫn lệch trọng tài ở đây
  };
  fs.writeFileSync(path.join(dich, ten), JSON.stringify(mau, null, 2) + '\n');
}

module.exports = { chuanBi, ghi, phaiHien };
