/**
 * KHOP-TIEN-1 / 2a — đọc số của MỘT đơn ở MỌI nơi nó hiện, quy về cùng tên đại lượng để so (so.js). Mỗi nơi: lấy ĐÚNG câu trả lời màn hình đọc, quét
 * bằng bảng của nơi đó trong danh sách trắng (bảng: bang_noi.js, bộ máy quét: danh_sach_trang.js) — mọi lá phải được xếp, lá chưa xếp = HỎNG. Hoá đơn dựng bằng ĐÚNG hàm của quầy
 * (client/src/utils/hoaDon.js dungHoaDon — cùng file trạm in / App nạp). Nơi cộng dồn (báo cáo, ví, điểm) quét HIỆU sau − trước.
 */
const path = require('path');
const { pathToFileURL } = require('url');
const { NOI, quet, khai, hieu, soTien, tuTo, diemTo } = require('./danh_sach_trang.js');
const { CACH_TM } = require('./so.js');

/** Cách trả mà câu chốt TRẢ VỀ cho quầy (tiền mặt / trả TK: /chot · CK tay: /xac-nhan-tay). QR (payos) chốt bằng tiền về — quầy không có câu trả lời. */
const CACH_CO_CHOT = [...CACH_TM, 'ck_tay'];
/** Nơi nào phải có xét theo ĐẦU VÀO bộ kiểm tự chọn (cách trả, có khách, đơn App) — KHÔNG theo câu trả lời đang canh (soát lần 1: /chot bỏ `order`
 *  mà bộ kiểm im vì "bắt buộc khi có order"). */
const coChot = (kq) => !!kq.thang || CACH_CO_CHOT.includes(kq.man?.cach);
/** KHAI BÁO nơi phải có của lần đặt (so.js soKhaiBao) — số bắt buộc của mỗi nơi sinh từ chính bảng (khai). Quầy: giỏ (khi có tính thử), phiên + màn
 *  khách (khi qua phiên; màn đang thu chỉ khi QR), trả lời chốt / tạo đơn thẳng, đơn, hoá đơn, tờ in, báo cáo; có khách: sổ ví, sổ điểm; App: sáu nơi. */
function batBuoc(kq, kh) {
  const ds = [...(kq.tinh ? ['giỏ quầy'] : []), ...(kq.phien ? ['phiên thu', 'màn khách cảm ơn'] : []), ...(kq.man?.cach === 'payos' ? ['màn khách đang thu'] : []),
    ...(coChot(kq) ? [kq.thang ? 'trả lời tạo đơn thẳng' : 'trả lời chốt'] : []),
    'đơn đã ghi', 'hoá đơn máy chủ', 'tờ in quầy', 'cây tờ in', 'báo cáo ngày', 'dòng đơn báo cáo', 'dòng đơn màn Đơn', 'tờ lưu quầy', 'cây tờ lưu',   // ba nơi cuối: KHOP-TIEN-2b
    ...(kh ? ['sổ ví', 'sổ điểm', 'tài khoản App', 'sổ ví App', 'sổ điểm App'] : []),
    ...(kq.ma ? ['báo giá App', 'đặt đơn App', 'danh sách đơn App', 'chi tiết đơn App', 'món trong App', 'bill trong App'] : [])];   // đơn App luôn có khách
  return Object.fromEntries(ds.map((t) => [t, khai(t)]));
}

async function caiDatHoaDon(db) {
  const o = {};
  for (const r of await db.query("SELECT key, value FROM pos_settings WHERE key LIKE 'invoice%' OR key LIKE 'chu_khach%' OR key IN ('store_name','store_address','store_phone')")) o[r.key] = r.value;
  return o;
}

/** Gom các nơi đã quét thành `noi` cho so.js: _hong (lá chưa xếp…), _batBuoc (nếu có), _tho (câu trả lời thô — --tho, bài thử W10). */
function gomNoi(cacNoi, batBuocNoi) {
  const n = {}, hong = [], tho = [];
  for (const { ten, so, hong: h, raw, ngu } of cacNoi) { n[ten] = so; hong.push(...h); tho.push({ bang: ten, tho: raw, ngu }); }
  Object.defineProperty(n, '_hong', { value: hong, enumerable: false });
  Object.defineProperty(n, '_tho', { value: tho, enumerable: false });
  if (batBuocNoi) Object.defineProperty(n, '_batBuoc', { value: batBuocNoi, enumerable: false });
  return n;
}
/** Quét một câu trả lời theo bảng nơi `ten` (raw null = nơi vắng, không quét). */
const docNoi = (ten, raw, ngu) => (raw == null ? [] : [{ ten, raw, ngu, ...quet(ten, raw, ngu) }]);
/** Nơi DỰNG TAY (số nhặt tay — thao tác sau bán) trộn với nơi quét bằng bảng: bảng thì khai theo bảng, tay thì mọi số đã đặt là bắt buộc. */
function tronNoi(tay, cacNoi) {
  const n = gomNoi(cacNoi, { ...Object.fromEntries(Object.entries(tay).map(([t, v]) => [t, Object.keys(v)])), ...Object.fromEntries(cacNoi.map((x) => [x.ten, khai(x.ten)])) });
  return Object.assign(n, tay);
}

