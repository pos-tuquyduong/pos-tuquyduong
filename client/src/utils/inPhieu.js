/**
 * inPhieu.js — dựng nội dung bộ in sau thanh toán: bill khách · tem cốc · phiếu pha chế (P16).
 *
 * HÀM THUẦN: đầu vào là đơn + cài đặt, đầu ra là danh sách trang cần in. Không chạm DOM, mạng, đồng hồ.
 * Phần vẽ nằm ở components/InPhieu.jsx. Bài thử: cong_cu/thu_P16.js (gọi thẳng file này).
 *
 * Đơn có hai nguồn, khác tên trường ghi chú — hàm xử lý cả hai:
 *   vừa tạo (POST /orders): `note`; đã lưu (GET /orders/:id): `notes`
 */

import { chuTem, chanTem } from './hoaDon.js';
import { chuDien } from './chuKhach.js';

export const KHOA_BO_IN = 'invoice_print_set';
export const LOAI_IN = ['bill', 'tem', 'pha_che'];
export const NHAN_LOAI = { bill: 'Bill khách', tem: 'Tem cốc', pha_che: 'Phiếu pha chế' };
export const NHAN_NHOM = { juice: 'Nước ép', tea: 'Trà' };   // nhãn hiển thị; nhóm lạ hiện đúng mã của nó
export const KHO_BILL = ['58mm', '80mm'];   // KH-QUAY-2: hoá đơn khách chỉ in khổ nhiệt (phiếu kho vẫn có A5 / A4 ở chỗ khác)
// TRAM-IN-TEM-1: khổ tem do chủ quán cài ở Cài đặt hoá đơn — mm, số nguyên. MỘT vị từ (soKhoTem) cho cả đường ĐỌC (docKhoTem: ngoài giới hạn → mặc định
// từng trường, số xấu vô hại ở quầy · trạm · trình duyệt) lẫn ô nhập (kiemKhoTem: báo lời trước khi lưu).
export const KHO_TEM_MAC_DINH = { rong: 50, cao: 30, khe: 2 };   // cuộn decal nhiệt 50 × 30 mm, khe 2 mm (chủ quán mua 04.12.2026)
export const KHO_TEM_HAN = { rong: [20, 110], cao: [15, 100], khe: [0, 10] };
const NHAN_TRUONG_TEM = { rong: 'rộng', cao: 'cao', khe: 'khe' };
/** Số nguyên trong giới hạn của trường (nhận số hoặc chuỗi chữ số) hoặc null. */
function soKhoTem(v, ten) {
  const n = typeof v === 'number' ? v : typeof v === 'string' && /^\d+$/.test(v.trim()) ? Number(v) : NaN;
  const [thap, cao] = KHO_TEM_HAN[ten];
  return Number.isInteger(n) && n >= thap && n <= cao ? n : null;
}
/** Khổ tem đọc từ mục `tem` của bộ in đã lưu: { rong, cao, khe, kho: "RxC" }. Thiếu / hỏng / ngoài giới hạn → mặc định (dữ liệu cũ chỉ lưu chuỗi `kho`, không có số → 50 × 30). */
export function docKhoTem(tem) {
  const D = KHO_TEM_MAC_DINH;
  const rong = soKhoTem(tem?.rong, 'rong') ?? D.rong;
  const cao = soKhoTem(tem?.cao, 'cao') ?? D.cao;
  return { rong, cao, khe: soKhoTem(tem?.khe, 'khe') ?? D.khe, kho: `${rong}x${cao}` };
}
/** Ô nhập khổ tem: null = hợp lệ, không thì lời tiếng Việt cho người dùng. */
export function kiemKhoTem(tem) {
  for (const ten of Object.keys(KHO_TEM_HAN)) {
    if (soKhoTem(tem?.[ten], ten) === null) return `Khổ tem: ${NHAN_TRUONG_TEM[ten]} phải là số nguyên từ ${KHO_TEM_HAN[ten][0]} đến ${KHO_TEM_HAN[ten][1]} mm`;
  }
  return null;
}
/** Khổ giấy @page của tờ tem: "50x30" → "50mm 30mm"; khổ bill / phiếu / lạ → null. */
export function khoGiayTem(kho) {
  const m = /^(\d{1,3})x(\d{1,3})$/.exec(String(kho ?? ''));
  return m ? `${m[1]}mm ${m[2]}mm` : null;
}
export const KHO_PHIEU = ['80mm', '58mm'];
export const SO_BAN_TOI_DA = 3;
export const TEM_TOI_DA_KY_TU = 40;   // DAC_TA mục 4: ước lượng, chưa in thử tem thật
const DON_KHONG_PHA = ['cancelled', 'refunded'];   // pos_orders.status đã huỷ (orders.js) / đã hoàn tiền (refunds.js)

