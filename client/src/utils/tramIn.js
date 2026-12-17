/**
 * P17 — thanh trạm in ở MỌI màn quầy (components/ThanhTramIn.jsx) + thân lệnh hộp in gửi trạm: hàm thuần, bài thử cong_cu/thu_P17.js [D] gọi thẳng.
 * Trừ MỘT chỗ có trạng thái: tóm tắt trạm dùng chung (ganTomTat / ngheTomTat, cuối tệp — TAM-DUNG-BH-1).
 * Đầu vào thanh = GET /api/pos/in/tom-tat. Đỏ thắng vàng: lệnh lỗi phải có người bấm "In lại" (luật 5 — không tự in lại) và đỏ GIỮ tới khi
 * lệnh in lại in xong (B2); máy không sẵn sàng mà còn lệnh chờ của nó cũng đỏ (A3 — lệnh nằm chờ thì quầy phải thấy).
 */

const TEN_MAY = { bill: 'Máy bill', tem: 'Máy tem', pc: 'Máy phiếu pha chế' };
const TEN_TT = { het_giay: 'hết giấy', ket_giay: 'kẹt giấy', nap_mo: 'nắp mở', loi: 'báo lỗi', mat_ket_noi: 'chưa nối được' };

/** { mau: 'do' | 'vang', chu } hoặc null (không hiện thanh). */
export function thanhTram(tt) {
  if (!tt) return null;
  if (!tt.bat) {
    const con = (tt.so_cho || 0) + (tt.so_loi || 0);
    return con > 0 ? { mau: 'vang', chu: `Trạm in đã tắt hẳn — còn ${con} lệnh chưa in: vào Trạm in bấm "In bằng máy này"` } : null;
  }
  const chan = (tt.may_chan || []).map((m) => `${TEN_MAY[m.may] || m.may} ${TEN_TT[m.tt] || m.tt} — ${m.so} lệnh đang chờ`);
  if (tt.so_loi > 0 || chan.length) {
    const loi = tt.so_loi > 0
      ? (tt.so_loi_chua !== 0 ? `${tt.so_loi} lệnh in lỗi (hết giấy / kẹt / mất kết nối) — sửa máy rồi vào Trạm in bấm "In lại"`
        : `${tt.so_loi} lệnh in lỗi đang in lại, chưa xong — xem máy in`) : '';
    return { mau: 'do', chu: `⚠ ${[loi, ...chan].filter(Boolean).join(' · ')}` };
  }
  const app = tt.tam_dung_app ? (tt.so_app_cho > 0 ? `${tt.so_app_cho} đơn App chờ in (đang tạm dừng)` : 'Đang tạm dừng in đơn App') : '';
  if (!tt.tram_song) {
    const cho = tt.so_cho > 0 ? ` — ${tt.so_cho} lệnh đang chờ, bật lại sẽ tự in. Gấp thì vào Trạm in bấm "In bằng máy này"` : '';
    return { mau: 'vang', chu: `Trạm in đang tắt${cho}${app ? ` · ${app}` : ''}` };
  }
  return app ? { mau: 'vang', chu: app } : null;
}

/** Số đưa vào canKeu: lỗi CHƯA ai bấm In lại + số máy bị chặn. Bấm In lại không kêu; lệnh in lại cũng hỏng / máy mới hỏng → kêu. */
export const soBao = (tt) => (tt?.bat ? (Number(tt.so_loi_chua) || 0) + (tt.may_chan?.length || 0) : 0);

/** Kêu tiếng "máy in lỗi" khi số báo TĂNG (lần đầu mở màn mà đã có lỗi: kêu một lần). `truoc` = null ở lần đầu. */
export const canKeu = (truoc, nay) => nay > (truoc ?? 0);

/**
 * Lệnh lỗi đã có người in lại: bấm "In lại" (xu_ly_boi) HOẶC đã có lệnh sau cùng tờ (co_lenh_sau — máy chủ tính bằng lenhSauCungTo, vd in lại
 * từ Lịch sử đơn). Màn Trạm in dùng cho CẢ nhãn "đang in lại" lẫn ẩn nút In lại — một vị từ, không in trùng.
 */
export const dangInLai = (l) => l?.trang_thai === 'loi' && (!!l.xu_ly_boi || !!l.co_lenh_sau);

