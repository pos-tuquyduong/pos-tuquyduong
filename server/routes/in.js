/**
 * P17 — cửa hàng đợi in, gắn ở /api/pos/in. Route chỉ nhận yêu cầu, kiểm quyền, gọi hàm (quy tắc ở utils/hangDoiIn.js).
 * Ba loại người gọi, ba loại xác thực — không route nào "tạm mở" ngoài tệp trạm công khai:
 *   - trạm in (`Authorization: Tram <khoá>`): /may/nhan · /may/xong/:id — CHỈ hai cửa này; vé nhân viên không mở được.
 *   - nhân viên (vé quầy): /tom-tat · /lenh · /thu (IN-THU-1: in thử, không đơn) · /lenh/:id/in-lai · /in-tay · /tam-dung-app — ai bán hàng cũng in lại / tạm dừng được (B4, B4b).
 *   - chủ quán (vé quầy, owner; tạo / thu hồi khoá thêm PIN chủ quán): /tram · /tram/khoa · /tram/khoa/thu-hoi · /bo-cai.
 *   - công khai: /tep/:ten — tệp chương trình trạm (không bí mật) cho bộ cài tải về.
 */
const express = require('express');
const fs = require('fs');
const net = require('net');
const path = require('path');
const { authenticate } = require('../middleware/auth');
const { laLoiBan } = require('../database');
const { chiChuHoac, xacNhanPin } = require('../utils/quyenThem');   // QUYEN-THEM-1: chủ quán hoặc quản lý được trao qt_may_in (PIN duyệt của mình)
const { ipKhach } = require('../utils/ipKhach');
const H = require('../utils/hangDoiIn');
const K = require('../utils/khoaTramIn');
const nk = require('../utils/nhatKyCaiDat');
const { phienNay } = require('../ban_that/phien');
const { voiKho } = require('../ban_that/nguCanh');

const router = express.Router();
const THU_MUC_TRAM = path.join(__dirname, '..', '..', 'tram_in');
const TEP_TRAM = ['tram_in.js', 've.js', 'may_in.js', 'tim_may.js', 'khay.ps1'];   // bộ cài tải đúng các tệp này (tram_in/cai_tram_in.cmd)
const BO_CAI = 'cai_tram_in.cmd';

const loiTra = (res, [ma, code, error]) => res.status(ma).json({ error, code });
const lam = (fn) => async (req, res) => {
  try { await fn(req, res); } catch (e) {
    if (laLoiBan(e)) return res.status(409).json({ error: 'Máy chủ đang bận — bấm lại sau giây lát', code: 'KHO_BAN' });
    console.error('In P17:', e.message);
    return res.status(500).json({ error: 'Lỗi máy chủ, thử lại sau', code: 'LOI_MAY_CHU' });
  }
};
const nguoi = (req) => String(req.user.display_name || req.user.username || '').slice(0, 60);
const soId = (v) => (/^[1-9]\d{0,14}$/.test(String(v)) && Number.isSafeInteger(Number(v)) ? Number(v) : null);
// Nhật ký Cài đặt: chế độ + địa chỉ máy; băm khoá trạm là bí mật (chỉ "đã đổi" / "đã xoá"). MAC máy trạm tự học — không theo dõi.
const NK_TRAM = { cua: 'tram_in', man: 'In bill & tem › Trạm in',
  chup: (tx) => nk.chupDong(tx, "SELECT 'tram' AS _id, 'Trạm in' AS _ten, t.che_do, t.ip, t.ma_bam FROM (SELECT 1) LEFT JOIN pos_tram_in t ON t.id = 1") };   // LEFT JOIN: tạo khoá lần đầu (chưa có dòng) vẫn ra mục ma_bam "đã đổi", không thành "thêm mới" mất mục bí mật
const chiChuQuan = chiChuHoac('qt_may_in', 'Chỉ chủ quán cài đặt trạm in');
async function quaPin(req, res) {
  const sai = await xacNhanPin(req.user, req.body?.pin);
  if (!sai) return true;
  res.status(sai[0]).json({ error: sai[2], code: sai[1] });
  return false;
}

