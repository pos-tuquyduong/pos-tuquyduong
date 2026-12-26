/**
 * VIEC-DUYET-1 — phép tính THUẦN của mục Việc (không đọc / ghi CSDL): loại yêu cầu, mặc định cài đặt, ai được duyệt, lý do, mốc hết hạn.
 * Bài thử cong_cu/thu_VIECDUYET1.js gọi thẳng. Giờ = chuỗi giờ VN 'YYYY-MM-DDTHH:mm:ss' (getNow) — cộng / so bằng phép UTC thuần trên chuỗi đó.
 */
const { TEN_CACH } = require('../hoan/tinh');   // HOAN-TIEN-2: tên cách hoàn — một nguồn

// Loại xin quyết. `am` = mã việc kêu ở utils/amThanh.js VIEC (tiếng theo loại — một nguồn với màn Âm thanh). Thêm loại = thêm một dòng.
// `tien` (QUYEN-THEM-1, soát bảo mật): duyệt / làm thẳng loại này là việc tiền (phiếu mục 6 quyền tiền, mục 7 chỉ chủ quán) — CHỈ chủ quán sửa cài đặt của
// loại (PUT /viec/cai-dat), quản lý được trao "Cài đặt giao việc" không tự mở được (vd đặt chinh_vi "Quản lý hoặc chủ quán" rồi tự chỉnh ví).
const LOAI = {
  in_gift: { ten: 'In lại gift card', am: 'duyet_gift', tien: true, macDinh: { ai_duyet: 'ql', de_biet: 1, het_han_phut: 30, im_ngoai_gio: 0 } },
  phieu_kho: { ten: 'Phiếu kho chờ duyệt', am: 'duyet_kho', macDinh: { ai_duyet: 'ql', de_biet: 0, het_han_phut: null, im_ngoai_gio: 0 } },
  // CAN-DUYET-2: ba việc trước chỉ chủ quán + PIN ở quầy. Duyệt chạy ĐÚNG hàm của route cũ (duLieu.lamViec). khoaAiDuyet: máy chủ không cho đổi (CLAUDE.md §5.6).
  chinh_vi: { ten: 'Chỉnh số dư ví bằng tay', am: 'duyet_tien', tien: true, macDinh: { ai_duyet: 'chu', de_biet: 1, het_han_phut: 240, im_ngoai_gio: 0 } },
  kim_cuong: { ten: 'Cấp / thu hồi hạng chỉ cấp (Kim Cương)', am: 'duyet_tien', tien: true, khoaAiDuyet: 'chu',
    macDinh: { ai_duyet: 'chu', de_biet: 0, het_han_phut: 240, im_ngoai_gio: 0 } },
  huy_gift: { ten: 'Huỷ gift card', am: 'duyet_tien', tien: true, macDinh: { ai_duyet: 'chu', de_biet: 1, het_han_phut: 240, im_ngoai_gio: 0 } },
  // HUY-LIEN-2 B6 (chủ quán 08.12): ai tự huỷ đơn giao khách chưa tài khoản "đã hoàn tiền ngoài máy" = ai duyệt loại này (utils/giaoHang.js cachHuyDon)
  huy_hoan_ngoai_may: { ten: 'Huỷ đơn giao khách chưa tài khoản', am: 'duyet_huy', tien: true, macDinh: { ai_duyet: 'chu', de_biet: 1, het_han_phut: 30, im_ngoai_gio: 0 } },
  // DONVI-1b (chủ quán Q6 26.12): huỷ đơn của hộ kinh doanh KHÁC hộ đang bán — người không có quyền thêm `quyenThem` gửi đích danh một người có quyền (khuôn
  // vuot_cap_ma; `quyenThem` = QT_DON_HO_KHAC của utils/quyenThem.js — bài thử so bằng); duyệt = CHÍNH hàm huỷ của quầy (duLieu.duyetHuy)
  huy_ho_khac: { ten: 'Huỷ đơn của hộ kinh doanh khác', am: 'duyet_huy', tien: true, khoaAiDuyet: 'ql', quyenThem: 'qt_don_ho_khac',
    macDinh: { ai_duyet: 'ql', de_biet: 1, het_han_phut: 30, im_ngoai_gio: 0 } },
  // GIAO-VIEC-1: việc được giao — không ai duyệt loại này; het_han_phut = số phút NHẮC trước hạn (chủ quán chốt 15), im_ngoai_gio = im ngoài giờ mở cửa
  // LAM-LAI-1: làm lại ly vượt hạn mức dùng nội bộ — người gửi CHỌN người duyệt (pos_yeu_cau.nguoi_duyet_chon); duyệt = kho/lamLai.thucHien
  lam_lai: { ten: 'Làm lại ly (vượt hạn mức nội bộ)', am: 'duyet_kho', macDinh: { ai_duyet: 'ql', de_biet: 0, het_han_phut: 30, im_ngoai_gio: 0 } },
  // HOAN-TIEN-2 (chủ quán duyệt Q2 17.12): hoàn tiền mặt / CK / vào tài khoản — người gửi CHỌN người duyệt; duyệt = hoan/duLieu.thucHien
  hoan_tien: { ten: 'Hoàn tiền', am: 'duyet_tien', tien: true, macDinh: { ai_duyet: 'ql', de_biet: 1, het_han_phut: 240, im_ngoai_gio: 0 } },
  // TANG-TAY-1 (chủ quán 13.12): tặng điểm / voucher tay — chỉ chủ quán DUYỆT (khoá). `quyen` = ô "Ai được làm gì": quản lý có ô làm thẳng bằng PIN duyệt
  tang_tay: { ten: 'Tặng điểm / voucher tay', am: 'duyet_tien', tien: true, quyen: 'tang_tay', khoaAiDuyet: 'chu',
    macDinh: { ai_duyet: 'chu', de_biet: 1, het_han_phut: 240, im_ngoai_gio: 0 } },
  // OTP-QUAY-2 (chủ quán duyệt 24.12): cấp thêm mã đăng nhập App khi người cấp / SĐT đã đủ trần ngày; duyệt = MỘT mã (utils/capMaQuay.js).
  // Chủ quán 25.12: người duyệt = người được trao ĐÍCH DANH quyền thêm `quyenThem` ("Cấp mã App" — utils/quyenThem.js) + chủ quán; người xin chọn một người
  // (LOAI_CHON). khoaAiDuyet 'ql' = vai quản lý qua cổng vai (duocDuyet), rồi lọc đích danh (duLieu.coMaThem). Không ai làm thẳng (duLieu.cachLamLoai).
  // `quyenThem` = QT_CAP_MA_APP của utils/quyenThem.js (file này thuần, không nạp CSDL → viết chuỗi; bài thử Q0 so bằng).
  vuot_cap_ma: { ten: 'Cấp thêm mã đăng nhập App (quá giới hạn ngày)', am: 'duyet_tien', khoaAiDuyet: 'ql', quyenThem: 'qt_cap_ma_app',
    macDinh: { ai_duyet: 'ql', de_biet: 0, het_han_phut: 30, im_ngoai_gio: 0 } },
  giao_viec: { ten: 'Việc được giao', am: 'viec_moi', khongDuyet: true, macDinh: { ai_duyet: 'ql', de_biet: 0, het_han_phut: 15, im_ngoai_gio: 1 } },
};
const LOAI_LAM = ['chinh_vi', 'kim_cuong', 'huy_gift', 'tang_tay', 'vuot_cap_ma'];   // loại có nút làm thẳng / xin qua POST /viec/yeu-cau { loai } (tang_tay, vuot_cap_ma: chỉ cửa này)
// QUYEN-THEM-1 luật 12 (Q11): loại mà người XIN chọn MỘT người duyệt (mặc định chủ quán) — GET /viec/nguoi-duyet, xinIn, xinViec đọc CÙNG danh sách.
// QUYEN-THEM-2 (chủ quán duyệt 24.12): + phiếu kho chờ duyệt (người tạo phiếu chọn — cột kho_phieu.nguoi_duyet_chon) + xin huỷ đơn giao khách chưa tài khoản.
const LOAI_CHON = ['in_gift', 'chinh_vi', 'huy_gift', 'phieu_kho', 'huy_hoan_ngoai_may', 'vuot_cap_ma', 'huy_ho_khac'];   // OTP-QUAY-2: + cấp mã App quá giới hạn ngày
/** LAM-LAI-1 — MỘT vị từ SQL "dòng này người xem được thấy / duyệt": không chọn ai (như cũ) · chọn đúng người xem · chủ quán. Hai dấu ? = người, vai trò.
 *  QUYEN-THEM-2: dời về đây (thuần) để yêu cầu xin (pos_yeu_cau) và phiếu kho (kho_phieu) dùng CÙNG một câu. */