export const MAC_DINH_BO_IN = {
  bill: { bat: true, ban: 1, kho: '80mm' },   // khổ bill thiếu cài đặt → invoice_default_size (nếu hợp lệ) → khổ này
  tem: { bat: true, ban: 1, ...docKhoTem({}) },   // khổ: mm (rong · cao · khe) + kho "RxC"
  pha_che: { bat: true, ban: 1, kho: KHO_PHIEU[0] },
  khong_pha: [],                            // nhóm món KHÔNG phải đồ uống pha: không tem, không vào phiếu pha chế
  tu_mo: false,
};

// TEM-LY-2: số giờ dùng ngon của từng nhóm món { mã nhóm: giờ } — nằm trong bộ in đã lưu; nhóm trống / sai = không có câu nhắc.
export const GIO_NGON_TOI_DA = 72;
/** "1,5" / "2" / 2 → số giờ (0 < giờ ≤ 72, tối đa một chữ số lẻ); rỗng / sai → null. */
export function soGioNgon(v) {
  const s = String(v ?? '').trim().replace(',', '.');
  const n = /^\d{1,2}(\.\d)?$/.test(s) ? Number(s) : NaN;
  return n > 0 && n <= GIO_NGON_TOI_DA ? n : null;
}
const docGioNgon = (o) => Object.fromEntries(Object.entries(o && typeof o === 'object' && !Array.isArray(o) ? o : {}).map(([k, v]) => [k, soGioNgon(v)]).filter(([, v]) => v !== null));
/** Ô nhập giờ: null = hợp lệ (trống cũng hợp lệ), không thì lời tiếng Việt. */
export function kiemGioNgon(o) {
  return Object.values(o || {}).some((v) => String(v ?? '').trim() && soGioNgon(v) === null) ? `Giờ dùng ngon: gõ số từ 0,5 đến ${GIO_NGON_TOI_DA}, hoặc để trống` : null;
}

const soBan = (v, macDinh) => {
  const n = Number(v);
  if (v === null || v === '' || !Number.isFinite(n)) return macDinh;
  return Math.min(SO_BAN_TOI_DA, Math.max(1, Math.floor(n)));
};
const chonKho = (v, ds, macDinh) => (ds.includes(v) ? v : macDinh);

/** Khổ hoá đơn khách đọc ra từ giá trị đã lưu: 58mm / 80mm giữ, mọi giá trị khác (a5, a4, rỗng, lạ) → 80mm. Không sửa dữ liệu lưu. */
export const khoHoaDon = (v) => chonKho(v, KHO_BILL, MAC_DINH_BO_IN.bill.kho);

// ─── KHO-IN-1: khổ + số bản mặc định của từng loại phiếu KHO (xuất / đặt hàng / nhận / phát sinh) ───
// Lưu ở máy chủ: in_phieu_<loai>_kho · in_phieu_<loai>_ban (dùng chung mọi máy). Máy chủ kiểm cùng danh sách (server/routes/settings.js).
export const KHO_PHIEU_KHO = ['a5', 'a4'];   // chủ quán chốt 01.11: phiếu kho chỉ A5 / A4; giá trị lưu cũ '80mm' đọc ra A5
export const LOAI_PHIEU_KHO = { PX: 'Phiếu xuất / pha chế', DH: 'Phiếu đặt hàng', PN: 'Phiếu nhận hàng', PS: 'Phiếu phát sinh' };
export const MAC_DINH_PHIEU_KHO = { kho: KHO_PHIEU_KHO[0], ban: 1 };

