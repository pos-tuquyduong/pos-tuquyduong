/**
 * KH-API-2 (F) — giờ hoạt động của quán (chủ quán chốt 28.10). MỘT file quyết "quán đang mở?" — /api/kh/gio-hoat-dong đọc, KH-MUA-1 chặn
 * đơn App theo `nhan_don` (NGOAI_GIO_HOAT_DONG). Quầy KHÔNG bị chặn.
 * Hàm thuần: không đọc DB, không đọc đồng hồ — người gọi truyền `bayGio` (getNow, giờ VN `YYYY-MM-DDTHH:mm:ss`). Ngày tính bằng Date.UTC
 * trên chuỗi giờ VN → kết quả không phụ thuộc TZ máy chủ (Render chạy UTC).
 * Cài đặt ở pos_settings (seed ở database.js):
 *   gio_hd_lich             JSON { "2": { mo, dong } | { nghi: true }, …, "8": … } — thứ 2–7 = Thứ Hai–Thứ Bảy, 8 = Chủ nhật; '' = chưa cài
 *                           (mở cả ngày). dong < mo = qua nửa đêm (mở 18:00, đóng 02:00 → 01:00 hôm sau còn mở theo lịch hôm trước).
 *   gio_hd_ngay_nghi        JSON [{ ngay, ly_do } | { tu, den, ly_do }] — nghỉ cả ngày, hoặc từ ngày – đến ngày (gồm hai đầu); bỏ ca BẮT ĐẦU trong
 *                           những ngày đó. Dòng cũ { ngay } = tu = den (NGHI-LE-1).
 *   gio_hd_ngay_dac_biet    JSON [{ ngay, mo, dong, ly_do }] — một ngày mở / đóng khác lịch tuần (mở muộn, đóng sớm); nghỉ thắng đặc biệt
 *   gio_hd_bao_truoc_ngay   kỳ nghỉ bắt đầu trong N ngày tới → /gio-hoat-dong trả `bao_nghi` (0 = tắt; mặc định 3; tối đa 30)
 *   gio_hd_cau_bao_nghi     câu báo đó, `{tu}` `{den}` `{ly_do}` tự điền; rỗng = không báo
 *   gio_hd_thong_bao        câu ngoài giờ, `{gio_mo_lai}` tự điền giờ mở lại
 *   gio_hd_ngung_truoc_phut App ngừng nhận đơn trước giờ đóng N phút (mặc định 0)
 */
const THU = [2, 3, 4, 5, 6, 7, 8];
const KHOA = ['gio_hd_lich', 'gio_hd_ngay_nghi', 'gio_hd_ngay_dac_biet', 'gio_hd_bao_truoc_ngay', 'gio_hd_cau_bao_nghi', 'gio_hd_thong_bao', 'gio_hd_ngung_truoc_phut'];
const NGHI_TOI_DA_NGAY = 60;   // một dòng nghỉ "từ – đến" dài tối đa ngần này ngày (gồm hai đầu)
const BAO_TRUOC_TOI_DA = 30;
const BAO_TRUOC_MAC_DINH = 3;
const CAU_BAO_NGHI_MAC_DINH = 'Quán nghỉ {ly_do} từ {tu} đến {den} — hẹn gặp lại!';
/** Khoá thêm ở NGHI-LE-1 + giá trị seed (database.js lặp qua đây — một chỗ giữ mặc định). */
const CAI_DAT_MOI = [['gio_hd_ngay_dac_biet', '[]'], ['gio_hd_bao_truoc_ngay', String(BAO_TRUOC_MAC_DINH)], ['gio_hd_cau_bao_nghi', CAU_BAO_NGHI_MAC_DINH]];
const NGUNG_TOI_DA = 600;
const SO_NGAY_DO = 400;   // tìm giờ mở lại tối đa ngần này ngày (nghỉ dài hơn → mo_lai_luc null)
const CHUA_CO_LICH = '(chưa có lịch)';   // điền vào {gio_mo_lai} khi không tìm được giờ mở lại
const GIO_HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;

const ms = (ngay) => Date.UTC(+ngay.slice(0, 4), +ngay.slice(5, 7) - 1, +ngay.slice(8, 10));
const congNgay = (ngay, n) => new Date(ms(ngay) + n * 86400000).toISOString().slice(0, 10);
const laNgay = (s) => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) && congNgay(s, 0) === s;
/** Thứ của ngày: 2–7 = Thứ Hai–Thứ Bảy, 8 = Chủ nhật. */
const thuCua = (ngay) => { const d = new Date(ms(ngay)).getUTCDay(); return d === 0 ? 8 : d + 1; };
const truPhut = (gio, phut) => new Date(Date.parse(gio + 'Z') - phut * 60000).toISOString().slice(0, 19);
const docJson = (s, macDinh) => { try { return JSON.parse(s); } catch { return macDinh; } };
const docDanhSach = (s) => { const v = docJson(s || '[]', []); return Array.isArray(v) ? v : []; };
const soNgay = (tu, den) => (ms(den) - ms(tu)) / 86400000 + 1;
const ddMM = (ngay) => `${ngay.slice(8, 10)}/${ngay.slice(5, 7)}`;