function taoDoc(K) {
  const goi = K.ctx.goiThang;
  let P = null;
  const hamQuay = async () => (P = P || await import(pathToFileURL(path.join(K.m.goc_kho, 'client', 'src', 'utils', 'hoaDon.js')).href));

  /** Ảnh chụp trước / sau một đơn (báo cáo ngày, ví, điểm): số cho thao tác sau bán + câu trả lời thô cho hiệu. Số vắng → NaN (so.js báo HỎNG). */
  async function chup(kh) {
    const bc = await goi('chu', 'GET', '/reports/daily');
    const s = bc.order_stats || {};
    // cửa màn hình đọc (quầy: /wallets/:phone — số dư; /loyalty/points/:phone)
    const vi = kh ? await goi('chu', 'GET', `/wallets/${kh.sdt}`) : null;
    const diem = kh ? await goi('chu', 'GET', `/loyalty/points/${kh.sdt}`) : null;
    const app = kh ? { vi: await K.m.goiKh(kh.tk, 'GET', '/vi'), diem: await K.m.goiKh(kh.tk, 'GET', '/diem') } : null;   // KHOP-TIEN-2b: hai sổ khách tự xem
    const so = (x) => (x === null ? 0 : Number(x));   // null = SUM trên 0 dòng (ngày chưa có đơn loại đó)
    // ví chưa có dòng (khách chưa nạp) trả dạng ngắn không có qua / thuong (wallets.js) → không có quà
    return { vi: kh ? Number(vi?.balance) : 0, diem: kh ? Number(diem?.points) : 0, qua: kh ? Number(vi?.qua ?? 0) : 0, kha_dung: kh ? Number(vi?.kha_dung) : 0,
      bc: { tong: so(s.total_revenue), tien_mat: so(s.cash_revenue), ck: so(s.transfer_revenue), tk: so(s.balance_revenue), thuc_thu: so(bc.thuc_thu) },
      tho: { bc, vi, diem, app } };
  }

  /** Mọi nơi của đơn quầy / App đã ghi (id), kèm câu trả lời lúc đặt (kq của dat.js) và hai ảnh chụp. ngu = đầu vào bộ kiểm (so.js mong). */
  async function docDon(kq, truoc, sau, kh, ngu0) {
    const ngu = { ...ngu0, id: kq.id, ma: kq.ma };   // cach_man đã có trong ngu0 (chay.js) — một chỗ gán
    const ds = [];
    const doc = (ten, raw) => ds.push(...docNoi(ten, raw, ngu));
    doc('giỏ quầy', kq.tinh);
    doc('phiên thu', kq.tra_loi?.phien);
    if (coChot(kq)) doc(kq.thang ? 'trả lời tạo đơn thẳng' : 'trả lời chốt', kq.chot);
    doc('màn khách đang thu', kq.man?.thu);   // phiên QR chờ tiền
    doc('màn khách cảm ơn', kq.man?.cam_on);
    doc('đơn đã ghi', await goi('chu', 'GET', `/orders/${kq.id}`));
    const hd = await goi('chu', 'GET', `/hoa-don/${kq.id}`);
    doc('hoá đơn máy chủ', hd);
    const to = (await hamQuay()).dungHoaDon(hd.hoa_don || {}, await caiDatHoaDon(K.db), { lien: 'khach', gom: true });   // gom: như danhSachTo của quầy (COMBO-1b) — đơn không combo thì y như cũ
    doc('tờ in quầy', to);
    doc('cây tờ in', to);
    const luu = (await hamQuay()).dungHoaDon(hd.hoa_don || {}, await caiDatHoaDon(K.db), { lien: 'luu', gom: true });   // KHOP-TIEN-2b: tờ quán giữ
    doc('tờ lưu quầy', luu);
    doc('cây tờ lưu', luu);
    doc('dòng đơn màn Đơn', ((await goi('chu', 'GET', '/orders?limit=20')).orders || []).find((x) => x.id === kq.id));
    doc('báo cáo ngày', hieu(truoc.tho.bc, sau.tho.bc, NOI['báo cáo ngày'].khoa_mang));
    doc('dòng đơn báo cáo', (sau.tho.bc.orders || []).find((x) => x.id === kq.id));
    if (kh) {
      doc('sổ ví', hieu(truoc.tho.vi, sau.tho.vi));
      doc('sổ điểm', hieu(truoc.tho.diem, sau.tho.diem));
      doc('tài khoản App', await K.m.goiKh(kh.tk, 'GET', '/toi'));
      doc('sổ ví App', { dong: sau.tho.app.vi.data.slice(0, sau.tho.app.vi.data.length - truoc.tho.app.vi.data.length) });   // sổ mới nhất đứng đầu → các dòng thêm sau đơn
      doc('sổ điểm App', hieu(truoc.tho.app.diem, sau.tho.app.diem));
    }
    let khApp = null;
    if (kq.ma) {   // nơi phía App: báo giá, đặt, danh sách đơn, chi tiết đơn (món + bill)
      doc('báo giá App', kq.bao);
      doc('đặt đơn App', kq.dat);
      const dsApp = await K.m.goiKh(kh.tk, 'GET', '/don');
      doc('danh sách đơn App', dsApp);
      const ct = await K.m.goiKh(kh.tk, 'GET', `/don/${kq.ma}`);
      for (const t of ['chi tiết đơn App', 'món trong App', 'bill trong App']) doc(t, ct);
      khApp = { danh_sach: (dsApp.data || []).find((x) => x.ma === kq.ma) || null, chi_tiet: ct };
    }
    const n = gomNoi(ds, batBuoc(kq, kh));
    const dongTo = [...to.mon.map((m) => ({ khoa: 'mon', tien: m.tien })), ...to.tien, ...to.thanh_toan, ...(to.diem || [])];
    Object.defineProperty(n, '_to', { value: dongTo.map((d) => `${d.khoa} ${d.tien}`).concat(to.ma_diem ? [to.ma_diem.chu] : []), enumerable: false });   // chỉ cho --soi
    Object.defineProperty(n, '_kh', { value: khApp, enumerable: false });   // câu trả lời thô cho --xuat
    return n;
  }

  return { chup, docDon };
}

module.exports = { taoDoc, soTien, tuTo, batBuoc, diemTo, docNoi, tronNoi };