export const khoaInPhieu = (loai, truong) => `in_phieu_${String(loai).toLowerCase()}_${truong}`;

/** Khổ + số bản của một loại phiếu kho; thiếu / lạ / '80mm' cũ → mặc định (A5, 1 bản). Số bản chỉ nhận 1..SO_BAN_TOI_DA ở dạng nguyên. */
export function docInPhieuKho(settings, loai) {
  if (!LOAI_PHIEU_KHO[loai]) return { ...MAC_DINH_PHIEU_KHO };
  const ban = /^\d$/.test(String(settings?.[khoaInPhieu(loai, 'ban')])) ? Number(settings[khoaInPhieu(loai, 'ban')]) : 0;
  return {
    kho: chonKho(settings?.[khoaInPhieu(loai, 'kho')], KHO_PHIEU_KHO, MAC_DINH_PHIEU_KHO.kho),
    ban: ban >= 1 && ban <= SO_BAN_TOI_DA ? ban : MAC_DINH_PHIEU_KHO.ban,
  };
}

/** Thứ tự nút in: khổ mặc định đứng đầu, khổ còn lại giữ thứ tự của KHO_PHIEU_KHO. Khổ lạ → coi như A5. */
export const thuTuNutIn = (khoMacDinh) => {
  const dau = chonKho(khoMacDinh, KHO_PHIEU_KHO, MAC_DINH_PHIEU_KHO.kho);
  return [dau, ...KHO_PHIEU_KHO.filter((x) => x !== dau)];
};

/** Đọc cài đặt bộ in; thiếu / hỏng → mặc định. Luôn trả bản mới, không dùng chung với MAC_DINH_BO_IN. */
export function docBoIn(settings) {
  let luu = {};
  try {
    const x = JSON.parse(settings?.[KHOA_BO_IN] || '{}');
    if (x && typeof x === 'object') luu = x;
  } catch { /* JSON hỏng → mặc định */ }
  const D = MAC_DINH_BO_IN;
  const loai = (ten, dsKho, khoMacDinh) => ({
    bat: luu[ten]?.bat === undefined ? D[ten].bat : !!luu[ten].bat,
    ban: soBan(luu[ten]?.ban, D[ten].ban),
    kho: chonKho(luu[ten]?.kho, dsKho, khoMacDinh),
  });
  const gioNgon = docGioNgon(luu.gio_ngon);
  return {
    bill: loai('bill', KHO_BILL, khoHoaDon(settings?.invoice_default_size)),
    tem: { bat: luu.tem?.bat === undefined ? D.tem.bat : !!luu.tem.bat, ban: soBan(luu.tem?.ban, D.tem.ban), ...docKhoTem(luu.tem) },
    pha_che: loai('pha_che', KHO_PHIEU, D.pha_che.kho),
    khong_pha: Array.isArray(luu.khong_pha) ? luu.khong_pha.filter((g) => typeof g === 'string') : [],
    tu_mo: luu.tu_mo === undefined ? D.tu_mo : !!luu.tu_mo,
    ...(Object.keys(gioNgon).length ? { gio_ngon: gioNgon } : {}),
  };
}

const ghiChuMon = (m) => String(m.note ?? m.notes ?? '').trim();
const soLy = (m) => Math.max(0, Math.floor(Number(m.quantity)) || 0);
const cat = (s) => (s.length > TEM_TOI_DA_KY_TU ? s.slice(0, TEM_TOI_DA_KY_TU - 1) + '…' : s);
const gioHHmm = (s) => { const m = /(\d{1,2}):(\d{2})/.exec(String(s || '')); return m ? m[1].padStart(2, '0') + ':' + m[2] : ''; };
const ngayDDMM = (s) => { const m = /^\d{4}-(\d{2})-(\d{2})/.exec(String(s || '')); return m ? `${m[2]}/${m[1]}` : ''; };
const rutGonMa = (code) => String(code || '').split('-').pop();
/** KENH-1a: ô số đơn sàn "GF <10 ký tự cuối mã sàn chuẩn>" (Q6) — đơn mang `kenh` (GET /orders gắn); đơn khác → null. */
export const oSoDon = (don) => { const k = don?.kenh; const m = String(k?.ma_san ?? '').replace(/\s+/g, '').toUpperCase(); return k && m ? `${k.tien_to} ${m.slice(-10)}` : null; };
/** KENH-1b: đơn sàn — số nội bộ (đuôi mã đơn, vd GF0007) in nhỏ dưới ô số sàn trên tem / phiếu pha chế (như bill); đơn quầy: không khoá nào. */
const soNoiBo = (don) => (oSoDon(don) ? { soNoiBo: rutGonMa(don.code) } : {});