/**
 * Hoá đơn để vẽ MỘT lệnh ở trạm (pages/TramIn/VeTrang.jsx): lệnh in lại mang `so_lan_in` máy chủ chốt LÚC TẠO lệnh → mọi tờ của một lượt cùng
 * "IN LẠI · LẦN n" (trạm in bill xong — sổ in đã tăng — rồi mới nhận tem). Lệnh in lần đầu / thiếu số → hoá đơn nguyên. Không có hoá đơn → null.
 */
export function hoaDonCuaLenh(lenh) {
  const hd = lenh?.du_lieu?.hoa_don || null;
  if (!hd || !lenh.in_lai || lenh.so_lan_in === null || lenh.so_lan_in === undefined) return hd;
  return { ...hd, so_lan_in: lenh.so_lan_in };
}

/**
 * "In bằng máy này" (pages/TramIn): id các lệnh đang chờ mà hộp in ĐÃ in. `daIn` = { loai[], lyBo } hộp in báo (onPrintComplete). Tem một ly:
 * in khi ly đó không bị bỏ; tem cả đơn: in khi không bỏ ly nào. Tờ bỏ chọn → lệnh của nó vẫn chờ trạm.
 * LAM-LAI-1: lệnh làm lại (to_so < 0) là tờ RIÊNG — hộp in đơn không in nó → không bao giờ tính là đã in ở đây.
 */
export function lenhDaIn(cho, daIn) {
  if (!daIn) return [];
  const lyBo = daIn.lyBo || new Set();
  return cho.filter((l) => daIn.loai.includes(l.loai) && Number(l.to_so) >= 0
    && (l.loai !== 'tem' || (Number(l.to_so) > 0 ? !lyBo.has(Number(l.to_so)) : lyBo.size === 0))).map((l) => Number(l.id));
}

/** "In bằng máy này" (pages/TramIn): lệnh chờ / lỗi — KHÔNG lệnh làm lại (to_so < 0: tờ riêng, hộp in đơn không vẽ được — mở hộp in cho nó là in
 *  phiếu pha chế + tem của CẢ đơn → quầy pha lại cả đơn). MỘT vị từ cho danh sách đơn chờ và lệnh của một đơn (LAM-LAI-1). Lệnh thử (nguon 'thu')
 *  KHÔNG lọc ở đây: donChoIn trả cả nó, màn tự bỏ (TramIn/index.jsx — thu_INTHU1 C3 canh). */
const choInMayNay = (l) => ['cho', 'loi'].includes(l.trang_thai) && Number(l.to_so) >= 0;
export const lenhChoCuaDon = (ds, orderId) => ds.filter((l) => l.order_id === orderId && choInMayNay(l));
export const donChoIn = (ds) => [...new Map(ds.filter(choInMayNay).map((l) => [l.order_id, l])).values()];

/** Các ly của lệnh tem chờ (tem in lại từng ly). Có lệnh tem cả đơn / không có tem → undefined (in mọi ly). */
export function lyCuaLenh(cho) {
  const tem = cho.filter((l) => l.loai === 'tem' && Number(l.to_so) >= 0);   // LAM-LAI-1: tem làm lại không phải tem của đơn
  if (!tem.length || tem.some((l) => !(Number(l.to_so) > 0))) return undefined;
  return [...new Set(tem.map((l) => Number(l.to_so)))].sort((a, b) => a - b);
}

/** Ly bỏ sẵn ở hộp in khi chỉ in một số ly (`chiLy`); không giới hạn → không bỏ ly nào. */
export const lyBoTuChiLy = (chiLy, soLy) => new Set(chiLy ? Array.from({ length: soLy }, (_, i) => i + 1).filter((k) => !chiLy.includes(k)) : []);

/**
 * Thân POST /api/pos/in/lenh của hộp in (components/InvoicePrint.jsx). `lyBo` = các ly (1..soLy) bỏ tem khi in lại → gửi danh sách ly còn chọn;
 * không bỏ ly nào → không gửi `tem` (máy chủ hiểu là cả đơn).
 */
export function thanGuiTram({ orderId, loai, soLien, soLy, lyBo, inLai }) {
  const tem = loai.includes('tem') && lyBo?.size ? Array.from({ length: soLy }, (_, i) => i + 1).filter((k) => !lyBo.has(k)) : undefined;
  return { order_id: orderId, loai, so_lien: Math.max(1, Number(soLien) || 1), ...(tem ? { tem } : {}), in_lai: !!inLai };
}