/** Dòng nghỉ → { tu, den, ly_do } (dòng cũ { ngay } → tu = den); không hợp lệ → null. MỘT hàm cho lúc đọc và lúc kiểm khi lưu. */
function chuanHoaNghi(d) {
  const tu = d && (d.ngay !== undefined ? d.ngay : d.tu), den = d && (d.ngay !== undefined ? d.ngay : d.den);
  return laNgay(tu) && laNgay(den) && tu <= den && soNgay(tu, den) <= NGHI_TOI_DA_NGAY ? { tu, den, ly_do: typeof d.ly_do === 'string' ? d.ly_do : '' } : null;
}
const dongNghiHopLe = (d) => !!chuanHoaNghi(d) && typeof d.ly_do === 'string' && d.ly_do.length <= 200 && !(d.ngay !== undefined && (d.tu !== undefined || d.den !== undefined));
/** Dòng đặc biệt đọc được (giờ HH:mm khác nhau, ngày có thật). */
const dongDacBietDoc = (d) => !!d && laNgay(d.ngay) && !loiNgayLich({ mo: d.mo, dong: d.dong });

/** Lỗi của một ô lịch / null. */
function loiNgayLich(d) {
  if (d && d.nghi === true && Object.keys(d).length === 1) return null;
  if (!d || !GIO_HHMM.test(d.mo) || !GIO_HHMM.test(d.dong)) return 'giờ mở / đóng phải dạng HH:mm (00:00–23:59) hoặc nghỉ cả ngày';
  return d.mo === d.dong ? 'giờ mở và giờ đóng không được trùng' : null;
}

/** Kiểm các khoá gio_hd_* trong thân PUT /settings → lời báo lỗi đầu tiên, hoặc null. Khoá khác bỏ qua. */
function kiemCaiDat(settings) {
  for (const [key, v] of Object.entries(settings)) {
    if (!key.startsWith('gio_hd_')) continue;
    const s = String(v);
    if (!KHOA.includes(key)) return `Không có cài đặt ${key}`;
    if (key === 'gio_hd_lich' && s !== '') {
      const lich = docJson(s, null);
      if (!lich || typeof lich !== 'object' || Array.isArray(lich)) return 'Lịch tuần hỏng';
      if (Object.keys(lich).sort().join() !== THU.join()) return 'Lịch tuần phải đủ 7 ngày (thứ 2 → Chủ nhật)';
      for (const t of THU) { const l = loiNgayLich(lich[t]); if (l) return `Lịch ${t === 8 ? 'Chủ nhật' : 'thứ ' + t}: ${l}`; }
    }
    if (key === 'gio_hd_ngay_nghi') {
      const ds = docJson(s, null);
      if (!Array.isArray(ds) || !ds.every(dongNghiHopLe)) {
        return `Ngày nghỉ phải là danh sách { ngay } hoặc { tu, den } (YYYY-MM-DD có thật, từ ≤ đến, tối đa ${NGHI_TOI_DA_NGAY} ngày một dòng) kèm ly_do ≤ 200 ký tự`;
      }
    }
    if (key === 'gio_hd_ngay_dac_biet') {
      const ds = docJson(s, null);
      if (!Array.isArray(ds) || !ds.every((d) => dongDacBietDoc(d) && typeof d.ly_do === 'string' && d.ly_do.length <= 200) || new Set(ds.map((d) => d.ngay)).size !== ds.length) {
        return 'Ngày giờ đặc biệt phải là danh sách { ngay có thật, mo, dong dạng HH:mm khác nhau, ly_do ≤ 200 ký tự }, mỗi ngày một dòng';
      }
    }
    if (key === 'gio_hd_bao_truoc_ngay' && !(/^\d+$/.test(s) && Number(s) <= BAO_TRUOC_TOI_DA)) return `Số ngày báo trước phải từ 0 đến ${BAO_TRUOC_TOI_DA}`;
    if (key === 'gio_hd_cau_bao_nghi' && s.length > 300) return 'Câu báo nghỉ tối đa 300 ký tự';
    if (key === 'gio_hd_thong_bao' && s.length > 300) return 'Câu thông báo tối đa 300 ký tự';
    if (key === 'gio_hd_ngung_truoc_phut' && !(/^\d+$/.test(s) && Number(s) <= NGUNG_TOI_DA)) return `Số phút ngừng nhận đơn phải từ 0 đến ${NGUNG_TOI_DA}`;
  }
  return null;
}