// ── Trạm in ───────────────────────────────────────────────────────────────
async function xacThucTram(req, res, next) {
  try {
    const ip = ipKhach(req);
    if (K.dangBiChan(ip)) return res.status(429).json({ error: 'Sai khoá trạm quá nhiều lần — thử lại sau', code: 'QUA_NHIEU_LAN' });
    const m = /^Tram (\S{1,200})$/.exec(String(req.headers.authorization || ''));
    if (!m || !(await K.khoaDung(m[1]))) {
      K.ghiSai(ip);
      return res.status(401).json({ error: 'Khoá trạm in sai hoặc đã thu hồi', code: 'KHOA_TRAM_SAI' });
    }
    return next();
  } catch (e) {
    console.error('In P17 xác thực trạm:', e.message);
    return res.status(500).json({ error: 'Lỗi máy chủ, thử lại sau', code: 'LOI_MAY_CHU' });
  }
}
// BAN-THAT-1: đang test thì trạm lấy lệnh của kho THẬT trước (đơn App), hết mới tới lệnh của bản sao — số lệnh test mang SO_TEST để báo kết quả về đúng kho.
const SO_TEST = 10 ** 12;
const khoCuaLenh = () => { const p = phienNay(); return p?.trang_thai === 'san_sang' ? p.kho : null; };
router.post('/may/nhan', xacThucTram, lam(async (req, res) => {
  const nhan = () => H.tramNhan(req.body?.may, req.body?.dia_chi, req.body?.ho_tro);
  let kq = await nhan();
  const kho = kq.lenh ? null : khoCuaLenh();
  if (kho) {
    const thu = await voiKho(kho, nhan);
    if (thu.lenh) kq = { ...kq, lenh: { ...thu.lenh, id: thu.lenh.id + SO_TEST } };
  }
  res.json({ success: true, ...kq });
}));
router.post('/may/xong/:id', xacThucTram, lam(async (req, res) => {
  const id = soId(req.params.id);
  const ok = req.body?.ok === true;
  const kho = id > SO_TEST ? khoCuaLenh() : null;
  if (id > SO_TEST && !kho) return res.json({ success: true });   // tờ thử in xong sau khi đã tắt test
  const xong = () => H.tramXong(kho ? id - SO_TEST : id, ok, req.body?.ma_loi);
  if (!id || !(await (kho ? voiKho(kho, xong) : xong()))) return res.status(409).json({ error: 'Lệnh không còn đang in', code: 'LENH_KHONG_DANG_IN' });
  return res.json({ success: true });
}));

// ── Tệp trạm công khai ────────────────────────────────────────────────────
router.get('/tep/:ten', (req, res) => {
  if (!TEP_TRAM.includes(req.params.ten)) return res.status(404).json({ error: 'Không có tệp này', code: 'KHONG_TIM_THAY' });
  res.type('text/plain; charset=utf-8');
  return res.send(fs.readFileSync(path.join(THU_MUC_TRAM, req.params.ten), 'utf8'));
});

// ── Nhân viên ─────────────────────────────────────────────────────────────
// GET-ghi: tomTat / danhSach (utils/hangDoiIn.js) xếp đơn App đã trả vào hàng đợi và chuyển lệnh "đang in" quá giờ thành LỖI — hàng đợi
// tính lười theo lượt hỏi (Render ngủ khi không ai dùng, không có hẹn giờ). Mọi câu ghi có điều kiện, gọi lại bao nhiêu lần cũng không nhân đôi.
router.get('/tom-tat', authenticate, lam(async (req, res) => res.json({ success: true, ...(await H.tomTat()) })));
router.get('/lenh', authenticate, lam(async (req, res) => { const tom_tat = await H.tomTat(); res.json({ success: true, lenh: await H.danhSach(), tom_tat }); }));
router.post('/lenh', authenticate, lam(async (req, res) => {
  if (!(await H.docTram()).ma_bam) return res.status(409).json({ error: 'Chưa bật trạm in — in qua trình duyệt', code: 'TRAM_CHUA_BAT' });
  const id = soId(req.body?.order_id);
  if (!id) return res.status(400).json({ error: 'Thiếu mã đơn', code: 'DU_LIEU_KHONG_HOP_LE' });
  const b = req.body;
  const kq = await H.quayGuiIn(id, { loai: b.loai, soLien: b.so_lien, tem: b.tem, inLai: b.in_lai === true }, nguoi(req));
  return kq.loi ? loiTra(res, kq.loi) : res.json({ success: true, ids: kq.ids });
}));
// IN-THU-1: "In thử <loại>" — cùng cổng với mọi cửa nhân viên của màn Trạm in; lệnh thử không đơn, không tiền (utils/hangDoiIn.js quayGuiThu).
// TRAM-GON-1: "Học lại khổ tem" đi cửa này với loai 'hoc_kho' (máy chủ chỉ nhận khi trạm đã báo hỗ trợ).
router.post('/thu', authenticate, lam(async (req, res) => {
  if (!(await H.docTram()).ma_bam) return res.status(409).json({ error: 'Chưa bật trạm in — in qua trình duyệt', code: 'TRAM_CHUA_BAT' });
  const kq = await H.quayGuiThu(req.body?.loai, nguoi(req), req.body?.cach);   // TRAM-HOC-2: cach tuỳ chọn (danh sách trắng ở hangDoiIn)
  return kq.loi ? loiTra(res, kq.loi) : res.json({ success: true, ids: kq.ids });
}));
router.post('/lenh/:id/in-lai', authenticate, lam(async (req, res) => {
  const id = soId(req.params.id);
  if (!id) return res.status(404).json({ error: 'Không tìm thấy lệnh in', code: 'KHONG_THAY_LENH' });
  const kq = await H.inLaiLenh(id, nguoi(req));
  return kq.loi ? loiTra(res, kq.loi) : res.json({ success: true, ids: kq.ids });
}));
router.post('/in-tay', authenticate, lam(async (req, res) => {
  const id = soId(req.body?.order_id);
  if (!id) return res.status(400).json({ error: 'Thiếu mã đơn', code: 'DU_LIEU_KHONG_HOP_LE' });
  const ds = req.body?.lenh_ids;
  const ids = Array.isArray(ds) ? [...new Set(ds.map(soId))] : [];
  if (!ids.length || ids.length > 50 || ids.some((x) => !x)) return res.status(400).json({ error: 'Chọn đúng các lệnh đã in bằng máy này', code: 'LENH_SAI' });
  return res.json({ success: true, so_lenh: await H.inTay(id, ids, nguoi(req)) });
}));
router.post('/tam-dung-app', authenticate, lam(async (req, res) => {
  if (typeof req.body?.tam_dung !== 'boolean') return res.status(400).json({ error: 'Thiếu tam_dung (true / false)', code: 'DU_LIEU_KHONG_HOP_LE' });
  await H.datTamDungApp(req.body.tam_dung);
  return res.json({ success: true, tam_dung_app: req.body.tam_dung });
}));

