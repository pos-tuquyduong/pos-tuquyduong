/**
 * QUAN-TT-1 — thông tin quán: MỘT nguồn danh sách ô (trường App ↔ khoá pos_settings ↔ trần độ dài).
 * Ghi: PUT /api/pos/settings (kiemCaiDat — sai một khoá thì không ghi khoá nào). Đọc: GET /api/kh/quan (choWeb).
 * Quầy giữ bản sao trường ↔ khoá ở client/src/utils/thongTinQuan.js O_QUAN (bài thử cong_cu/thu_QUANTT1.js so hai bên).
 * Khoá cũ store_name / store_address / store_phone giữ tên: hoá đơn (client/src/utils/hoaDon.js docChu) đọc chúng.
 */
const { chuanEmail, TOI_DA } = require('./hoSoKhach');   // cùng luật + cùng mã EMAIL_SAI + cùng trần với email khách

// QUAN-TT-2: + 6 ô pháp lý của hộ kinh doanh (chân trang web theo Luật TMĐT) — chỉ thêm ở đây (và bản sao O_QUAN của quầy) là /api/kh/quan tự có.
const KHOA_QUAN = { ten: 'store_name', dia_chi: 'store_address', dien_thoai: 'store_phone', zalo: 'store_zalo', email: 'store_email', ban_do: 'store_ban_do',
  ten_ho_kd: 'store_ten_ho_kd', so_dkhkd: 'store_so_dkhkd', ngay_cap_dkhkd: 'store_ngay_cap_dkhkd', noi_cap_dkhkd: 'store_noi_cap_dkhkd',
  ma_so_thue: 'store_ma_so_thue', nguoi_dai_dien: 'store_nguoi_dai_dien' };
// ký tự của giá trị SẼ LƯU; email: trần của chuanEmail; ma_so_thue: MAU_MST_QUAN
const TRAN_QUAN = { ten: 100, dia_chi: 200, dien_thoai: 50, zalo: 100, ban_do: 500, ten_ho_kd: 150, so_dkhkd: 50, ngay_cap_dkhkd: 30, noi_cap_dkhkd: 150, nguoi_dai_dien: 100 };
const TEN_O = { ten: 'Tên quán', dia_chi: 'Địa chỉ quán', dien_thoai: 'Số điện thoại', zalo: 'Zalo', ban_do: 'Link chỉ đường',   // lời lỗi nói đúng ô (hộp lưu mọi ô một lần)
  ten_ho_kd: 'Tên hộ kinh doanh', so_dkhkd: 'Số GCN đăng ký hộ kinh doanh', ngay_cap_dkhkd: 'Ngày cấp', noi_cap_dkhkd: 'Nơi cấp', nguoi_dai_dien: 'Người đại diện' };
// MST của quán: 10 số · 12 số (hộ kinh doanh / cá nhân dùng số định danh cá nhân) · chi nhánh 0123456789-001. KHÔNG dùng mẫu MST của hồ sơ khách (hoSoKhach.js — không nhận 12 số).
const MAU_MST_QUAN = /^(\d{10}|\d{12}|\d{10}-\d{3})$/;
const TIEN_TO_AN_WEB = 'store_web_an_';   // store_web_an_<trường> = '1' → GET /api/kh/quan trả null (chưa có khoá = hiện)
// Chữ riêng của bill (Cài đặt in bill) mà nút "Dùng theo Thông tin quán" xoá được — PUT /settings với giá trị null = xoá khoá.
const KHOA_CHU_RIENG = ['invoice_chu_ten_quan', 'invoice_chu_dia_chi'];

const loi = (code, error) => ({ loi: { code, error } });

/** Link chỉ đường: https, không tài khoản / cổng, tên miền Google Maps. Hợp lệ → dạng chuẩn (u.href); không → null. */
function chuanBanDo(s) {
  if (!/^https:\/\//i.test(s) || /\s/.test(s)) return null;
  let u;
  try { u = new URL(s); } catch { return null; }
  const maps = /^\/maps(\/|$)/.test(u.pathname);
  const dung = u.hostname === 'maps.app.goo.gl' || u.hostname === 'maps.google.com' || (u.hostname === 'goo.gl' && maps)
    || ((u.hostname === 'google.com' || u.hostname === 'www.google.com') && maps);
  return dung && !u.username && !u.password && !u.port ? u.href : null;
}

/** Kiểm các khoá thông tin quán trong `settings` (PUT /settings). → { loi: { code, error } } | { sach: { khoá: giá trị đã chuẩn } }. */
function kiemCaiDat(settings) {
  const sach = {};
  for (const [truong, khoa] of Object.entries(KHOA_QUAN)) {
    if (!(khoa in settings)) continue;
    if (typeof settings[khoa] !== 'string') return loi('CAI_DAT_KHONG_HOP_LE', 'Thông tin quán phải là chữ');
    let v = settings[khoa].trim();
    if (truong === 'email') {
      if (v && chuanEmail(v)?.loi) return loi('EMAIL_SAI', `Email quán không hợp lệ (tối đa ${TOI_DA.EMAIL} ký tự)`);
    } else if (truong === 'ma_so_thue') {
      if (v && !MAU_MST_QUAN.test(v)) return loi('MST_SAI', 'Mã số thuế gồm 10 số, 12 số (số định danh cá nhân) hoặc dạng chi nhánh 0123456789-001');
    } else {
      if (truong === 'ban_do' && v) {   // dạng chuẩn (u.href mã hoá chữ có dấu → dài hơn chữ gõ): trần kiểm trên đúng thứ sẽ lưu
        v = chuanBanDo(v);
        if (!v) return loi('BAN_DO_SAI', 'Link chỉ đường phải là link Google Maps bắt đầu https:// (maps.app.goo.gl, goo.gl/maps, google.com/maps, maps.google.com)');
      }
      if ([...v].length > TRAN_QUAN[truong]) return loi('QUA_DAI', `${TEN_O[truong]} tối đa ${TRAN_QUAN[truong]} ký tự`);
    }
    sach[khoa] = v;
  }
  const coSai = Object.entries(settings).find(([k, v]) => k.startsWith(TIEN_TO_AN_WEB)
    && !(Object.hasOwn(KHOA_QUAN, k.slice(TIEN_TO_AN_WEB.length)) && ['0', '1'].includes(String(v))));   // hasOwn: `in` lọt toString…
  if (coSai) return loi('CAI_DAT_KHONG_HOP_LE', `Cài đặt ${coSai[0]} chỉ nhận 0 hoặc 1`);
  return { sach };
}

/** Thông tin quán cho App (GET /api/kh/quan): mỗi trường của KHOA_QUAN — trống, chỉ khoảng trắng, chưa có hoặc bị bỏ tích web → null. */
async function choWeb(query) {
  const khoa = Object.entries(KHOA_QUAN).flatMap(([t, k]) => [k, TIEN_TO_AN_WEB + t]);
  const cai = Object.fromEntries((await query(`SELECT key, value FROM pos_settings WHERE key IN (${khoa.map(() => '?').join(', ')})`, khoa)).map((r) => [r.key, r.value]));
  return Object.fromEntries(Object.entries(KHOA_QUAN).map(([t, k]) => [t, String(cai[TIEN_TO_AN_WEB + t]) === '1' ? null : String(cai[k] ?? '').trim() || null]));
}

module.exports = { KHOA_QUAN, TRAN_QUAN, TIEN_TO_AN_WEB, KHOA_CHU_RIENG, chuanBanDo, kiemCaiDat, choWeb };