/** Món là đồ uống phải pha? Gói / thẻ: không. Nhóm bị tắt: không. Tra không ra nhóm: có (mặc định bật). */
function laMonPha(m, nhomTheoMa, cfg) {
  if (Number(m.product_id) < 0) return false;   // gói = -pkg.id, thẻ = -1000000 - tier.id (orders.js), cả đơn vừa tạo lẫn đã lưu
  const nhom = nhomTheoMa?.[m.product_code];
  return !(nhom && cfg.khong_pha.includes(nhom));
}

/**
 * TOPPING-1: dòng đơn → dòng LY, mỗi ly mang `tp` = ["+ <topping> x<phần>"]; dòng topping không thành tem / dòng pha chế riêng.
 * Nhận CẢ hai dạng: đơn vừa tạo (POST /orders — `cha` = chỉ số dòng cha) và đơn đã lưu (GET /orders/:id — `dong_cha_id` = id dòng cha).
 * Dòng con không tìm được cha (dữ liệu hỏng) → giữ như dòng thường (không giấu hàng đã bán). Cùng luật với server/utils/topping.js gomTopping.
 */
function dongLy(items, combo) {
  const ds = Array.isArray(items) ? items : [];
  const chaCua = (d) => (d.cha != null ? ds[d.cha] : d.dong_cha_id != null ? ds.find((x) => Number(x.id) === Number(d.dong_cha_id)) : null);
  const goc = ds.filter((d) => !chaCua(d));
  const tp = new Map(goc.map((d) => [d, []]));
  for (const d of ds) {
    const c = chaCua(d);
    if (!c || !tp.has(c)) continue;
    const phan = d.so_phan ?? Math.round(Number(d.quantity) / Math.max(1, Number(c.quantity)));
    tp.get(c).push(`+ ${d.product_name || ''}${phan > 1 ? ` x${phan}` : ''}`);
  }
  // COMBO-1b: món trong combo → mang tên combo LÚC BÁN (don.combo) + ghi chú của combo (máy chủ ghi ở món đầu — món đầu có thể là món không in tem,
  // nên mọi ly của combo đều phải mang ghi chú, không thì người pha không thấy). Đơn không combo: không khoá nào thêm.
  return goc.map((d) => {
    const dong = { ...d, tp: tp.get(d) };
    if (d.combo_so == null) return dong;
    const chung = goc.find((x) => x.combo_so === d.combo_so && ghiChuMon(x));
    return { ...dong, cb: (combo || []).find((c) => c.so === d.combo_so)?.ten || 'Combo', ...(chung ? { note: ghiChuMon(chung) } : {}) };
  });
}

const KHOA_NHAN = { quay: 'tem_quay', app: 'tem_app', giao: 'tem_giao' };
/** TEM-LY-2: chữ cách nhận của đơn — sàn: tên sàn lúc này; quầy / App / giao: chữ ở Cài đặt (chu_khach_tem_*). Chưa biết → ''. */
const chuNhan = (kem, settings) => (kem?.nhan === 'san' ? String(kem.san || '') : KHOA_NHAN[kem?.nhan] ? chuDien(settings, KHOA_NHAN[kem.nhan], {}) : '');