const CHON = "(nguoi_duyet_chon IS NULL OR nguoi_duyet_chon = ? OR ? = 'owner')";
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
    if (l.khoaAiDuyet) cd.ai_duyet = l.khoaAiDuyet;   // dòng CSDL cũ / sửa tay không mở khoá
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
    if (LOAI[ma].khoaAiDuyet && 'ai_duyet' in t && t.ai_duyet !== LOAI[ma].khoaAiDuyet) return { loi: `${LOAI[ma].ten}: ${LOAI[ma].quyenThem ? 'người được trao quyền duyệt' : 'chỉ chủ quán duyệt'} (cố định)` };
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

/** CAN-DUYET-2 — MỘT vị từ cho nút cũ, cổng xin và nhịp hỏi: 'pin' (chủ quán làm thẳng bằng PIN) · 'mat_khau' (quản lý khi loại cài "Quản lý hoặc
 *  chủ quán": làm ngay bằng PIN duyệt của mình (QUYEN-THEM-1; nhãn 'mat_khau' giữ tên cũ) — xin + duyệt một giao dịch) · 'xin' (gửi vào Cần duyệt).
 *  TANG-TAY-1: `coQuyenLam` (loại có `quyen` — duLieu.cachLamLoai đọc ô "Ai được làm gì") thay vế "Quản lý hoặc chủ quán"; nhân viên luôn xin (Q2). */