// ── Chủ quán ──────────────────────────────────────────────────────────────
router.get('/tram', authenticate, chiChuQuan, lam(async (req, res) => {
  const t = await H.docTram();
  return res.json({ success: true, data: { co_khoa: !!t.ma_bam, tao_luc: t.tao_luc, tao_boi: t.tao_boi, che_do: t.che_do, ip: t.ip, mac: t.mac } });
}));
router.put('/tram', authenticate, chiChuQuan, lam(async (req, res) => {
  const cheDo = Number(req.body?.che_do);
  const ip = req.body?.ip || {};
  if (!H.CHE_DO.includes(cheDo)) return res.status(400).json({ error: 'Chế độ máy là 2 hoặc 3', code: 'CHE_DO_SAI' });
  const sach = {};
  for (const k of Object.values(H.MAY_CUA)) {
    const v = typeof ip[k] === 'string' ? ip[k].trim() : '';
    if (v && !net.isIPv4(v)) return res.status(400).json({ error: `Địa chỉ máy in "${v}" không đúng dạng (ví dụ 192.168.1.87)`, code: 'IP_SAI' });
    if (v) sach[k] = v;
  }
  await nk.ghi(req, NK_TRAM, (tx) => H.luuCauHinh(cheDo, sach, tx));
  return res.json({ success: true });
}));
router.post('/tram/khoa', authenticate, chiChuQuan, lam(async (req, res) => {
  if (!(await quaPin(req, res))) return undefined;
  return res.json({ success: true, khoa: await nk.ghi(req, NK_TRAM, (tx) => K.taoKhoa(req.user.username, tx)) });   // khoá hiện ĐÚNG MỘT lần ở đây
}));
router.post('/tram/khoa/thu-hoi', authenticate, chiChuQuan, lam(async (req, res) => {
  if (!(await quaPin(req, res))) return undefined;
  if (!(await nk.ghi(req, NK_TRAM, (tx) => K.thuHoiKhoa(tx)))) return res.status(404).json({ error: 'Chưa có khoá để thu hồi', code: 'KHONG_TIM_THAY' });
  return res.json({ success: true });
}));
router.get('/bo-cai', authenticate, chiChuQuan, (req, res) => {
  const goc = `${req.protocol}://${req.get('host')}`;
  res.type('application/octet-stream');
  res.set('Content-Disposition', `attachment; filename="${BO_CAI}"`);
  return res.send(fs.readFileSync(path.join(THU_MUC_TRAM, BO_CAI), 'utf8').replace(/\{\{POS\}\}/g, goc));
});

module.exports = router;