/**
 * Mỗi đơn vị ly một tem, "1/n"…"n/n" đếm theo CẢ ĐƠN (TEM-LY-2: ba món khác nhau = Ly 1/3, 2/3, 3/3 — nhìn một tem biết đơn mấy ly).
 * `kem` = hoa_don.tem của máy chủ (utils/temDon.js: goi "Chị Lan" · nhan · san · duoi_sdt); không có → tem không tên, không cách nhận, món vẫn đủ.
 * HD-1: `settings` (tuỳ chọn) mang chữ dòng đầu / cuối tem (invoice_chu_tem_dau / tem_chan, tự điền {ten_khach}, ≤ 40 ký tự); không có → không dòng.
 * P17: `lan` (tuỳ chọn) = lần in của tờ in lại → nhãn "<chữ IN LẠI> · LẦN n" (luật 4 bản mẫu); không truyền → nhãn như cũ.
 */
/** CO-LY-1: tên dòng đơn "Trà (L)" → "Trà" (bỏ đúng hậu tố cỡ của dòng); tem / phiếu pha chế in "Trà · LỚN" cho người pha. Dòng không cỡ giữ nguyên. */
export const boHauToCo = (ten, coTenNgan) => (coTenNgan && ten.endsWith(` (${coTenNgan})`) ? ten.slice(0, -(coTenNgan.length + 3)) : ten);
const tenPha = (m) => { const ten = String(m.product_name || ''); return m.co_ten ? `${boHauToCo(ten, m.co_ten_ngan)} · ${String(m.co_ten).toUpperCase()}` : ten; };
// LAM-LAI-1: đơn mang `lam_lai` (máy chủ — hangDoiIn.duLieuLamLai: items = chỉ các ly làm lại) → tờ ghi "↻ LÀM LẠI" như bản mẫu (DAC_TA): phiếu pha chế
// có dải "↻ LÀM LẠI · người · giờ làm lại" + chân "Không thu thêm tiền", lý do từng món; tem "↻ LÀM LẠI · lý do", giờ làm lại.
const LAM_LAI = '↻ LÀM LẠI';
const lyDoLamLai = (don, m) => (don?.lam_lai?.dong || []).find((d) => Number(d.dong_id) === Number(m.id))?.ly_do_chu || '';
const lucDon = (don) => (don?.lam_lai ? don.lam_lai.luc : don?.created_at);
const gioDon = (don) => gioHHmm(lucDon(don));
const nhanLan = (chu, lan, settings) => (lan ? `${chu} · ${chuDien(settings, 'tem_lan', { lan })}` : chu);   // CHU-KHACH-1: "LẦN {lan}" ở cài đặt
export function dungTem(don, nhomTheoMa, cfg, inLai = false, settings = null, lan = null, kem = null) {
  const tem = [];
  const tenKhach = kem?.goi || '';   // tem dán ngoài ly: {ten_khach} cũng chỉ là tên gọi, không phải họ tên đầy đủ
  const dauDon = settings ? chuTem(settings, 'tem_dau', tenKhach) : '';
  const { rong, cao } = docKhoTem(cfg?.tem);   // lời gọi cũ truyền cfg chỉ có { khong_pha } → khổ mặc định, không ném
  const dongPha = dongLy(don?.items, don?.combo).filter((m) => laMonPha(m, nhomTheoMa, cfg));
  const tong = dongPha.reduce((s, m) => s + soLy(m), 0);
  for (const m of dongPha) {
    const n = soLy(m);
    const gioNgon = cfg?.gio_ngon?.[nhomTheoMa?.[m.product_code]];
    const chan = settings ? chanTem(settings, tenKhach, gioNgon ? String(gioNgon).replace('.', ',') : '') : '';
    const dau = don?.lam_lai ? cat([LAM_LAI, lyDoLamLai(don, m)].filter(Boolean).join(' · ')) : dauDon;
    for (let i = 1; i <= n; i++) {
      tem.push({
        kieu: 'tem', rong, cao, ten: cat(tenPha(m)), ...(m.cb ? { combo: cat(`Trong ${m.cb}`) } : {}), ...(m.tp.length ? { topping: m.tp.map(cat) } : {}), ghiChu: cat(ghiChuMon(m)),
        khach: [tenKhach, kem?.duoi_sdt || ''].filter(Boolean).join(' · '), nhan: chuNhan(kem, settings),
        ma: oSoDon(don) || rutGonMa(don.code), ...soNoiBo(don), ngay: ngayDDMM(lucDon(don)), gio: gioDon(don), stt: `${tem.length + 1}/${tong}`, inLai, ly: settings ? chuDien(settings, 'tem_ly', { so: `${tem.length + 1}/${tong}` }) : `${tem.length + 1}/${tong}`, chuInLai: nhanLan(inLai && settings ? chuTem(settings, 'tem_in_lai', tenKhach) : 'IN LẠI', lan, settings), dau, chan,
      });
    }
  }
  return tem;
}