const cachLam = (vaiTro, cd, coQuyenLam) => (vaiTro === 'owner' ? 'pin'
  : vaiTro === 'manager' && (coQuyenLam ?? cd?.ai_duyet === 'ql') ? 'mat_khau' : 'xin');

const tien = (n) => `${n < 0 ? '−' : ''}${String(Math.abs(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}đ`;
/** Một dòng mô tả yêu cầu cho hộp / để biết / màn (y.du_lieu đã đọc JSON). */
function moTa(y) {
  const d = y.du_lieu || {};
  if (y.loai === 'chinh_vi') return `Chỉnh ví ${y.khach_sdt}${d.ten ? ` (${d.ten})` : ''}: ${d.so_tien > 0 ? '+' : ''}${tien(d.so_tien)}`;
  if (y.loai === 'kim_cuong') {
    return d.viec === 'cap' ? `Cấp hạng ${d.ten_hang} ${d.so_thang ? `${d.so_thang} tháng` : 'không thời hạn'} cho ${y.khach_sdt}` : `Thu hồi hạng ${d.ten_hang} của ${y.khach_sdt}`;
  }
  if (y.loai === 'huy_ho_khac') return `Huỷ đơn ${y.ma_cuoi} của ${d.ten_ho || 'hộ khác'} · ${tien(d.tong)}`;
  if (y.loai === 'huy_gift') return `Huỷ gift card ••••${y.ma_cuoi}`;
  if (y.loai === 'lam_lai') return `Làm lại ${d.so_ly || ''} ly · đơn ${d.ma_don || y.ma_cuoi}`;
  if (y.loai === 'hoan_tien') return `Hoàn ${tien(d.so_tien)} ${TEN_CACH[d.cach] || ''} · đơn ${d.ma_don || y.ma_cuoi}`;
  if (y.loai === 'tang_tay') return `Tặng ${d.kieu === 'voucher' ? `voucher ${d.ten_mau || ''}` : `${d.so_diem} điểm`} cho ${y.khach_sdt}`;
  if (y.loai === 'vuot_cap_ma') return `Cấp thêm 1 mã đăng nhập App cho ${y.khach_sdt} (người xin: ${y.nguoi_xin})`;
  return `${LOAI[y.loai]?.ten || y.loai} ••••${y.ma_cuoi}`;
}

/** Lý do người xin chọn → { ly_do_ma, ly_do } | { loi }. "Khác" bắt ghi ngắn; lựa chọn có sẵn không cần chữ. */
function kiemLyDo(ma, chu) {
  if (!LY_DO_XIN.includes(ma)) return { loi: 'Chọn lý do: khách yêu cầu in lại, máy in lỗi, hoặc Khác' };
  const g = typeof chu === 'string' ? chu.trim() : '';
  if (g.length > LY_DO_TOI_DA) return { loi: `Lý do tối đa ${LY_DO_TOI_DA} ký tự` };
  if (ma === 'khac' && !g) return { loi: 'Chọn "Khác" thì ghi ngắn lý do' };
  return { ly_do_ma: ma, ly_do: g || null };
}