/** Map khoá → giá trị (pos_settings) → cài đặt đã đọc. Dữ liệu hỏng (nhập tay) coi như chưa cài — quán không bị "đóng" oan. */
function docCaiDat(m) {
  const lich = m.gio_hd_lich ? docJson(m.gio_hd_lich, null) : null;
  const ngung = Number(m.gio_hd_ngung_truoc_phut);
  const baoTruoc = /^\d+$/.test(m.gio_hd_bao_truoc_ngay) && Number(m.gio_hd_bao_truoc_ngay) <= BAO_TRUOC_TOI_DA ? Number(m.gio_hd_bao_truoc_ngay) : BAO_TRUOC_MAC_DINH;
  return {
    lich: lich && typeof lich === 'object' && THU.every((t) => !loiNgayLich(lich[t])) ? lich : null,
    ngayNghi: docDanhSach(m.gio_hd_ngay_nghi).map(chuanHoaNghi).filter(Boolean),
    ngayDacBiet: docDanhSach(m.gio_hd_ngay_dac_biet).filter(dongDacBietDoc),
    baoTruocNgay: baoTruoc,
    cauBaoNghi: typeof m.gio_hd_cau_bao_nghi === 'string' ? m.gio_hd_cau_bao_nghi : CAU_BAO_NGHI_MAC_DINH,
    thongBao: typeof m.gio_hd_thong_bao === 'string' ? m.gio_hd_thong_bao : '',
    ngungTruocPhut: Number.isInteger(ngung) && ngung > 0 ? ngung : 0,
  };
}

/** Ca mở BẮT ĐẦU trong ngày `ngay` → { mo, dong } giờ đầy đủ; nghỉ → null (nghỉ thắng ngày đặc biệt). Ngày đặc biệt thay lịch tuần
 *  (đánh dấu dacBiet: có lịch hay không đều có hom_nay). Chưa cài lịch → cả ngày. */
function caCuaNgay(ngay, cd) {
  if (cd.ngayNghi.some((d) => d.tu <= ngay && ngay <= d.den)) return null;
  const dacBiet = cd.ngayDacBiet.find((d) => d.ngay === ngay);
  if (dacBiet) return { ...khungGio(ngay, dacBiet.mo, dacBiet.dong), dacBiet: true };
  if (!cd.lich) return { mo: `${ngay}T00:00:00`, dong: `${congNgay(ngay, 1)}T00:00:00` };
  const d = cd.lich[thuCua(ngay)];
  return d.nghi ? null : khungGio(ngay, d.mo, d.dong);
}

/** Khung HH:mm bắt đầu ngày `ngay` → giờ đầy đủ; dong ≤ mo = qua nửa đêm (đóng hôm sau). */
function khungGio(ngay, mo, dong) {
  return { mo: `${ngay}T${mo}:00`, dong: `${dong > mo ? ngay : congNgay(ngay, 1)}T${dong}:00` };
}

/** Khung HH:mm lặp hằng ngày (giờ vàng): khung qua nửa đêm mà bây giờ còn trước giờ kết thúc → khung bắt đầu từ hôm qua. */
function khungHangNgay(bayGio, mo, dong) {
  const ngay = bayGio.slice(0, 10);
  return khungGio(mo > dong && bayGio.slice(11, 16) < dong ? congNgay(ngay, -1) : ngay, mo, dong);
}

/** Giờ đóng THẬT của ca: ca bắt đầu trong ngày đóng mở lúc / trước khi ca này đóng và đóng muộn hơn (nối liền: chưa cài lịch, lịch 00:00 nối
 *  tiếp; chồng nhau) thì nối — MỘT hàm cho `nhan_don` và `hom_nay.dong`, "ngừng trước N phút" không cắt oan giữa hai ca liền. */
function dongThat(ca, cd) {
  let dong = ca.dong;
  for (let i = 0; i <= SO_NGAY_DO; i++) {
    const tiep = caCuaNgay(dong.slice(0, 10), cd);
    if (!tiep || tiep.mo > dong || tiep.dong <= dong) break;
    dong = tiep.dong;
  }
  return dong;
}

/** Quán có đang mở lúc `bayGio` không. `nhan_don` = mở VÀ còn trước (giờ đóng thật − N phút). hom_nay = ca đang mở, không thì ca của hôm nay,
 *  `dong` là giờ đóng thật. */