/** Gộp cùng món + cùng ghi chú; không giá tiền. P17: `lan` như dungTem (nhãn "IN LẠI · LẦN n" vẽ ở components/InPhieu.jsx). */
export function dungPhieuPhaChe(don, nhomTheoMa, cfg, inLai = false, lan = null) {
  const gop = new Map();
  for (const m of dongLy(don?.items, don?.combo)) {
    const sl = laMonPha(m, nhomTheoMa, cfg) ? soLy(m) : 0;
    if (!sl) continue;
    const ghiChu = [ghiChuMon(m), don?.lam_lai ? `↻ ${lyDoLamLai(don, m)}` : ''].filter(Boolean).join(' · ');
    const khoa = `${m.product_code || m.product_name}\u0000${m.co_ma || ''}\u0000${ghiChu}\u0000${m.tp.join('\u0001')}${m.cb ? `\u0000${m.cb}` : ''}`;   // TOPPING-1: khác topping = dòng riêng · CO-LY-1: khác cỡ = dòng riêng
    const dong = gop.get(khoa) || { sl: 0, ten: tenPha(m), ghiChu, ...(m.cb ? { combo: `Trong ${m.cb}` } : {}), ...(m.tp.length ? { topping: m.tp } : {}) };
    dong.sl += sl;
    gop.set(khoa, dong);
  }
  const ma = oSoDon(don) || String(don?.code || '');
  return { kieu: 'pha_che', ma, ...soNoiBo(don), gio: gioHHmm(don?.created_at), dong: [...gop.values()], inLai, ...(lan ? { lan } : {}),
    ...(don?.lam_lai ? { dai: `${LAM_LAI} · ${don.lam_lai.nguoi} · ${gioDon(don)}`, chan: 'Không thu thêm tiền' } : {}) };
}

/**
 * Danh sách việc in theo thứ tự bill → tem → phiếu pha chế: [{ loai, kho, inLai, trang[] }].
 * `trang` đã nhân số bản. `loai` (mảng) chọn loại thay cho cờ bật của cài đặt (màn In lại). Loại không có gì để in bị bỏ.
 */
export function dungBoIn(don, settings, { nhomTheoMa = {}, loai, inLai = false, lan = null, kem = null } = {}) {
  const cfg = docBoIn(settings);
  const viec = [];
  for (const ten of LOAI_IN) {
    if (loai ? !loai.includes(ten) : !cfg[ten].bat) continue;
    if (ten !== 'bill' && DON_KHONG_PHA.includes(don?.status)) continue;   // đơn huỷ / hoàn tiền: chỉ còn bill, tem + phiếu làm người pha pha thừa ly
    let moi;
    if (ten === 'bill') moi = [{ kieu: 'bill', inLai }];
    else if (ten === 'tem') moi = dungTem(don, nhomTheoMa, cfg, inLai, settings, inLai ? lan : null, kem);
    else {
      const p = dungPhieuPhaChe(don, nhomTheoMa, cfg, inLai, inLai ? lan : null);
      moi = p.dong.length ? [p] : [];
    }
    const trang = Array.from({ length: cfg[ten].ban }, () => moi).flat();
    if (trang.length) viec.push({ loai: ten, kho: cfg[ten].kho, inLai, trang });
  }
  return viec;
}