/** Lời lý do hiện cho người: lựa chọn có sẵn; "Khác" → chữ người ghi. */
const tenLyDo = (y) => (!LY_DO[y.ly_do_ma] ? y.ly_do || ''   // CAN-DUYET-2: loại mới — lý do người gõ
  : (y.ly_do_ma === 'khac' ? y.ly_do || 'Khác' : LY_DO[y.ly_do_ma]) + (y.ly_do && y.ly_do_ma !== 'khac' ? ` — ${y.ly_do}` : ''));

const congPhut = (luc, phut) => new Date(Date.parse(luc + 'Z') + phut * 60000).toISOString().slice(0, 19);
/** Còn hạn khi mốc hết hạn LỚN HƠN lúc xét (đúng mốc = hết — cùng quy ước gift card). */
const conHan = (hetHan, luc) => hetHan > luc;
/** Số phút còn lại tới mốc hết hạn (làm tròn lên, không âm) — "Đã gửi, chờ duyệt (còn n phút)". */
const conPhut = (hetHan, luc) => Math.max(0, Math.ceil((Date.parse(hetHan + 'Z') - Date.parse(luc + 'Z')) / 60000));
const choPhut = (xinLuc, luc) => Math.max(0, Math.floor((Date.parse(luc + 'Z') - Date.parse(xinLuc + 'Z')) / 60000));
/** Im lặng (chỉ hiện số) khi loại bật "im lặng ngoài giờ" và quán đang đóng. */
const imLang = (cd, dangMo) => Number(cd?.im_ngoai_gio) === 1 && !dangMo;

// ── TANG-TAY-1: tặng điểm / voucher tay ──
const TANG_TAY = { DIEM_TOI_DA: 100, TRAN: 100000 };   // trần điểm mỗi lần: mặc định (chủ quán Q1 18.12) · số lớn nhất Cài đặt nhận
const KHOA_TRAN_TANG = 'tang_tay_diem_toi_da';          // khoá Cài đặt (pos_settings) — CHỈ chủ quán ghi (routes/settings.js)
const LY_DO_TANG = { min: 3, max: 100 };
/** Giá trị trần là số nguyên 1…TRAN (chuỗi số hoặc số) — MỘT vị từ cho cổng ghi Cài đặt và chỗ đọc trần (viec/tangTay.js). */
const tranHopLe = (v) => /^\d+$/.test(String(v ?? '').trim()) && Number(v) >= 1 && Number(v) <= TANG_TAY.TRAN;
/** Thân tặng (không đọc CSDL) → { kieu, soDiem | mauId, lyDo } | { loi: [http, code, lời] }. Lý do bắt buộc (nội bộ — khách chỉ thấy "Quán tặng"). */
function kiemTang(b) {
  const lyDo = typeof b?.ly_do === 'string' ? b.ly_do.normalize('NFC').replace(/\s+/g, ' ').trim() : '';
  if (lyDo.length < LY_DO_TANG.min || lyDo.length > LY_DO_TANG.max) return { loi: [400, 'CAN_LY_DO', `Ghi lý do tặng (${LY_DO_TANG.min}–${LY_DO_TANG.max} ký tự)`] };
  if (b.kieu === 'diem') {
    return Number.isInteger(b.so_diem) && b.so_diem > 0 ? { kieu: 'diem', soDiem: b.so_diem, lyDo } : { loi: [400, 'SO_DIEM_SAI', 'Số điểm tặng là số nguyên dương'] };
  }
  if (b.kieu === 'voucher') {
    return Number.isInteger(b.mau_id) && b.mau_id > 0 ? { kieu: 'voucher', mauId: b.mau_id, lyDo } : { loi: [400, 'MAU_KHONG_DUNG_DUOC', 'Chọn một mẫu voucher đang bật'] };
  }
  return { loi: [400, 'YEU_CAU_KHONG_HOP_LE', 'Chọn tặng Điểm hoặc Voucher'] };
}

