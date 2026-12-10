/**
 * VIEC-DUYET-1 — phép tính THUẦN của mục Việc (không đọc / ghi CSDL): loại yêu cầu, mặc định cài đặt, ai được duyệt, lý do, mốc hết hạn.
 * Bài thử cong_cu/thu_VIECDUYET1.js gọi thẳng. Giờ = chuỗi giờ VN 'YYYY-MM-DDTHH:mm:ss' (getNow) — cộng / so bằng phép UTC thuần trên chuỗi đó.
 */

// Loại xin quyết. `am` = mã việc kêu ở utils/amThanh.js VIEC (tiếng theo loại — một nguồn với màn Âm thanh). Thêm loại = thêm một dòng.
const LOAI = {
  in_gift: { ten: 'In lại gift card', am: 'duyet_gift', macDinh: { ai_duyet: 'ql', de_biet: 1, het_han_phut: 30, im_ngoai_gio: 0 } },
  phieu_kho: { ten: 'Phiếu kho chờ duyệt', am: 'duyet_kho', macDinh: { ai_duyet: 'ql', de_biet: 0, het_han_phut: null, im_ngoai_gio: 0 } },
  // HUY-LIEN-2 B6 (chủ quán 08.12): ai tự huỷ đơn giao khách chưa tài khoản "đã hoàn tiền ngoài máy" = ai duyệt loại này (utils/giaoHang.js cachHuyDon)
  huy_hoan_ngoai_may: { ten: 'Huỷ đơn giao khách chưa tài khoản', am: 'duyet_huy', macDinh: { ai_duyet: 'chu', de_biet: 1, het_han_phut: 30, im_ngoai_gio: 0 } },
};
const AI_DUYET = ['ql', 'chu'];             // ql = Quản lý hoặc chủ quán · chu = Chỉ chủ quán
const HET_HAN_PHUT = { min: 5, max: 240 };
const LY_DO = { mat_phieu: 'Khách yêu cầu in lại (mất phiếu)', may_in_loi: 'Máy in lỗi, phiếu không ra', khac: 'Khác', chu_in_thang: 'Chủ quán in thẳng ở quầy' };
const LY_DO_XIN = ['mat_phieu', 'may_in_loi', 'khac'];   // chu_in_thang chỉ máy chủ ghi
const LY_DO_TOI_DA = 100;

/** Cài đặt đầy đủ của mọi loại: dòng CSDL (có thể thiếu) đè lên mặc định. */
function gopCaiDat(dong) {
  const theoLoai = new Map((dong || []).map((d) => [d.loai, d]));
  return Object.fromEntries(Object.entries(LOAI).map(([ma, l]) => {
    const d = theoLoai.get(ma) || {};
    const cd = { ...l.macDinh };
    if (AI_DUYET.includes(d.ai_duyet)) cd.ai_duyet = d.ai_duyet;
    if (d.de_biet != null) cd.de_biet = Number(d.de_biet) === 1 ? 1 : 0;
    if (d.im_ngoai_gio != null) cd.im_ngoai_gio = Number(d.im_ngoai_gio) === 1 ? 1 : 0;
    if (l.macDinh.het_han_phut != null && Number.isInteger(Number(d.het_han_phut)) && Number(d.het_han_phut) >= HET_HAN_PHUT.min) cd.het_han_phut = Number(d.het_han_phut);
    return [ma, cd];
  }));
}