function dangMo(bayGio, cd) {
  const ngay = bayGio.slice(0, 10);
  const trong = (ca) => ca && ca.mo <= bayGio && bayGio < ca.dong;
  const homQua = caCuaNgay(congNgay(ngay, -1), cd), homNay = caCuaNgay(ngay, cd);
  const ca = trong(homQua) ? homQua : trong(homNay) ? homNay : null;
  let moLai = null;
  if (!ca) {
    for (let i = 0; i <= SO_NGAY_DO && !moLai; i++) {
      const c = caCuaNgay(congNgay(ngay, i), cd);
      if (c && c.mo > bayGio) moLai = c.mo;
    }
  }
  const goc = ca || homNay, dong = goc && dongThat(goc, cd);   // MỘT giờ đóng thật cho nhan_don và hom_nay
  return {
    dang_mo: !!ca,
    nhan_don: !!ca && bayGio < truPhut(dong, cd.ngungTruocPhut),
    hom_nay: goc && (cd.lich || goc.dacBiet) ? { mo: goc.mo, dong } : null,
    mo_lai_luc: moLai,
    thong_bao: ca ? '' : cd.thongBao.replace(/\{gio_mo_lai\}/g, moLai ? inGioMoLai(moLai, ngay) : CHUA_CO_LICH),
  };
}

/** 'HH:mm' nếu mở lại cùng ngày, không thì 'HH:mm DD/MM'. */
const inGioMoLai = (gio, ngay) => gio.slice(11, 16) + (gio.slice(0, 10) === ngay ? '' : ` ${ddMM(gio.slice(0, 10))}`);

/** Kỳ nghỉ = dãy ngày nghỉ LIỀN NHAU: gộp các dòng chồng / sát nhau (dữ liệu cũ ở quầy là mỗi ngày một dòng { ngay } — Tết 7 ngày phải báo
 *  "từ 28/01 đến 03/02", không phải 7 kỳ một ngày); lý do lấy của dòng đầu. Trả về xếp theo ngày bắt đầu. */
function gopKyNghi(ds) {
  const ky = [];
  for (const d of [...ds].sort((a, b) => (a.tu < b.tu ? -1 : a.tu > b.tu ? 1 : 0))) {
    const cuoi = ky[ky.length - 1];
    if (cuoi && d.tu <= congNgay(cuoi.den, 1)) { if (d.den > cuoi.den) cuoi.den = d.den; } else ky.push({ ...d });
  }
  return ky;
}

/** Kỳ nghỉ BẮT ĐẦU sớm nhất trong 1…N ngày tới → câu báo đã điền; không có / N = 0 / câu rỗng → ''. Ngày bắt đầu = hôm nay (hay kỳ đã bắt đầu từ trước):
 *  quán đã nghỉ, `thong_bao` ngoài giờ lo. Tính theo NGÀY, không theo giờ trong ngày. */
function baoNghi(bayGio, cd) {
  const hom = bayGio.slice(0, 10), han = congNgay(hom, cd.baoTruocNgay);
  const ky = gopKyNghi(cd.ngayNghi).find((d) => d.tu > hom && d.tu <= han);
  if (!ky) return '';
  return cd.cauBaoNghi.replace(/\{tu\}/g, () => ddMM(ky.tu)).replace(/\{den\}/g, () => ddMM(ky.den)).replace(/\{ly_do\}/g, () => ky.ly_do).replace(/ {2,}/g, ' ').trim();
}

/** Các dòng nghỉ bung thành từng ngày từ hôm nay trở đi (dạng cũ { ngay, ly_do } mà App đang đọc), bỏ ngày trùng, xếp theo ngày. */
function ngayNghiTuHomNay(hom, cd) {
  const theoNgay = new Map();
  for (const d of cd.ngayNghi) {
    for (let ngay = d.tu > hom ? d.tu : hom; ngay <= d.den; ngay = congNgay(ngay, 1)) if (!theoNgay.has(ngay)) theoNgay.set(ngay, d.ly_do);
  }
  return [...theoNgay.keys()].sort().map((ngay) => ({ ngay, ly_do: theoNgay.get(ngay) }));
}

/** Thân câu trả lời GET /api/kh/gio-hoat-dong. */
function traGioHoatDong(bayGio, cd) {
  return {
    bay_gio: bayGio,
    ...dangMo(bayGio, cd),
    lich_tuan: THU.map((thu) => {
      const d = cd.lich && cd.lich[thu];
      return { thu, mo: d && !d.nghi ? d.mo : null, dong: d && !d.nghi ? d.dong : null, nghi: !!(d && d.nghi) };
    }),
    ngay_nghi: ngayNghiTuHomNay(bayGio.slice(0, 10), cd),
    bao_nghi: baoNghi(bayGio, cd),
  };
}

module.exports = { thuCua, kiemCaiDat, docCaiDat, khungHangNgay, dangMo, traGioHoatDong, CAI_DAT_MOI };