// ── GIAO-VIEC-1: giao việc cho nhân viên ──
const AI_XEM = ['rieng', 'ql', 'tat_ca'];   // Riêng người làm · + Quản lý (mặc định — chủ quán chốt Q3) · Cả quán
const GIAO_NHOM = ['sang', 'toi', 'tat_ca'];   // nhóm giao của Kho (kho/tinh.js GIAO_VIEC); giao một người lưu giao = 'nv' + nguoi_nhan
const GIU_ANH_NGAY = 30;     // ảnh khi xong giữ 30 ngày rồi dọn ẢNH (dòng việc ở lại) — Đề xuất B
const GIU_DONG_THANG = 12;   // dòng việc giao giữ 12 tháng
const TEN_TOI_DA = 120, GHI_CHU_TOI_DA = 300;
const GIO = /^([01]\d|2[0-3]):[0-5]\d$/;
const NGAY = /^\d{4}-\d{2}-\d{2}$/;

/** Người làm của việc: giao một người → đúng người đó; Cả quán → mọi người; ca sáng / tối → NHÂN VIÊN (đã chọn ca hôm nay thì đúng ca; chưa chọn → cả hai
 *  ca — khác Kho, nơi hai ca + chưa chọn thì không thấy việc ca). Quản lý không chọn được ca nên KHÔNG là người làm việc ca (vòng soát 2; đề xuất ở Phát hiện của viec/GIAO-VIEC-1). */
const laNguoiLam = (v, { nguoi, vaiTro, ca }) => (v.nguoi_nhan ? v.nguoi_nhan === nguoi
  : v.giao === 'tat_ca' || (vaiTro === 'staff' && (v.giao === 'sang' || v.giao === 'toi') && (!ca || ca === v.giao)));
/** MỘT vị từ xem cho danh sách, ảnh, nhắc: chủ quán · người giao · người làm · "+ Quản lý" với quản lý · "Cả quán". */
const xemDuoc = (v, ai) => ai.vaiTro === 'owner' || v.nguoi_giao === ai.nguoi || laNguoiLam(v, ai)
  || (v.ai_xem === 'ql' && ai.vaiTro === 'manager') || v.ai_xem === 'tat_ca';
/** Quá hạn khi bây giờ ĐÃ QUA mốc (đúng mốc chưa quá — cùng quy ước quaGio của Kho). */
const quaHan = (v, luc) => !v.xong_luc && !!v.han_luc && luc > v.han_luc;
/** Nhắc: 'qua' sau mốc hạn · 'sap' từ (hạn − phút) tới đúng hạn · null còn lại / đã xong / không hạn. */
const trangThaiNhac = (v, luc, phut) => (v.xong_luc || !v.han_luc ? null : quaHan(v, luc) ? 'qua' : luc >= congPhut(v.han_luc, -phut) ? 'sap' : null);
/** Mốc dọn: ảnh gửi lúc <= mốc ảnh thì xoá (đúng 30 ngày = xoá); dòng giao có ngày < mốc dòng thì xoá (đúng 12 tháng = giữ). */
function mocDon(luc) {
  const t = Number(luc.slice(0, 4)) * 12 + Number(luc.slice(5, 7)) - 1 - GIU_DONG_THANG;
  return { anh: congPhut(luc, -GIU_ANH_NGAY * 1440), dong: `${Math.floor(t / 12)}-${String((t % 12) + 1).padStart(2, '0')}${luc.slice(7, 10)}` };
}

/** Hạn người giao chọn → { han_luc, gio_han } | { loi }. Máy chủ tự tính theo `luc` (không tin giờ máy gửi). dong = giờ đóng cửa hôm nay (null = chưa cài).
 *  "Cuối ca": việc một lần hạn đúng giờ đóng (kể cả qua nửa đêm); gio_han (giờ trong ngày cho việc LẶP) = giờ đóng nếu cùng ngày, đóng qua nửa đêm → 23:59. */