/** Thân PUT /cai-dat → { thay: { loai: { trường: giá trị } } } | { loi }. Chỉ trường gửi lên mới đổi; sai một trường thì không đổi gì. */
function kiemCaiDat(than) {
  if (!than || typeof than !== 'object' || Array.isArray(than)) return { loi: 'Thiếu cài đặt' };
  const thay = {};
  for (const [ma, cd] of Object.entries(than)) {
    if (!LOAI[ma] || !cd || typeof cd !== 'object') return { loi: `Loại việc không có: ${ma}` };
    const t = {};
    if ('ai_duyet' in cd) { if (!AI_DUYET.includes(cd.ai_duyet)) return { loi: 'Ai duyệt: "Quản lý hoặc chủ quán" hoặc "Chỉ chủ quán"' }; t.ai_duyet = cd.ai_duyet; }
    for (const o of ['de_biet', 'im_ngoai_gio']) {
      if (o in cd) { if (![0, 1, true, false].includes(cd[o])) return { loi: `Ô ${o} chỉ bật / tắt` }; t[o] = cd[o] === 1 || cd[o] === true ? 1 : 0; }
    }
    if ('het_han_phut' in cd) {
      const p = cd.het_han_phut;
      if (LOAI[ma].macDinh.het_han_phut == null || !Number.isInteger(p) || p < HET_HAN_PHUT.min || p > HET_HAN_PHUT.max) {
        return { loi: `Hết hạn từ ${HET_HAN_PHUT.min} đến ${HET_HAN_PHUT.max} phút` };
      }
      t.het_han_phut = p;
    }
    thay[ma] = t;
  }
  return { thay };
}

/** Vai trò này được duyệt loại có cài đặt `cd` không (chủ quán luôn được; quản lý khi "Quản lý hoặc chủ quán"; vai trò khác không). */
const duocDuyet = (vaiTro, cd) => vaiTro === 'owner' || (vaiTro === 'manager' && cd?.ai_duyet === 'ql');

/** Lý do người xin chọn → { ly_do_ma, ly_do } | { loi }. "Khác" bắt ghi ngắn; lựa chọn có sẵn không cần chữ. */
function kiemLyDo(ma, chu) {
  if (!LY_DO_XIN.includes(ma)) return { loi: 'Chọn lý do: khách yêu cầu in lại, máy in lỗi, hoặc Khác' };
  const g = typeof chu === 'string' ? chu.trim() : '';
  if (g.length > LY_DO_TOI_DA) return { loi: `Lý do tối đa ${LY_DO_TOI_DA} ký tự` };
  if (ma === 'khac' && !g) return { loi: 'Chọn "Khác" thì ghi ngắn lý do' };
  return { ly_do_ma: ma, ly_do: g || null };
}

/** Lời lý do hiện cho người: lựa chọn có sẵn; "Khác" → chữ người ghi. */
const tenLyDo = (y) => (y.ly_do_ma === 'khac' ? y.ly_do || 'Khác' : LY_DO[y.ly_do_ma] || y.ly_do_ma) + (y.ly_do && y.ly_do_ma !== 'khac' ? ` — ${y.ly_do}` : '');

const congPhut = (luc, phut) => new Date(Date.parse(luc + 'Z') + phut * 60000).toISOString().slice(0, 19);
/** Còn hạn khi mốc hết hạn LỚN HƠN lúc xét (đúng mốc = hết — cùng quy ước gift card). */
const conHan = (hetHan, luc) => hetHan > luc;
/** Số phút còn lại tới mốc hết hạn (làm tròn lên, không âm) — "Đã gửi, chờ duyệt (còn n phút)". */
const conPhut = (hetHan, luc) => Math.max(0, Math.ceil((Date.parse(hetHan + 'Z') - Date.parse(luc + 'Z')) / 60000));
const choPhut = (xinLuc, luc) => Math.max(0, Math.floor((Date.parse(luc + 'Z') - Date.parse(xinLuc + 'Z')) / 60000));
/** Im lặng (chỉ hiện số) khi loại bật "im lặng ngoài giờ" và quán đang đóng. */
const imLang = (cd, dangMo) => Number(cd?.im_ngoai_gio) === 1 && !dangMo;

module.exports = { LOAI, AI_DUYET, HET_HAN_PHUT, LY_DO, LY_DO_TOI_DA, gopCaiDat, kiemCaiDat, duocDuyet, kiemLyDo, tenLyDo, congPhut, conHan, choPhut, conPhut, imLang };