/**
 * TAM-DUNG-BH-1 — tóm tắt trạm DÙNG CHUNG trong một tab: thanh trạm in (components/ThanhTramIn.jsx, MỌI màn) hỏi GET /in/tom-tat theo nhịp rồi
 * gán vào đây; nút Tạm dừng ở Bán hàng chỉ nghe — không mở vòng hỏi thứ hai (cửa GET này có GHI: xếp lệnh in đơn App). Mất mạng: giữ giá trị cuối.
 */
let tomTatChung = null;
const nguoiNghe = new Set();
export function ganTomTat(tt) { tomTatChung = tt; nguoiNghe.forEach((f) => f(tt)); }
/** Nghe tóm tắt: gọi ngay một lần với giá trị đang có; trả hàm thôi nghe (dọn dẹp của useEffect). */
export function ngheTomTat(f) { nguoiNghe.add(f); f(tomTatChung); return () => { nguoiNghe.delete(f); }; }

/** TRAM-GON-1: màn Trạm in › "Đã xong gần đây" hiện chừng này đơn, còn lại sau nút "Xem tất cả". */
export const SO_DON_HIEN = 5;
export const TEN_NGAN = { bill: 'Bill', tem: 'Tem', pha_che: 'Pha chế', hoc_kho: 'Học khổ tem' };
/** TRAM-HOC-2: các cách học khổ tem — `cach` CÙNG danh sách + thứ tự với tram_in/may_in.js và server/utils/hangDoiIn.js (máy chủ chặn tên lạ). */
export const CACH_HOC_KHO = [
  { cach: 'gapdetect_so', ten: 'Cách 1 — đo theo khổ đã cài' },
  { cach: 'gapdetect', ten: 'Cách 2 — tự đo khe' },
  { cach: 'autodetect', ten: 'Cách 3 — tự dò giấy' },
];
const DA_IN = ['da_in', 'in_tay'];   // in ra giấy (trạm / máy quầy) — lệnh khác (bỏ…) là tờ không ra

/**
 * TRAM-GON-1 — lệnh đã xong → nhóm MỘT dòng một đơn (order_id); lệnh thử (In thử, Học khổ — nguon 'thu') gom theo LƯỢT: các lệnh thử liền nhau
 * (theo id giảm dần) không xen lệnh đơn thật. Mỗi nhóm: { khoa, thu, code, app, lenh[] (id giảm dần), tomTat, gio, nguoi (lệnh mới nhất), du (mọi tờ đã in) }.
 * Tóm tắt: số LỆNH (lần in) mỗi loại — một đơn vị cho mọi loại; số liên / ly xem ở hàng chi tiết — "×n" khi n > 1, có lệnh in lại → "· in lại".
 * Khoá nhóm thử theo lệnh CŨ nhất của lượt: lệnh thử mới nhập lượt không đổi khoá (dòng đang mở không tự thu).
 */
export function gomDonXong(xong) {
  const nhom = [];
  const theoDon = new Map();
  let truoc = null;
  for (const l of [...xong].sort((a, b) => b.id - a.id)) {
    const thu = l.nguon === 'thu';
    let g = thu ? (truoc?.thu ? truoc : null) : theoDon.get(l.order_id);
    if (!g) {
      g = { khoa: thu ? null : `don-${l.order_id}`, thu, code: l.code || `#${l.order_id}`, app: false, lenh: [] };
      nhom.push(g);
      if (!thu) theoDon.set(l.order_id, g);
    }
    g.lenh.push(l);
    g.app ||= l.nguon === 'app';
    truoc = g;
  }
  return nhom.map((g) => {
    const dem = (loai) => g.lenh.filter((l) => l.loai === loai).length;
    const phan = Object.keys(TEN_NGAN).filter((loai) => dem(loai) > 0).map((loai) => `${TEN_NGAN[loai]}${dem(loai) > 1 ? ` ×${dem(loai)}` : ''}`);
    const moi = g.lenh[0];
    return { ...g, khoa: g.khoa || `thu-${g.lenh[g.lenh.length - 1].id}`, tomTat: [...phan, ...(g.lenh.some((l) => l.in_lai) ? ['in lại'] : [])].join(' · '), gio: (moi.xong_luc || moi.tao_luc || '').slice(11, 16),
      nguoi: moi.xu_ly_boi || moi.tao_boi, du: g.lenh.every((l) => DA_IN.includes(l.trang_thai)) };
  });
}