function tinhHan(han, luc, dong) {
  const h = han || { kieu: 'khong' }, ngay = luc.slice(0, 10);
  if (h.kieu === 'khong') return { han_luc: null, gio_han: null };
  if (h.kieu === 'mot_gio') return { han_luc: congPhut(luc, 60), gio_han: null };
  if (h.kieu === 'truoc') return GIO.test(h.gio) ? { han_luc: `${ngay}T${h.gio}:00`, gio_han: h.gio } : { loi: 'Giờ hạn dạng HH:mm (00:00–23:59)' };
  if (h.kieu === 'cuoi_ca') { const c = dong || `${ngay}T23:59:00`; return { han_luc: c, gio_han: c.slice(0, 10) === ngay ? c.slice(11, 16) : '23:59' }; }
  if (h.kieu === 'ngay') {
    if (!NGAY.test(h.ngay) || h.ngay < ngay || Number.isNaN(Date.parse(h.ngay + 'T00:00:00Z'))) return { loi: 'Chọn ngày hạn từ hôm nay trở đi' };
    if (h.gio != null && h.gio !== '' && !GIO.test(h.gio)) return { loi: 'Giờ hạn dạng HH:mm (00:00–23:59)' };
    return { han_luc: `${h.ngay}T${h.gio || '23:59'}:00`, gio_han: null };
  }
  return { loi: 'Hạn: Trong 1 giờ, Trước giờ, Cuối ca, Chọn ngày hoặc không hạn' };
}

/** Thân POST /viec/giao → việc đã chuẩn hoá | { loi }. Lặp lại chỉ đi với hạn theo giờ trong ngày (Trước giờ / Cuối ca) hoặc không hạn. */
function kiemGiao(b, luc, dong) {
  const ten = String(b?.ten ?? '').normalize('NFC').trim().replace(/\s+/g, ' ');
  if (!ten || ten.length > TEN_TOI_DA) return { loi: `Việc gì? (1–${TEN_TOI_DA} ký tự)` };
  const ghiChu = typeof b.ghi_chu === 'string' && b.ghi_chu.trim() ? b.ghi_chu.trim() : null;
  if (ghiChu && ghiChu.length > GHI_CHU_TOI_DA) return { loi: `Ghi chú tối đa ${GHI_CHU_TOI_DA} ký tự` };
  if (b.giao !== 'nguoi' && !GIAO_NHOM.includes(b.giao)) return { loi: 'Giao cho: một nhân viên, Ca sáng, Ca tối hoặc Cả quán' };
  if (b.giao === 'nguoi' && (typeof b.nguoi_nhan !== 'string' || !b.nguoi_nhan)) return { loi: 'Chọn người nhận việc' };
  const aiXem = b.ai_xem ?? 'ql';
  if (!AI_XEM.includes(aiXem)) return { loi: 'Ai xem được: Riêng người làm, + Quản lý hoặc Cả quán' };
  const han = tinhHan(b.han, luc, dong);
  if (han.loi) return han;
  const lap = b.lap?.kieu || 'khong';
  let thuLap = null;
  if (lap === 'thu') {
    const thu = Array.isArray(b.lap.thu) ? [...new Set(b.lap.thu)] : [];
    if (!thu.length || !thu.every((t) => Number.isInteger(t) && t >= 2 && t <= 8)) return { loi: 'Chọn thứ lặp lại (Thứ Hai … Chủ nhật)' };
    thuLap = thu.sort((x, y) => x - y).join(',');
  } else if (lap !== 'khong' && lap !== 'ngay') return { loi: 'Lặp lại: Không, Hằng ngày hoặc theo thứ' };
  if (lap !== 'khong' && han.han_luc && !han.gio_han) return { loi: 'Việc lặp lại chọn hạn "Trước giờ" hoặc "Cuối ca"' };
  return { ten, ghi_chu: ghiChu, giao: b.giao === 'nguoi' ? 'nv' : b.giao, nguoi_nhan: b.giao === 'nguoi' ? b.nguoi_nhan : null, ai_xem: aiXem,
    can_anh: b.can_anh ? 1 : 0, can_kiem: b.can_kiem ? 1 : 0, ...han, lap: lap !== 'khong', thu_lap: thuLap };
}

module.exports = { LOAI, LOAI_LAM, LOAI_CHON, CHON, cachLam, tien, moTa, AI_DUYET, HET_HAN_PHUT, LY_DO, LY_DO_TOI_DA, gopCaiDat, kiemCaiDat, duocDuyet, kiemLyDo, tenLyDo, congPhut, conHan, choPhut, conPhut, imLang,
  AI_XEM, GIAO_NHOM, GIU_ANH_NGAY, GIU_DONG_THANG, laNguoiLam, xemDuoc, quaHan, trangThaiNhac, mocDon, tinhHan, kiemGiao, TANG_TAY, KHOA_TRAN_TANG, tranHopLe, kiemTang };