// ─── TEM-LY-2: xếp chữ vào khổ tem ───────────────────────────────────────
// Tem là HTML tĩnh (trạm vẽ ngoài màn, trình duyệt in qua iframe) nên không đo được lúc vẽ → ước bề rộng chữ Arial ĐẬM rồi chọn cách xếp. Ước dư chứ không thiếu.
const MM = 0.3528;            // 1 pt
const LE = { ngang: 1.5, doc: 0.8, ke: 1.25, mep: 0.5, du: 0.5 };   // mm: lề, một đường kẻ cả khoảng cách, phần tem chừa dưới (InPhieu.jsx CHUA_MEP_TEM_MM), dư phòng ước lệch
export const GIAN_DONG = 1.15;
const CO_TO = { ten: 10.5, ghi: 9, tp: 7.5, phu: 6.5 }, CO_VUA = { ten: 9, ghi: 7.5, tp: 7, phu: 6 }, CO_NHO = { ten: 7.5, ghi: 6.5, tp: 6, phu: 5.5 };
const emCua = (c) => (c === '…' ? 1 : c.normalize('NFD').includes('\u031b') ? (/\p{Lu}/u.test(c) ? 0.87 : 0.74) : /\s/.test(c) ? 0.28 : /[iljtIf.,:;!|'’·]/.test(c) ? 0.34 : /[mwMW%@]/.test(c) ? 0.92 : /\p{Lu}/u.test(c) ? 0.74 : 0.59);
/** Bề rộng (mm) một chuỗi Arial đậm cỡ pt. */
export const rongChu = (s, pt) => [...String(s).normalize('NFC')].reduce((t, c) => t + emCua(c), 0) * pt * MM;
/** Số dòng khi xuống dòng theo từ trong bề rộng mm (từ dài hơn cả dòng thì bị bẻ); xuống dòng tay tính riêng. */
function soDong(s, pt, rong) {
  let n = 0;
  for (const doan of String(s).split('\n')) {
    let dang = 0; n++;
    for (const tu of doan.split(/\s+/).filter(Boolean)) {
      const r = rongChu(tu, pt), cach = dang ? rongChu(' ', pt) : 0;
      if (dang && dang + cach + r > rong) { n++; dang = 0; }
      if (r > rong) { n += Math.ceil(r / rong) - 1; dang = r % rong; } else dang += (dang ? cach : 0) + r;
    }
  }
  return n;
}
/** Dòng khách của tem: "Chị Lan · 5678 · App, tự lấy". */
export const dongKhach = (t) => [t.khach, t.nhan, t.soNoiBo].filter(Boolean).join(' · ');
/**
 * Cách xếp một tem vào khổ của nó: { co, gop, chan, so, thu }. Chật thì theo thứ tự: gộp topping một dòng → bỏ dòng cuối → chữ nhỏ dần → thu cả tem (`thu` < 1).
 * Món, ghi chú, topping, số đơn, số ly không bao giờ bị bỏ.
 */
export function xepTem(t) {
  const rong = t.rong - 2 * LE.ngang, cao = t.cao - LE.mep - 2 * LE.doc - LE.du;
  const ly = rongChu(t.ly || t.stt, 10) + 1.5;
  const so = [15, 11, 8].find((pt) => rongChu(`#${t.ma}`, pt) <= rong - ly) || 7;
  const h = (pt, n = 1) => pt * MM * GIAN_DONG * n;
  const tps = t.topping || [];
  const can = ({ co, gop, chan }) => (t.dau ? h(7, soDong(t.dau, 7, rong)) : 0) + h(Math.max(so, 10)) + LE.ke
    + h(co.phu, Math.max(1, soDong(dongKhach(t), co.phu, rong - rongChu(`${t.ngay} ${t.gio}`, co.phu) - 1)))
    + h(co.ten, soDong(t.ten, co.ten, rong)) + (t.combo ? h(6, soDong(t.combo, 6, rong)) : 0) + (t.ghiChu ? h(co.ghi, soDong(t.ghiChu, co.ghi, rong)) : 0)
    + (gop ? (tps.length ? h(co.tp, soDong(gopTopping(tps), co.tp, rong)) : 0) : tps.reduce((s, x) => s + h(co.tp, soDong(x, co.tp, rong)), 0))
    + (t.inLai ? h(7, soDong(t.chuInLai || '', 7, rong - 3.5)) + 0.6 : 0) + (chan ? LE.ke + h(6.5, soDong(t.chan, 6.5, rong)) : 0);
  const c = !!t.chan;
  const cach = [{ co: CO_TO, gop: false, chan: c }, { co: CO_TO, gop: true, chan: c }, { co: CO_TO, gop: true, chan: false }, { co: CO_VUA, gop: true, chan: false }, { co: CO_NHO, gop: true, chan: false }];
  const chon = cach.find((x) => can(x) <= cao);
  const ngang = rong / (rongChu(`#${t.ma}`, so) + ly);   // số đơn sàn dài trên khổ hẹp: số ly không được bị cắt
  return { so, thu: Math.floor(Math.min(1, ngang, chon ? 1 : cao / can(cach.at(-1))) * 100) / 100, ...(chon || cach.at(-1)) };
}
/** ["+ Nếp cẩm x2", "+ Nhựa đào"] → "+ Nếp cẩm x2, Nhựa đào". */
export const gopTopping = (ds) => `+ ${ds.map((x) => x.replace(/^\+ /, '')).join(', ')}`;

// Đơn mẫu cho nút Xem trước ở Cài đặt hoá đơn
export const DON_MAU = {
  id: 0, code: 'ORD-20260101-001', created_at: '2026-01-01T09:30:00', created_by: 'Thu ngân',
  customer_name: 'Nguyễn Lan', customer_phone: '0912345678',
  items: [
    { product_id: 1, product_code: 'EP-CAM', product_name: 'Nước ép cam', unit: 'túi', quantity: 2, unit_price: 35000, note: 'Ít đường' },
    { product_id: 2, product_code: 'TRA-GUNG', product_name: 'Trà gừng', unit: 'gói', quantity: 1, unit_price: 30000, note: 'Không đá' },
  ],
  subtotal: 100000, total: 100000, payment_method: 'cash', cash_received: 100000, change_amount: 0,
};
export const KEM_MAU = { goi: 'Chị Lan', nhan: 'app' };   // TEM-LY-2: khách mẫu trên tem
export const NHOM_MAU = { 'EP-CAM': 'juice', 'TRA-GUNG': 'tea' };

// IN-THU-1: phiếu xuất MẪU cho "In thử A5 / A4" ở Cài đặt › In phiếu — đúng dạng GET /kho/phieu/:id (phieu · tong · theo_mon), vẽ bằng XemPhieu
// (pages/Kho/XemPhieu.jsx, prop `mau`): cùng khuôn + @page như phiếu thật, KHÔNG gọi POST /in nên không đếm lần in.
export const PHIEU_MAU = {
  phieu: { id: 0, loai: 'PX', so_phieu: 'IN THỬ — KHÔNG PHẢI PHIẾU', trang_thai: 'da_duyet', nguoi_tao: 'In thử', tao_luc: '2026-01-01T09:30:00',
    nguoi_duyet: 'In thử', duyet_luc: '2026-01-01T09:31:00', so_lan_in: 0 },
  tong: [
    { nguyen_lieu_id: 1, ten: 'Nguyên liệu mẫu A', luong_hien: 1.2, don_vi: 'kg' },
    { nguyen_lieu_id: 2, ten: 'Nguyên liệu mẫu B', luong_hien: 600, don_vi: 'ml' },
  ],
  theo_mon: [{ san_pham_id: 1, ten: 'Món mẫu', so_phan: 10, ket_qua: null, nguyen_lieu: [
    { nguyen_lieu_id: 1, ten: 'Nguyên liệu mẫu A', luong_hien: 1.2, mot_phan_hien: 0.12, don_vi: 'kg' },
    { nguyen_lieu_id: 2, ten: 'Nguyên liệu mẫu B', luong_hien: 600, mot_phan_hien: 60, don_vi: 'ml' },
  ] }],
};
