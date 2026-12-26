/**
 * VIEC-DUYET-1 — đọc / ghi CSDL của mục Việc: yêu cầu xin quyết (pos_yeu_cau — in_gift; CAN-DUYET-2 thêm chinh_vi · kim_cuong · huy_gift; HUY-LIEN-2 B6:
 * huy_hoan_ngoai_may — xin duyệt huỷ đơn giao khách chưa tài khoản, QUYEN-THEM-2: gửi đích danh một người), cài đặt việc (pos_viec_cai_dat), sổ in của thẻ. Huỷ đơn GỌI hàm huỷ của
 * quầy (routes/orders.js huyDonTrongGiaoDich).
 * Hàm nhận `csdl` = module database hoặc giao dịch (cùng query / queryOne / run). Luật gift card (trạng thái thẻ, ghi lần in) GỌI utils/giftCard.js; lệnh in
 * GỌI utils/hangDoiIn.js; phiếu kho chờ duyệt ĐỌC qua kho/duLieu.js — không chép luật.
 * Mã gift đầy đủ không bao giờ ra khỏi đây: yêu cầu chỉ mang ma_cuoi (4 ký tự cuối).
 */
const tinh = require('./tinh');
const G = require('../utils/giftCard');
const H = require('../utils/hangDoiIn');
const kho = require('../kho/duLieu');
const V = require('../routes/wallets');      // CAN-DUYET-2: kiemChinhVi / chinhVi / khaDungVi — luật ví MỘT chỗ
const M = require('../routes/membership');   // CAN-DUYET-2: kiemHang / ghiDongThe — luật hạng MỘT chỗ
const { ghiNhatKy } = require('../utils/nhatKyDon');
const { coQuyen } = require('../middleware/auth');   // HOAN-TIEN-2 C2: MỘT vị từ quyền với checkPermission
const { duocLam, duocLamDong, QT_DON_HO_KHAC } = require('../utils/quyenThem');   // OTP-QUAY-2: quyền đích danh của loại có `quyenThem` — CÙNG vị từ với cửa cấp mã (duocLam)
const { tien: tienHoan, TEN_CACH } = require('../hoan/tinh');   // HOAN-TIEN-2: lời nhật ký đơn của yêu cầu hoàn
const tangTay = require('./tangTay');   // TANG-TAY-1: kiểm + MỘT hàm ghi của việc tặng điểm / voucher tay
const vuotCapMa = require('./vuotCapMa');   // OTP-QUAY-2: xin cấp thêm mã đăng nhập App quá trần ngày

const loi = (http, code, error) => ({ loi: [http, code, error] });
const gioPhut = (luc) => (luc ? `${luc.slice(11, 16)} ${luc.slice(8, 10)}/${luc.slice(5, 7)}` : '');
/** Trạng thái THẬT lúc xét — dòng 'cho' quá hạn đọc là het_han dù chưa ai ghi (một dấu ? = lúc xét). */
const TT = "CASE WHEN trang_thai = 'cho' AND het_han <= ? THEN 'het_han' ELSE trang_thai END";
const COT = `id, loai, doi_tuong_id, khach_sdt, ma_cuoi, ly_do_ma, ly_do, nguoi_xin, xin_luc, het_han, ${TT} AS trang_thai, nguoi_xu_ly, xu_ly_luc,
  ly_do_tu_choi, lan_in, lenh_in_id, cach_hoan, do_da_pha, du_lieu, nguoi_duyet_chon`;
const { CHON } = tinh;   // LAM-LAI-1 — MỘT vị từ "người xem được thấy / duyệt" (QUYEN-THEM-2: cùng câu với phiếu kho — viec/tinh.js)
const HUY = 'huy_hoan_ngoai_may';
const HUY_HO = 'huy_ho_khac';   // DONVI-1b: huỷ đơn của hộ kinh doanh khác — cùng đường xin huỷ, cùng hàm huỷ
const LOAI_HUY = [HUY, HUY_HO];
const laHuy = (loai) => LOAI_HUY.includes(loai);
const LY_DO_TOI_DA = 240;   // lý do xin huỷ: docLyDoHuy cắt lý do đơn ở 300 — chừa chỗ cho "· xin: <người xin>" lúc duyệt
// Lỗi của hàm huỷ lúc duyệt mà nghĩa là ĐƠN ĐÃ ĐỔI (không phải người duyệt sai) → yêu cầu "hết hiệu lực", đơn giữ nguyên (chủ quán chốt 10.12 câu 2).
const DON_DA_DOI = ['DANG_GIAO_KHONG_HUY', 'HUY_CHUYEN_TRUOC', 'CHON_DO_DA_PHA', 'DON_KHONG_HUY_DUOC', 'KHONG_HOAN_NGOAI_MAY'];
const HOAN = 'hoan_tien';   // HOAN-TIEN-2
// Lỗi của khoản hoàn lúc duyệt mà nghĩa là ĐƠN ĐÃ ĐỔI từ lúc xin → yêu cầu "hết hiệu lực" (khuôn DON_DA_DOI)
// (soát vòng 2: VAO_VI_KHONG_DUOC — khách xoá tài khoản sau lúc xin "vào tài khoản")
const HOAN_DA_DOI = ['KHONG_THAY_DON', 'DON_KHONG_HOAN_DUOC', 'VUOT_TRAN', 'DON_DA_HOAN_HET', 'DON_GIAO_DANG_CHAY', 'DON_CO_GOI', 'DON_CHUA_THU', 'VAO_VI_KHONG_DUOC'];
const thanHuy = (y) => ({ ly_do_ma: y.ly_do_ma, ghi_them: y.ly_do || '', hoan_ngoai_may: y.cach_hoan, ...(y.do_da_pha ? { do_da_pha: y.do_da_pha } : {}) });

/** LAM-LAI-1 (chat duyệt Q3 — MỘT hàm cho mọi loại "người gửi chọn người duyệt", HOAN-TIEN-2 gọi lại): chủ quán + quản lý đang làm, trừ người gửi —
 *  chỉ người DUYỆT ĐƯỢC `loai` (CÙNG vị từ duocDuyetLoai của thẻ / chuông / cổng duyệt: Cài đặt việc "Chỉ chủ quán" → không liệt kê quản lý;
 *  HOAN-TIEN-2 C2: quản lý bị tắt quyền "Duyệt hoàn tiền" → không liệt kê). DONVI-1b: `maThem` = quyền thêm người duyệt còn phải có (đơn của hộ khác). */
async function nguoiDuyetChon(csdl, loai, nguoi, maThem = null) {
  const cd = await docCaiDat(csdl);
  const ds = await csdl.query(`SELECT username, display_name AS ten, role, quyen_them FROM pos_users WHERE is_active = 1 AND role IN ('owner', 'manager')
    AND username <> ? ORDER BY role = 'owner' DESC, display_name`, [nguoi]);
  const duoc = {};   // quyền theo VAI TRÒ → mỗi vai trò đọc một lần (soát vòng 3: không một câu mỗi người, trong giao dịch ghi)
  for (const vt of new Set(ds.map((n) => n.role))) duoc[vt] = await duocDuyetLoai(csdl, vt, cd, loai);
  return ds.filter((n) => duoc[n.role] && coMaThem(n, loai) && (!maThem || duocLamDong(n, maThem))).map(({ quyen_them: _q, ...n }) => n);   // OTP-QUAY-2: + quyền đích danh (cột không ra ngoài)
}
/** OTP-QUAY-2 (chủ quán 25.12) — loại có `quyenThem` (vuot_cap_ma: "Cấp mã App") chỉ người được trao ĐÍCH DANH duyệt: chủ quán luôn; quản lý khi được trao đúng
 *  mã (duocLamDong — MỘT vị từ với cửa cấp mã). Loại khác: true. `dong` = dòng pos_users (role, quyen_them). */
const coMaThem = (dong, loai) => { const ma = tinh.LOAI[loai]?.quyenThem; return !ma || duocLamDong(dong, ma); };
/** coMaThem của người `nguoi` (đọc dòng mới — trao / thu có hiệu lực ngay): cổng duyệt, hộp, chuông. */
const nguoiCoMaThem = async (csdl, nguoi, loai) => !tinh.LOAI[loai]?.quyenThem
  || coMaThem(await csdl.queryOne('SELECT role, quyen_them FROM pos_users WHERE username = ? AND is_active = 1', [nguoi]), loai);
/** Người gửi chọn `chon` → đúng người trong nguoiDuyetChon | null (chọn sai / không được duyệt loại này). */
const timNguoiDuyetChon = async (csdl, loai, nguoi, chon, maThem = null) => (await nguoiDuyetChon(csdl, loai, nguoi, maThem)).find((n) => n.username === chon) || null;
/** QUYEN-THEM-1 luật 12 — người duyệt của một yêu cầu XIN (loại trong tinh.LOAI_CHON): `nguoiDuyet` phải nằm trong nguoiDuyetChon; không gửi (tab quầy cũ)
 *  → người đầu danh sách (chủ quán). MỘT chỗ cho xinIn, xinViec, xinHuy và phiếu kho (kho/duong.js ganNguoiDuyet).
 *  → { chon, ds (cả danh sách — phiếu kho xét có cần hỏi không) } | loi 400 NGUOI_DUYET_SAI (cả khi danh sách rỗng). */
async function chonNguoiDuyet(tx, loai, nguoi, nguoiDuyet, maThem = null) {
  const ds = await nguoiDuyetChon(tx, loai, nguoi, maThem);
  const chon = nguoiDuyet === undefined || nguoiDuyet === null ? ds[0] : ds.find((n) => n.username === nguoiDuyet);
  return chon ? { chon, ds } : loi(400, 'NGUOI_DUYET_SAI', 'Chọn người duyệt trong danh sách (không chọn chính mình)');
}

async function docCaiDat(csdl) {
  return tinh.gopCaiDat(await csdl.query('SELECT * FROM pos_viec_cai_dat'));
}

/** Ghi phần cài đặt đã kiểm (tinh.kiemCaiDat) — gộp lên dòng hiện có. */
async function luuCaiDat(tx, thay, nguoi, luc) {
  const cu = await docCaiDat(tx);
  for (const [ma, t] of Object.entries(thay)) {
    const m = { ...cu[ma], ...t };
    await tx.run(`INSERT INTO pos_viec_cai_dat (loai, ai_duyet, de_biet, het_han_phut, im_ngoai_gio, sua_boi, sua_luc) VALUES (?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(loai) DO UPDATE SET ai_duyet = excluded.ai_duyet, de_biet = excluded.de_biet, het_han_phut = excluded.het_han_phut,
      im_ngoai_gio = excluded.im_ngoai_gio, sua_boi = excluded.sua_boi, sua_luc = excluded.sua_luc`,
    [ma, m.ai_duyet, m.de_biet, m.het_han_phut, m.im_ngoai_gio, nguoi, luc]);
  }
}

/** HOAN-TIEN-2 (nghiệm thu "mọi bước có nhật ký đơn"): yêu cầu HOÀN TIỀN còn chờ khớp `dk` rời 'cho' — TỪNG dòng một câu đổi có điều kiện (`dat`), và
 *  CHỈ dòng câu đó đổi thật (changes = 1) mới ghi một dòng nhật ký đơn: hai người cùng mở hộp không ghi trùng (soát vòng 2 lỗi 4). Gọi TRƯỚC câu đổi
 *  chung của nơi gọi (câu đó bỏ qua dòng đã rời 'cho'). `ngoaiGd` = csdl là module database: nhật ký hỏng chỉ ghi log, không làm hỏng lượt đọc. */
async function roiChoHoan(csdl, { dk, thamSo, dat, datThamSo = [], viec, nguoi = null, ngoaiGd = false }) {
  const ds = await csdl.query(`SELECT id, doi_tuong_id, du_lieu FROM pos_yeu_cau WHERE loai = ? AND trang_thai = 'cho' AND ${dk}`, [HOAN, ...thamSo]);
  for (const y of ds) {
    if ((await csdl.run(`UPDATE pos_yeu_cau SET ${dat} WHERE id = ? AND trang_thai = 'cho'`, [...datThamSo, y.id])).changes !== 1) continue;
    const d = docJson(y.du_lieu) || {};
    await ghiNhatKy(Number(y.doi_tuong_id), HOAN, `Yêu cầu hoàn ${tienHoan(d.so_tien)} ${TEN_CACH[d.cach] || ''} ${viec}`, nguoi, { yeu_cau_id: Number(y.id) },
      ngoaiGd ? undefined : csdl);
  }
}

/** Ghi hết hạn các yêu cầu chờ đã quá mốc (để khoá "một thẻ một yêu cầu chờ" nhả ra, và hộp có dòng "hết hạn"). `ngoaiGd`: gọi ngoài giao dịch (hộp). */
async function ghiHetHan(csdl, luc, ngoaiGd = false) {
  await roiChoHoan(csdl, { dk: 'het_han <= ?', thamSo: [luc], dat: "trang_thai = 'het_han', xu_ly_luc = het_han", viec: '— hết hạn, chưa ai duyệt', ngoaiGd });
  return csdl.run("UPDATE pos_yeu_cau SET trang_thai = 'het_han', xu_ly_luc = het_han WHERE trang_thai = 'cho' AND het_han <= ?", [luc]);
}

/** Trạng thái lệnh trạm của lượt duyệt (cột phụ lenh_tt) → cho (chờ / đang in) · loi · da_in | null (bỏ: đã có tờ khác thay — không phải việc cần làm). */
const LENH_TT = '(SELECT l.trang_thai FROM pos_lenh_in l WHERE l.id = pos_yeu_cau.lenh_in_id) AS lenh_tt';
const lenhCua = (tt) => ({ cho: 'cho', dang_in: 'cho', loi: 'loi', da_in: 'da_in', in_tay: 'da_in' }[tt] || null);
/** Thẻ còn lượt in đã duyệt mà máy chưa in (lệnh chờ / đang in) → true. Khoá "một thẻ một lượt in" theo THẺ ở máy chủ, không dựa vào ẩn nút. */
const conLenhCho = async (csdl, theId) => !!(await csdl.queryOne(`SELECT 1 AS c FROM pos_yeu_cau y JOIN pos_lenh_in l ON l.id = y.lenh_in_id
  WHERE y.loai = 'in_gift' AND y.doi_tuong_id = ? AND l.trang_thai IN ('cho', 'dang_in') LIMIT 1`, [theId]));

const docYeuCau = (csdl, id, luc) => csdl.queryOne(`SELECT ${COT} FROM pos_yeu_cau WHERE id = ?`, [luc, id]);
/** Dòng cho màn: thêm lời lý do + số phút đã chờ. Yêu cầu huỷ: lời lý do ghép cùng hàm route huỷ (docLyDoHuy). */
const docJson = (s) => { try { return s ? JSON.parse(s) : null; } catch { return null; } };
const choMan = (y, luc) => {
  const x = { ...y, du_lieu: docJson(y.du_lieu) };
  const R = laHuy(y.loai) ? require('../routes/orders') : null;
  return { ...x, ly_do: R ? R.docLyDoHuy(thanHuy(y), R.LY_DO_DON_SAN)?.chu || y.ly_do_ma : tinh.tenLyDo(y),
    ly_do_ghi: y.ly_do, ten_loai: tinh.LOAI[y.loai]?.ten || y.loai, mo_ta: tinh.moTa(x),
    cho_phut: tinh.choPhut(y.xin_luc, luc), con_phut: y.trang_thai === 'cho' ? tinh.conPhut(y.het_han, luc) : null, lan_in: y.lan_in == null ? null : Number(y.lan_in) };
};

/**
 * Xin in / in lại phiếu gift card. Thẻ phải chưa nhập · chưa huỷ · còn hạn (cùng luật ghiLanIn); thẻ mà người xin đang được TỰ in lần đầu → 409 TU_IN_DUOC.
 * Một thẻ một yêu cầu chờ: INSERT … ON CONFLICT DO NOTHING trên khoá ux_yeu_cau_cho, rồi đọc lại yêu cầu đang chờ (bấm lần hai / hai người cùng xin).
 * QUYEN-THEM-1 luật 12: xin ĐÍCH DANH — `nguoiDuyet` phải nằm trong nguoiDuyetChon (sai → 400 NGUOI_DUYET_SAI); không gửi (tab quầy cũ) → người đầu danh sách
 * (chủ quán). Thẻ chỉ người được chọn + chủ quán thấy / duyệt (CHON).
 */
async function xinIn(tx, { theId, lyDoMa, lyDo, nguoi, luc, nguoiDuyet }) {
  const ld = tinh.kiemLyDo(lyDoMa, lyDo);
  if (ld.loi) return loi(400, 'YEU_CAU_KHONG_HOP_LE', ld.loi);
  const t = await G.docTheXin(tx, theId, nguoi, luc);
  if (!t) return loi(404, 'GIFT_KHONG_CO', 'Không có thẻ gift card này');
  if (t.trang_thai !== 'chua_nhap') return loi(409, 'GIFT_KHONG_IN_DUOC', 'Chỉ in mã chưa nhập, chưa huỷ, còn hạn');
  if (Number(t.in_lan_dau) === 1) return loi(409, 'TU_IN_DUOC', 'Thẻ do bạn bán, chưa in lần nào — bấm "In phiếu" như cũ, không cần xin');
  if (await conLenhCho(tx, theId)) return loi(409, 'DANG_CHO_IN', 'Phiếu của thẻ này đã được duyệt và đang chờ máy in ở quầy — bật trạm in, không cần xin lại');
  const nd = await chonNguoiDuyet(tx, 'in_gift', nguoi, nguoiDuyet);
  if (nd.loi) return nd;
  await ghiHetHan(tx, luc);
  const phut = (await docCaiDat(tx)).in_gift.het_han_phut;
  const r = await tx.run(`INSERT INTO pos_yeu_cau (loai, doi_tuong_id, khach_sdt, ma_cuoi, ly_do_ma, ly_do, nguoi_xin, xin_luc, het_han, nguoi_duyet_chon)
    VALUES ('in_gift', ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING`,
  [theId, t.mua_sdt || null, t.ma.slice(-4), ld.ly_do_ma, ld.ly_do, nguoi, luc, tinh.congPhut(luc, phut), nd.chon.username]);
  const y = await tx.queryOne(`SELECT ${COT} FROM pos_yeu_cau WHERE loai = 'in_gift' AND doi_tuong_id = ? AND trang_thai = 'cho'`, [luc, theId]);
  return { yeu_cau: choMan(y, luc), moi: r.changes === 1 };
}

/**
 * CAN-DUYET-2 — kiểm dữ liệu một yêu cầu loại mới bằng CHÍNH hàm kiểm của route cũ (wallets.kiemChinhVi · membership.kiemHang · giftCard.kiemLyDoHuy)
 * + trạng thái lúc này. `q` = database hoặc tx. → { doiTuong?, sdt, maCuoi?, lyDoMa, lyDo, duLieu } | { loi }.
 */
/** Phần kiểm THÂN không đọc CSDL của đường làm thẳng — chạy TRƯỚC PIN (khuôn /adjust: thân sai không tốn lượt gõ). → loi | null.
 *  Phần theo trạng thái (số dư, thẻ, hạng) vẫn kiểm trong xinViec (sau lần tra mã lượt bấm). Kim Cương không làm thẳng được (khoá "chu"). */
function kiemThan(loai, b) {
  if (loai === 'chinh_vi') return V.kiemChinhVi(b).loi || null;
  if (loai === 'huy_gift') return G.kiemLyDoHuy(b).loi || null;
  if (loai === 'tang_tay') return tinh.kiemTang(b).loi || null;   // TANG-TAY-1: lý do / số điểm / DẠNG mã mẫu sai báo trước PIN (mẫu tắt: kiemViec)
  return null;
}

async function kiemViec(q, loai, b, luc) {
  if (loai === 'tang_tay') return tangTay.kiem(q, b);   // TANG-TAY-1
  if (loai === 'vuot_cap_ma') return vuotCapMa.kiem(q, b);   // OTP-QUAY-2
  if (loai === 'chinh_vi') {
    const k = V.kiemChinhVi(b);
    if (k.loi) return k;
    if (k.soTien < 0 && (await V.khaDungVi(q, k.phone, { luc, khongQua: true })) + k.soTien < 0) {
      return loi(400, 'SO_DU_KHONG_DU', 'Không thể giảm quá số dư khả dụng của khách');
    }
    const w = await q.queryOne('SELECT balance FROM pos_wallets WHERE phone = ?', [k.phone]);
    return { sdt: k.phone, lyDoMa: 'chinh_vi', lyDo: k.lyDo, duLieu: { so_tien: k.soTien, ten: k.ten, so_du: Number(w?.balance || 0) } };
  }
  if (loai === 'kim_cuong') {
    const viec = ['cap', 'thu_hoi'].includes(b?.viec) ? b.viec : null;
    if (!viec) return loi(400, 'YEU_CAU_KHONG_HOP_LE', 'Chọn cấp hoặc thu hồi hạng');
    const k = await M.kiemHang(q, b, viec, luc);
    if (k.loi) return k;
    return { sdt: k.phone, lyDoMa: viec, lyDo: null, duLieu: { viec, tier_id: Number(k.hang.id), ten_hang: k.hang.name, so_thang: k.soThang, han: k.han } };
  }
  if (loai !== 'huy_gift') return loi(400, 'YEU_CAU_KHONG_HOP_LE', 'Loại yêu cầu không có');   // loại lạ: chặn, không rơi vào nhánh nào
  const ld = G.kiemLyDoHuy(b);
  if (ld.loi) return ld;
  const t = await G.docTheXin(q, Number(b?.gift_id) || 0, null, luc);
  if (!t) return loi(404, 'GIFT_KHONG_CO', 'Không có thẻ gift card này');
  const ma = { da_huy: 'GIFT_DA_HUY', da_nhap: 'GIFT_DA_NHAP', het_han: 'GIFT_HET_HAN' }[t.trang_thai];   // cùng mã lỗi với huyThe (route huỷ cũ)
  if (ma) return loi(G.LOI[ma][0], ma, G.LOI[ma][1]);
  return { doiTuong: Number(t.id), sdt: t.mua_sdt || null, maCuoi: t.ma.slice(-4), lyDoMa: 'huy', lyDo: ld.lyDo, duLieu: null };
}

/**
 * CAN-DUYET-2 — chạy việc của một yêu cầu đã chốt, TRONG giao dịch duyệt: kiểm lại dữ liệu LÚC NÀY (số dư · hạng · thẻ) rồi gọi ĐÚNG hàm ghi của route
 * cũ. Người ghi sổ = người duyệt, ghi chú kèm người xin (chủ quán Q6). → {} | { hoan } (loại hoàn tiền) | { loi } (chỗ gọi rollback cả chốt — yêu cầu vẫn chờ, Q5).
 */
async function lamViec(tx, y, nguoi, luc) {
  const d = docJson(y.du_lieu) || {};
  const kem = ` · xin: ${y.nguoi_xin}, yêu cầu #${y.id}`;
  if (y.loai === 'chinh_vi') {
    const soDu = Number((await tx.queryOne('SELECT balance FROM pos_wallets WHERE phone = ?', [y.khach_sdt]))?.balance || 0);
    if (soDu !== d.so_du) return loi(409, 'SO_DU_DA_DOI', `Số dư lúc xin ${tinh.tien(d.so_du)}, nay ${tinh.tien(soDu)} — bấm Từ chối rồi xin lại`);
    return V.chinhVi(tx, { phone: y.khach_sdt, ten: d.ten, soTien: d.so_tien, lyDo: y.ly_do + kem, nguoi });
  }
  if (y.loai === 'kim_cuong') {
    const k = await M.kiemHang(tx, { phone: y.khach_sdt, tier_id: d.tier_id, so_thang: d.so_thang }, d.viec, luc);
    if (k.loi) return k;
    if (k.han !== d.han) return loi(409, 'HANG_DA_DOI', 'Hạng của khách đã đổi từ lúc xin (đã được cấp / thu hồi) — bấm Từ chối rồi xin lại');
    await M.ghiDongThe(tx, k.phone, k.hang, d.viec, k.soThang, nguoi, luc);
    return {};
  }
  if (y.loai === 'huy_gift') return G.huyThe(tx, { id: Number(y.doi_tuong_id), lyDo: y.ly_do + kem, nguoi, luc });
  if (y.loai === 'tang_tay') return tangTay.lam(tx, y, d, nguoi, luc);   // TANG-TAY-1: làm thẳng và duyệt — CÙNG hàm ghi
  if (y.loai === 'vuot_cap_ma') return vuotCapMa.lam();   // OTP-QUAY-2: duyệt = lượt vượt (capMaQuay dùng)
  if (y.loai === 'lam_lai') {   // LAM-LAI-1: trừ kho + lệnh in của lượt, cùng giao dịch câu chốt. Đơn đã huỷ / xoá, món nay không bán → hết hiệu lực (khuôn duyetHuy)
    const r = await require('../kho/lamLai').thucHien(tx, Number(y.doi_tuong_id), { nguoi, luc });
    if (['DON_DA_HUY', 'MON_KHONG_CON_BAN'].includes(r.loi?.[1])) return { ...loi(409, 'HET_HIEU_LUC', r.loi[2]), het_hieu_luc: r.loi[2] };
    return r.loi ? r : {};
  }
  if (y.loai === HOAN) {   // HOAN-TIEN-2: khoản hoàn cùng giao dịch câu chốt; đơn đã đổi (hoàn / huỷ / đền / chuyến giao) → hết hiệu lực
    const r = await require('../hoan/duLieu').thucHien(tx, y, { nguoi, luc });
    if (HOAN_DA_DOI.includes(r.loi?.[1])) return { ...loi(409, 'HET_HIEU_LUC', r.loi[2]), het_hieu_luc: r.loi[2] };
    if (r.loi) return r;
    await require('../ho/cong').ghiDuyetTuXa(tx, y.doi_tuong_id, nguoi);   // DONVI-1b
    return { hoan: r.hoan };   // HOAN-TIEN-2b: người duyệt in phiếu chi / gắn ảnh ngay bằng hoan.id
  }
  return loi(400, 'YEU_CAU_KHONG_HOP_LE', 'Loại yêu cầu không có — không làm gì');   // loại lạ (dòng cũ / việc khác chưa gộp): KHÔNG có nhánh mặc định làm việc thật
}

/**
 * CAN-DUYET-2 — xin một việc loại mới (`tuLam` = quản lý khi loại cài "Quản lý hoặc chủ quán", PIN duyệt đã kiểm ở route: ghi dòng 'duyet' ngay + làm
 * việc trong CÙNG giao dịch — khuôn ghiInThang). Người làm thẳng được thì 409 TU_LAM_DUOC (tinh.cachLam — MỘT vị từ với nút cũ và nhịp hỏi).
 * TANG-TAY-1: `tuLam` = cách đã xác nhận ở route ('mat_khau' | 'pin' — PIN chỉ loại có ô quyền) và phải BẰNG cachLamLoai.
 * Một đối tượng một yêu cầu chờ: INSERT … ON CONFLICT DO NOTHING trên ux_yeu_cau_cho (thẻ) / ux_yeu_cau_cho_sdt (khách) /
 * ux_yeu_cau_cho_tang (tặng tay — nang_cap 098) / ux_yeu_cau_cho_vuot (OTP-QUAY-2 — theo SĐT + người xin, k.theoNguoi), rồi đọc lại yêu cầu đang chờ.
 * QUYEN-THEM-1 luật 12: XIN loại trong tinh.LOAI_CHON ghi ĐÚNG một người duyệt (`b.nguoi_duyet`, mặc định chủ quán — chonNguoiDuyet); loại khác như cũ (NULL).
 */
async function xinViec(tx, { loai, b, nguoi, vaiTro, luc, tuLam }) {
  const cd = (await docCaiDat(tx))[loai];
  const cach = await cachLamLoai(tx, vaiTro, cd, loai);
  if (tuLam && cach !== tuLam) return loi(403, 'KHONG_CO_QUYEN', 'Bạn không làm thẳng được việc này — gửi yêu cầu duyệt');
  if (!tuLam && cach !== 'xin') {
    return loi(409, 'TU_LAM_DUOC', cach === 'pin' ? 'Chủ quán làm thẳng bằng PIN — không cần xin' : 'Bạn làm thẳng được — gõ PIN duyệt của bạn, không cần xin');
  }
  const k = await kiemViec(tx, loai, b, luc);
  if (k.loi) return k;
  const nd = !tuLam && tinh.LOAI_CHON.includes(loai) ? await chonNguoiDuyet(tx, loai, nguoi, b?.nguoi_duyet) : null;
  if (nd?.loi) return nd;
  await ghiHetHan(tx, luc);
  const [dk, dt] = k.doiTuong == null ? ['khach_sdt', k.sdt] : ['doi_tuong_id', k.doiTuong];
  if (tuLam && await tx.queryOne(`SELECT 1 AS c FROM pos_yeu_cau WHERE loai = ? AND ${dk} = ? AND trang_thai = 'cho'`, [loai, dt])) {
    return loi(409, 'DANG_CHO_DUYET', 'Đang có yêu cầu chờ duyệt cho việc này — duyệt hoặc từ chối nó ở Việc › Cần duyệt');
  }
  const doiTuong = k.doiTuong ?? Number((await tx.queryOne('SELECT COALESCE(MAX(id), 0) + 1 AS n FROM pos_yeu_cau')).n);   // trong giao dịch ghi → duy nhất
  const r = await tx.run(`INSERT INTO pos_yeu_cau (loai, doi_tuong_id, khach_sdt, ma_cuoi, ly_do_ma, ly_do, nguoi_xin, xin_luc, het_han, du_lieu, trang_thai,
    nguoi_xu_ly, xu_ly_luc, nguoi_duyet_chon) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING`,
  [loai, doiTuong, k.sdt, k.maCuoi || null, k.lyDoMa, k.lyDo, nguoi, luc, tinh.congPhut(luc, cd.het_han_phut), k.duLieu ? JSON.stringify(k.duLieu) : null,
    tuLam ? 'duyet' : 'cho', tuLam ? nguoi : null, tuLam ? luc : null, nd ? nd.chon.username : null]);
  if (tuLam) {
    const id = Number(r.lastInsertRowid);
    const l = await lamViec(tx, await docYeuCau(tx, id, luc), nguoi, luc);
    return l.loi ? l : { yeu_cau: choMan(await docYeuCau(tx, id, luc), luc), moi: true };
  }
  const y = await tx.queryOne(`SELECT ${COT} FROM pos_yeu_cau WHERE loai = ? AND ${dk} = ? AND trang_thai = 'cho'${k.theoNguoi ? ' AND nguoi_xin = ?' : ''}`,
    [luc, loai, dt, ...(k.theoNguoi ? [nguoi] : [])]);
  return { yeu_cau: choMan(y, luc), moi: r.changes === 1 };
}

/**
 * Kiểm một yêu cầu trước khi duyệt / từ chối (đọc NGOÀI giao dịch để khỏi tốn lượt PIN, và lại TRONG giao dịch): không có → 404; đã xử lý → 409 DA_XU_LY
 * (kèm ai, lúc nào); quá hạn → 409 YEU_CAU_HET_HAN; chính người xin → 403 TU_DUYET; vai trò không được duyệt loại này theo cài đặt → 403;
 * loại huỷ đơn mà người duyệt không có quyền "Huỷ đơn" → 403 PERMISSION_DENIED (coQuyenLoai — trước PIN; chặn cả Từ chối, như nút ẩn).
 */
async function kiemDuyet(csdl, { id, nguoi, vaiTro, luc }) {
  const y = await docYeuCau(csdl, id, luc);
  if (!y) return loi(404, 'KHONG_THAY', 'Không thấy yêu cầu');
  if (y.trang_thai === 'het_han') return loi(409, 'YEU_CAU_HET_HAN', 'Yêu cầu đã hết hạn — nhân viên xin lại nếu còn cần');
  if (y.trang_thai === 'het_hieu_luc') return loi(409, 'HET_HIEU_LUC', `Yêu cầu đã hết hiệu lực — ${y.ly_do_tu_choi || 'đơn đã đổi'}`);
  if (y.trang_thai !== 'cho') {
    const viec = y.trang_thai === 'duyet' ? 'duyệt' : 'từ chối';
    return loi(409, 'DA_XU_LY', `${y.nguoi_xu_ly} đã ${viec} lúc ${gioPhut(y.xu_ly_luc)}`);
  }
  if (y.nguoi_xin === nguoi) return loi(403, 'TU_DUYET', 'Người xin không tự duyệt / từ chối yêu cầu của mình — nhờ người khác');
  if (!(await csdl.queryOne(`SELECT 1 AS c FROM pos_yeu_cau WHERE id = ? AND ${CHON}`, [id, nguoi, vaiTro]))) {
    return loi(403, 'NGUOI_DUYET_KHAC', `Yêu cầu này gửi ${y.nguoi_duyet_chon} duyệt`);
  }
  if (!tinh.duocDuyet(vaiTro, (await docCaiDat(csdl))[y.loai])) {
    return vaiTro === 'manager' ? loi(403, 'CAN_CHU_QUAN', 'Loại này chỉ chủ quán duyệt (Cài đặt việc)') : loi(403, 'KHONG_CO_QUYEN', 'Bạn không duyệt được yêu cầu này');
  }
  if (!(await coQuyenLoai(csdl, vaiTro, y.loai))) {
    const [ma, ten] = QUYEN_LOAI[y.loai];
    return { loi: [403, 'PERMISSION_DENIED', `Bạn chưa có quyền ${ten} — nhờ chủ quán duyệt`, { required_permission: ma }] };
  }
  if (!(await nguoiCoMaThem(csdl, nguoi, y.loai))) return loi(403, 'KHONG_CO_QUYEN', 'Bạn chưa được trao quyền duyệt việc này — nhờ chủ quán duyệt');
  return { y };
}

/** Quyền riêng của loại (ngoài Cài đặt việc) — CÙNG vị từ coQuyen của checkPermission (chủ quán luôn có): duyệt huỷ đơn = huỷ đơn → "Huỷ đơn" (cùng cổng
 *  trong hàm huỷ); HOAN-TIEN-2 C2 (chủ quán 17.12): duyệt hoàn tiền → "Duyệt hoàn tiền" (approve_refund, cùng quyền duyệt hoàn cũ). */
const QUYEN_LOAI = { [HUY]: ['cancel_order', 'Huỷ đơn'], [HUY_HO]: ['cancel_order', 'Huỷ đơn'], [HOAN]: ['approve_refund', 'Duyệt hoàn tiền'] };
const coQuyenLoai = (csdl, vaiTro, loai) => (QUYEN_LOAI[loai] ? coQuyen(csdl, vaiTro, QUYEN_LOAI[loai][0]) : true);
/** TANG-TAY-1 — cách làm của vai trò với loại (tinh.cachLam): loại có `quyen` (tang_tay) theo ô "Ai được làm gì" — CÙNG coQuyen của checkPermission;
 *  loại khác theo Cài đặt việc như cũ. MỘT vị từ cho cổng route (trước PIN), xinViec (trong giao dịch) và nút ở màn (tomTat.cach_lam). `cd` = cài đặt của loại. */
async function cachLamLoai(csdl, vaiTro, cd, loai) {
  if (tinh.LOAI[loai]?.quyenThem) return tinh.cachLam(vaiTro, cd, false);   // OTP-QUAY-2: người được trao cũng chịu trần → xin NGƯỜI KHÁC; chủ quán 'pin' như cũ
  const quyen = tinh.LOAI[loai]?.quyen;   // vai trò nào làm thẳng được (chủ quán 'pin', CHỈ quản lý 'mat_khau' — Q2) là luật của tinh.cachLam, không lặp ở đây
  return tinh.cachLam(vaiTro, cd, quyen ? await coQuyen(csdl, vaiTro, quyen) : undefined);
}

/** Người xem duyệt được loại: Cài đặt việc + quyền riêng — một vị từ cho thẻ (duoc_duyet), chuông (tóm tắt) và kiểm trước PIN. */
async function duocDuyetLoai(csdl, vaiTro, cd, loai) {
  return tinh.duocDuyet(vaiTro, cd[loai]) && coQuyenLoai(csdl, vaiTro, loai);
}

/** Câu chốt có điều kiện: chỉ dòng còn chờ, còn hạn, không phải của người bấm — hai người cùng bấm chỉ một lần ghi. Thua đua → lỗi đúng tình huống. */
async function chot(tx, { id, nguoi, vaiTro, luc }, dat, them = []) {
  const u = await tx.run(`UPDATE pos_yeu_cau SET ${dat}, nguoi_xu_ly = ?, xu_ly_luc = ? WHERE id = ? AND trang_thai = 'cho' AND het_han > ? AND nguoi_xin <> ?
    AND ${CHON}`, [...them, nguoi, luc, id, luc, nguoi, nguoi, vaiTro]);
  return u.changes === 1 ? null : (await kiemDuyet(tx, { id, nguoi, vaiTro, luc })).loi || loi(409, 'DA_XU_LY', 'Yêu cầu đã được xử lý — tải lại');
}

/**
 * Duyệt — MỘT giao dịch: kiểm lại → chốt yêu cầu → việc của loại. CAN-DUYET-2: loại khác in_gift chạy lamViec (hàm ghi của route cũ). Xin in gift card: ghiLanIn (luật thẻ của giftCard: chưa nhập · chưa huỷ · còn hạn; quyền đã kiểm ở đây
 * nên đi nhánh có PIN chủ quán) → lệnh trạm in. Bất kỳ bước nào hỏng → rollback cả ba. Không trả mã.
 */
async function duyet(tx, ai) {
  const k = await kiemDuyet(tx, ai);
  if (k.loi) return k;
  const l = await chot(tx, ai, "trang_thai = 'duyet'");
  if (l) return l;
  if (laHuy(k.y.loai)) return duyetHuy(tx, ai, k.y);
  if (k.y.loai !== 'in_gift') {   // CAN-DUYET-2: ba loại mới — việc thật của route cũ, cùng giao dịch với câu chốt
    const v = await lamViec(tx, k.y, ai.nguoi, ai.luc);
    return v.loi ? v : { yeu_cau: choMan(await docYeuCau(tx, ai.id, ai.luc), ai.luc), ...(v.hoan ? { hoan: v.hoan } : {}) };
  }
  const t = await G.docTheXin(tx, k.y.doi_tuong_id, ai.nguoi, ai.luc);
  const kq = await G.ghiLanIn(tx, [k.y.doi_tuong_id], { orderId: t.order_id, nguoi: ai.nguoi, chuQuanPin: true }, ai.luc);
  if (kq.loi) return kq;
  const lan = Number(kq[0].lan_in);
  const lenh = await H.themLenhGift(tx, { orderId: Number(t.order_id), theId: Number(t.id), lan, nguoi: ai.nguoi });
  await tx.run('UPDATE pos_yeu_cau SET lan_in = ?, lenh_in_id = ? WHERE id = ?', [lan, lenh, ai.id]);
  return { yeu_cau: choMan(await docYeuCau(tx, ai.id, ai.luc), ai.luc) };
}

/**
 * HUY-LIEN-2 B6 — nhân viên (hoặc quản lý khi Cài đặt việc "Chỉ chủ quán") xin duyệt huỷ đơn giao khách chưa tài khoản đã hoàn tiền ngoài máy.
 * QUYEN-THEM-2: `nguoi_duyet` = ĐÚNG MỘT người trong nguoiDuyetChon (không gửi → chủ quán) — chỉ người đó + chủ quán thấy / duyệt (CHON).
 * Đơn phải đang ở nhánh hoan_ngoai_may theo CHÍNH cachHuyDon và người xin KHÔNG tự huỷ được (tự huỷ được → làm thẳng ở quầy). Lý do kiểm bằng docLyDoHuy
 * (cùng route huỷ). Một đơn một yêu cầu chờ: INSERT … ON CONFLICT DO NOTHING trên ux_yeu_cau_cho rồi đọc lại (khuôn xinIn). Số tiền KHÔNG lưu — tính lúc duyệt.
 */
async function xinHuy(tx, { orderId, body, user, luc }) {
  const { docLyDoHuy } = require('../routes/orders');
  const gh = require('../utils/giaoHang');
  const order = await tx.queryOne('SELECT * FROM pos_orders WHERE id = ?', [orderId]);
  if (!order) return loi(404, 'KHONG_THAY', 'Không thấy đơn');
  const cd = (await docCaiDat(tx))[HUY];
  const k = order.status === 'completed' ? gh.cachHuyDon(order, await tx.queryOne('SELECT * FROM pos_giao_chuyen WHERE order_id = ?', [order.id]), user, cd) : null;
  // DONVI-1b: đơn của hộ khác mà người xin không có quyền → xin được cả đơn thường (loại huy_ho_khac), người duyệt phải có quyền đó
  const hoKhac = duocLam(user, QT_DON_HO_KHAC) ? null : await require('../ho/cong').hoKhac(tx, order);
  if (hoKhac && k?.cach !== 'hoan_ngoai_may') return xinHuyHoKhac(tx, { order, k, hoKhac, body, user, luc });
  // lỗi kèm cach_huy hiện tại (cùng thân lỗi route huỷ) → hộp Huỷ đơn tự sang nhánh đúng, chữ đã gõ giữ nguyên
  if (k?.cach !== 'hoan_ngoai_may') return { loi: [409, 'KHONG_HOAN_NGOAI_MAY', 'Đơn này không còn xin huỷ "đã hoàn tiền ngoài máy" — làm theo hộp', { cach_huy: k }] };
  if (k.duoc && !hoKhac) return { loi: [409, 'TU_HUY_DUOC', 'Bạn tự huỷ được đơn này — bấm "Huỷ — đã hoàn tiền ngoài máy"', { cach_huy: k }] };
  const lyDo = body?.ly_do_ma != null ? docLyDoHuy(body) : null;
  if (!lyDo) return loi(400, 'LY_DO_BAT_BUOC', 'Chọn lý do huỷ (chọn "Khác" thì ghi thêm)');
  if (!gh.CACH_HOAN_NGOAI_MAY.includes(body.hoan_ngoai_may)) return loi(400, 'HOAN_NGOAI_MAY_SAI', 'Chọn đã hoàn bằng Tiền mặt (từ két) hoặc Chuyển khoản');
  if (k.chon_do && !['dung_lai', 'bo_di'].includes(body.do_da_pha)) return { loi: [400, 'CHON_DO_DA_PHA', 'Chọn đồ đã pha: "Dùng cho đơn khác" hoặc "Bỏ đi"', { cach_huy: k }] };
  const nd = await chonNguoiDuyet(tx, HUY, user.username, body.nguoi_duyet, hoKhac ? QT_DON_HO_KHAC : null);   // QUYEN-THEM-2: ĐÚNG MỘT người duyệt (không gửi → chủ quán)
  if (nd.loi) return nd;
  await ghiHetHan(tx, luc);
  const them = String(body.ghi_them ?? '').trim().slice(0, LY_DO_TOI_DA) || null;   // người duyệt đọc đúng chữ sẽ ghi vào đơn
  const r = await tx.run(`INSERT INTO pos_yeu_cau (loai, doi_tuong_id, ma_cuoi, ly_do_ma, ly_do, nguoi_xin, xin_luc, het_han, cach_hoan, do_da_pha, nguoi_duyet_chon)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING`,
  [HUY, order.id, order.code, lyDo.ma, them, user.username, luc, tinh.congPhut(luc, cd.het_han_phut), body.hoan_ngoai_may, k.chon_do ? body.do_da_pha : null,
    nd.chon.username]);
  const y = await tx.queryOne(`SELECT ${COT} FROM pos_yeu_cau WHERE loai = ? AND doi_tuong_id = ? AND trang_thai = 'cho'`, [luc, HUY, order.id]);
  return { yeu_cau: choMan(y, luc), moi: r.changes === 1 };
}

/** DONVI-1b — xin huỷ đơn của hộ khác (đơn không thuộc nhánh "đã hoàn tiền ngoài máy"). Đơn phải còn huỷ được theo đúng luật huỷ của quầy (kiểm lại lúc
 *  duyệt bằng chính hàm huỷ). Người duyệt chọn ĐÍCH DANH, không chọn → chủ quán. */
async function xinHuyHoKhac(tx, { order, k, hoKhac, body, user, luc }) {
  const { docLyDoHuy, LY_DO_DON_SAN } = require('../routes/orders');
  if (order.status !== 'completed') return loi(409, 'DON_KHONG_HUY_DUOC', 'Đơn không còn huỷ được — tải lại');
  if (k && !['huy', 'chon_do_da_pha'].includes(k.cach)) return { loi: [409, 'DON_GIAO_KHONG_HUY', 'Đơn đang giao — huỷ chuyến hoặc xử lý sự cố trước', { cach_huy: k }] };
  const donSan = await require('../kenh/duLieu').laDonKenh(tx, order.id);   // đơn sàn: thêm lý do "Sàn huỷ" + đồ đã pha bỏ đi — cùng luật route huỷ
  const lyDo = body?.ly_do_ma != null ? docLyDoHuy(body, donSan ? LY_DO_DON_SAN : undefined) : null;
  const doDaPha = k?.chon_do ? body.do_da_pha : donSan && body.do_da_pha === 'bo_di' ? 'bo_di' : null;
  if (!lyDo) return loi(400, 'LY_DO_BAT_BUOC', 'Chọn lý do huỷ (chọn "Khác" thì ghi thêm)');
  if (k?.chon_do && !['dung_lai', 'bo_di'].includes(body.do_da_pha)) return { loi: [400, 'CHON_DO_DA_PHA', 'Chọn đồ đã pha: "Dùng cho đơn khác" hoặc "Bỏ đi"', { cach_huy: k }] };
  const nd = await chonNguoiDuyet(tx, HUY_HO, user.username, body.nguoi_duyet);
  if (nd.loi) return nd;
  await ghiHetHan(tx, luc);
  const them = String(body.ghi_them ?? '').trim().slice(0, LY_DO_TOI_DA) || null;
  const r = await tx.run(`INSERT INTO pos_yeu_cau (loai, doi_tuong_id, ma_cuoi, ly_do_ma, ly_do, nguoi_xin, xin_luc, het_han, do_da_pha, nguoi_duyet_chon, du_lieu)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING`,
  [HUY_HO, order.id, order.code, lyDo.ma, them, user.username, luc, tinh.congPhut(luc, (await docCaiDat(tx))[HUY_HO].het_han_phut), doDaPha,
    nd.chon.username, JSON.stringify({ ho: hoKhac.ho, ten_ho: hoKhac.ten, tong: Number(order.total) || 0 })]);
  const y = await tx.queryOne(`SELECT ${COT} FROM pos_yeu_cau WHERE loai = ? AND doi_tuong_id = ? AND trang_thai = 'cho'`, [luc, HUY_HO, order.id]);
  return { yeu_cau: choMan(y, luc), moi: r.changes === 1 };
}

/** Duyệt xin huỷ — trong giao dịch của duyet (đã chốt yêu cầu): huỷ bằng CHÍNH hàm huỷ của quầy, người huỷ = người duyệt, cách hoàn = cách đã xin.
 *  Hàm huỷ kiểm lại cachHuyDon LÚC DUYỆT; đơn đã đổi → { loi, het_hieu_luc } (nơi gọi rollback rồi ghiHetHieuLuc). */
async function duyetHuy(tx, ai, y) {
  const kq = await require('../routes/orders').huyDonTrongGiaoDich(tx, { orderId: y.doi_tuong_id, user: ai.user, now: ai.luc, hoDaQua: true,   // DONVI-1b: đã qua cổng hộ lúc xin + người duyệt gõ PIN
    body: { ...thanHuy(y), ghi_them: [y.ly_do, `xin: ${y.nguoi_xin}`].filter(Boolean).join(' · ') } });   // lý do đơn "<lý do> · xin: <người xin>" (lý do đã cắt LY_DO_TOI_DA lúc xin)
  if (kq.loi) {
    const { status, body } = kq.loi;
    if (status === 404 || DON_DA_DOI.includes(body?.code)) return { ...loi(409, 'HET_HIEU_LUC', `Đơn đã đổi — không huỷ được: ${body?.error}`), het_hieu_luc: body?.error || 'đơn đã đổi' };
    return loi(status, body?.code || 'KHONG_HUY_DUOC', body?.error || 'Không huỷ được đơn');
  }
  await require('../ho/cong').ghiDuyetTuXa(tx, y.doi_tuong_id, ai.nguoi);
  return { yeu_cau: choMan(await docYeuCau(tx, ai.id, ai.luc), ai.luc), hoan: kq.hoan };
}

/** Câu đặt "hết hiệu lực" (3 dấu ? = lý do, người, lúc) — dùng chung cho ghiHetHieuLuc + dongYeuCauHuy. */
const DAT_HHL = "trang_thai = 'het_hieu_luc', ly_do_tu_choi = ?, nguoi_xu_ly = ?, xu_ly_luc = ?";
/** Sau khi giao dịch duyệt đã rollback vì đơn đổi: yêu cầu còn chờ → het_hieu_luc + lý do (câu ghi có điều kiện — đơn giữ nguyên). */
async function ghiHetHieuLuc(csdl, ai, lyDo) {
  const gt = [String(lyDo).slice(0, 200), ai.nguoi, ai.luc];
  await roiChoHoan(csdl, { dk: 'id = ?', thamSo: [ai.id], dat: DAT_HHL, datThamSo: gt, viec: `— hết hiệu lực: ${gt[0]}`, nguoi: ai.nguoi,
    ngoaiGd: true });   // nơi gọi: sau khi giao dịch duyệt đã rollback
  return csdl.run(`UPDATE pos_yeu_cau SET ${DAT_HHL} WHERE id = ? AND trang_thai = 'cho'`, [...gt, ai.id]);
}

/** Đơn vừa huỷ / xoá ở quầy (giao dịch của nơi gọi — orders.js) hoặc vừa hoàn hết: yêu cầu huỷ / hoàn tiền (HOAN-TIEN-2) CÒN CHỜ, còn hạn của đơn →
 *  het_hieu_luc (khuôn A4 của yêu cầu hoàn). Yêu cầu HOÀN đi roiChoHoan (kèm nhật ký); câu chung chỉ còn yêu cầu huỷ. */
async function dongYeuCauHuy(tx, orderId, nguoi, luc, lyDo) {
  const gt = [lyDo, nguoi, luc];
  await roiChoHoan(tx, { dk: 'doi_tuong_id = ? AND het_han > ?', thamSo: [orderId, luc], dat: DAT_HHL, datThamSo: gt, viec: `— hết hiệu lực: ${lyDo}`, nguoi });
  return tx.run(`UPDATE pos_yeu_cau SET ${DAT_HHL} WHERE loai IN (?, ?) AND doi_tuong_id = ? AND trang_thai = 'cho' AND het_han > ?`, [...gt, ...LOAI_HUY, orderId, luc]);
}

async function tuChoi(tx, ai, lyDo) {
  const k = await kiemDuyet(tx, ai);
  if (k.loi) return k;
  const l = await chot(tx, ai, "trang_thai = 'tu_choi', ly_do_tu_choi = ?", [lyDo]);
  if (l) return l;
  if (k.y.loai === 'lam_lai') await tx.run("UPDATE kho_lam_lai SET trang_thai = 'tu_choi', nguoi_duyet = ?, duyet_luc = ? WHERE id = ? AND trang_thai = 'cho_duyet'",
    [ai.nguoi, ai.luc, Number(k.y.doi_tuong_id)]);   // LAM-LAI-1: lượt bị từ chối thôi giữ số ly
  if (k.y.loai === HOAN) {   // HOAN-TIEN-2: nhật ký đơn (yêu cầu đã chốt — không còn 'cho', ghi thẳng)
    const d = docJson(k.y.du_lieu) || {};
    await ghiNhatKy(Number(k.y.doi_tuong_id), HOAN, `Yêu cầu hoàn ${tienHoan(d.so_tien)} ${TEN_CACH[d.cach] || ''} — bị từ chối: ${lyDo}`, ai.nguoi, { yeu_cau_id: Number(ai.id) }, tx);
  }
  return { yeu_cau: choMan(await docYeuCau(tx, ai.id, ai.luc), ai.luc) };
}

/** Q6: chủ quán in thẳng có PIN (POST /gift-card/in) — một dòng sổ in mỗi thẻ, trạng thái duyet ngay (CÙNG giao dịch ghi lần in). */
async function ghiInThang(tx, the, nguoi, luc) {
  for (const t of the) {
    const x = await G.docTheXin(tx, t.id, nguoi, luc);
    await tx.run(`INSERT INTO pos_yeu_cau (loai, doi_tuong_id, khach_sdt, ma_cuoi, ly_do_ma, nguoi_xin, xin_luc, het_han, trang_thai, nguoi_xu_ly, xu_ly_luc, lan_in)
      VALUES ('in_gift', ?, ?, ?, 'chu_in_thang', ?, ?, ?, 'duyet', ?, ?, ?)`, [t.id, x?.mua_sdt || null, String(t.ma).slice(-4), nguoi, luc, luc, nguoi, luc, Number(t.lan_in)]);
    // tờ chủ quán vừa in THAY lượt đã duyệt mà máy chưa in / in lỗi → bỏ lệnh trạm đó: không ra tờ thứ hai mang mã, không giữ khoá DANG_CHO_IN
    await tx.run(`UPDATE pos_lenh_in SET trang_thai = 'bo', ma_loi = 'CHU_IN_THANG', xong_luc = ?, xu_ly_boi = ? WHERE loai = 'gift' AND to_so = ? AND trang_thai IN ('cho', 'loi')`,
      [luc, nguoi, t.id]);
  }
}

/** Phiếu kho chờ duyệt (đọc qua kho/duLieu) + cờ `duoc_duyet` của người xem — cùng luật nút Duyệt của Kho: không phải người tạo, DH vượt hạn mức
 *  chỉ chủ quán, và Cài đặt việc của loại phiếu kho. */
async function phieuKhoCho(csdl, { nguoi, vaiTro, cd, luc }) {
  const duoc = tinh.duocDuyet(vaiTro, cd);
  return (await kho.dsChoDuyet(csdl, { nguoi, vaiTro })).map((p) => ({ ...p, cho_phut: tinh.choPhut(p.tao_luc, luc),   // QUYEN-THEM-2: chỉ phiếu gửi người xem / không gửi ai
    duoc_duyet: duoc && p.nguoi_tao !== nguoi && (vaiTro === 'owner' || !p.can_chu_quan) }));
}

/** Yêu cầu huỷ trong hộp: tên khách + số hoàn ngoài máy MÁY CHỦ tính (cùng phép hoanVi — chiaHoan, chỉ đọc) — người duyệt thấy đúng số sẽ ghi sổ. */
async function donHuy(csdl, orderId) {
  const o = await csdl.queryOne('SELECT * FROM pos_orders WHERE id = ?', [orderId]);
  if (!o) return { ten_khach: null, so_tien: null };
  return { ten_khach: o.customer_name || null, so_tien: (await require('../routes/orders').chiaHoan(csdl, o, { ma: o.huy_ly_do_ma })).ngoaiVi };
}

/** QUYEN-THEM-2 F2B (chủ quán 26.12): tên HIỂN THỊ của tài khoản (không có / chỉ khoảng trắng → tên đăng nhập) — đọc một lần mỗi lượt hộp. → (username) → tên */
async function tenHien(csdl) {
  const m = new Map((await csdl.query('SELECT username, display_name FROM pos_users')).map((u) => [u.username, String(u.display_name ?? '').trim() || u.username]));
  return (u) => m.get(u) || u;
}

/** Hộp Cần duyệt (chủ / quản lý): yêu cầu chờ · phiếu kho chờ · đã xử lý hôm nay (+ lượt duyệt có lệnh in còn lỗi, ngày nào cũng hiện). */
async function hop(csdl, { nguoi, vaiTro, luc }) {
  await ghiHetHan(csdl, luc, true);
  const cd = await docCaiDat(csdl);
  // F2B: thẻ phiếu kho + xin huỷ đơn GỬI ĐÍCH DANH kèm tên người gửi + người được chọn (màn: "<gửi> nhờ bạn / <được chọn> duyệt"); không chọn ai (dữ liệu cũ) → không kèm
  const ten = await tenHien(csdl);
  const kemTen = (x, gui) => (x.nguoi_duyet_chon ? { ...x, ten_gui: ten(gui), ten_chon: ten(x.nguoi_duyet_chon) } : x);
  const cho = await csdl.query(`SELECT ${COT} FROM pos_yeu_cau WHERE trang_thai = 'cho' AND ${CHON} ORDER BY id`, [luc, nguoi, vaiTro]);
  const the = [];
  const duocLoai = {};
  for (const l of new Set(cho.map((y) => y.loai))) duocLoai[l] = await duocDuyetLoai(csdl, vaiTro, cd, l) && await nguoiCoMaThem(csdl, nguoi, l);
  for (const y of cho) {
    const duoc = { duoc_duyet: y.nguoi_xin !== nguoi && duocLoai[y.loai] };
    if (y.loai === HUY) { the.push(kemTen({ ...choMan(y, luc), ...(await donHuy(csdl, y.doi_tuong_id)), ...duoc }, y.nguoi_xin)); continue; }
    const t = y.loai === 'in_gift' || y.loai === 'huy_gift' ? await G.docTheXin(csdl, y.doi_tuong_id, nguoi, luc) : null;   // loại theo SĐT: không có thẻ
    the.push({ ...choMan(y, luc), the_trang_thai: t?.trang_thai || null, the_lan_in: Number(t?.lan_in || 0), ...duoc });
  }
  // HOAN-TIEN-2 (soát vòng 2): yêu cầu hoàn đã xử lý mang số tài khoản khách → chỉ người được chọn / chủ quán thấy (cùng vị từ CHON của thẻ chờ)
  const xong = await csdl.query(`SELECT ${COT}, ${LENH_TT} FROM pos_yeu_cau WHERE trang_thai <> 'cho' AND ly_do_ma <> 'chu_in_thang' AND (loai <> '${HOAN}' OR ${CHON})
    AND (xu_ly_luc >= ? OR lenh_in_id IN (SELECT l.id FROM pos_lenh_in l JOIN pos_gift_card g ON g.id = l.to_so
      WHERE l.trang_thai = 'loi' AND (${G.sqlTrangThai}) = 'chua_nhap'))   -- lệnh lỗi của thẻ CÒN in được hiện tới khi có người xin lại / in thẳng (thẻ nhập / huỷ / hết hạn → thôi, như mọi dòng khác)
    ORDER BY xu_ly_luc DESC, id DESC LIMIT 50`, [luc, nguoi, vaiTro, luc.slice(0, 10) + 'T00:00:00', luc]);
  return { cho: the, phieu_kho: (await phieuKhoCho(csdl, { nguoi, vaiTro, cd: cd.phieu_kho, luc })).map((p) => kemTen(p, p.nguoi_tao)),
    da_xu_ly: xong.map(({ lenh_tt: tt, ...y }) => ({ ...choMan(y, luc), lenh: lenhCua(tt) })) };   // lệnh gift lỗi: Trạm in không liệt kê (tờ mang mã) → người duyệt thấy ở đây
}

/**
 * Tóm tắt cho nhịp hỏi ở MỌI máy: id yêu cầu + phiếu kho mà NGƯỜI HỎI duyệt được (máy kêu khi thấy id mới), tiếng theo loại, cờ im lặng ngoài giờ,
 * và (chủ quán) thẻ "ℹ … đã duyệt" hôm nay của loại bật "để biết". Nhân viên: không có gì để duyệt.
 */
async function tomTat(csdl, { nguoi, vaiTro, luc, dangMo }) {
  const cd = await docCaiDat(csdl);
  const am = Object.fromEntries(Object.entries(tinh.LOAI).map(([ma, l]) => [ma, l.am]));
  const im = Object.fromEntries(Object.entries(cd).map(([ma, c]) => [ma, tinh.imLang(c, dangMo)]));
  // HUY-LIEN-2 B6: người xin thấy kết quả hôm nay của yêu cầu huỷ CỦA MÌNH (mọi vai trò) — số hoàn đọc ở sổ (máy chủ đã ghi), không tính lại
  // (quá hạn mà chưa ai ghi: đọc bằng TT, lúc = het_han — nhịp hỏi không ghi CSDL)
  const ketQua = (await csdl.query(`SELECT id, ma_cuoi, ${TT} AS trang_thai, nguoi_xu_ly, COALESCE(xu_ly_luc, het_han) AS xu_ly_luc, cach_hoan, ly_do_tu_choi,
      (SELECT h.so_tien FROM pos_hoan_tien_mat h WHERE h.order_id = pos_yeu_cau.doi_tuong_id) AS so_tien
    FROM pos_yeu_cau WHERE loai IN (?, ?) AND nguoi_xin = ? AND ${TT} IN ('duyet', 'tu_choi', 'het_hieu_luc', 'het_han') AND COALESCE(xu_ly_luc, het_han) >= ? ORDER BY id`,
  [luc, ...LOAI_HUY, nguoi, luc, luc.slice(0, 10) + 'T00:00:00'])).map((d) => ({ ...d, id: Number(d.id), so_tien: d.so_tien == null ? null : Number(d.so_tien) }));
  const cachLam = {};   // CAN-DUYET-2: nút cũ hiện gì (cả nhân viên); TANG-TAY-1: CÙNG cachLamLoai với cổng
  for (const ma of tinh.LOAI_LAM) cachLam[ma] = await cachLamLoai(csdl, vaiTro, cd[ma], ma);
  if (vaiTro !== 'owner' && vaiTro !== 'manager') return { so: 0, cho_ids: [], cho_loai: {}, phieu_ids: [], de_biet: [], ket_qua: ketQua, am, im, cach_lam: cachLam };
  const loaiYc = Object.keys(tinh.LOAI).filter((ma) => ma !== 'phieu_kho' && !tinh.LOAI[ma].khongDuyet);   // loại nằm ở pos_yeu_cau (giao_viec: bảng riêng, không duyệt)
  const dsLoai = (ds) => `loai IN (${ds.map(() => '?').join(', ')})`;
  const duoc = [];   // HUY-LIEN-2: Cài đặt việc + quyền riêng của loại — một vị từ với thẻ (duocDuyetLoai)
  for (const ma of loaiYc) if (await duocDuyetLoai(csdl, vaiTro, cd, ma) && await nguoiCoMaThem(csdl, nguoi, ma)) duoc.push(ma);   // OTP-QUAY-2: + đích danh
  const cho = duoc.length ? await csdl.query(`SELECT id, loai FROM pos_yeu_cau WHERE ${dsLoai(duoc)} AND trang_thai = 'cho' AND het_han > ? AND nguoi_xin <> ?
    AND ${CHON} ORDER BY id`, [...duoc, luc, nguoi, nguoi, vaiTro]) : [];
  const phieu = (await phieuKhoCho(csdl, { nguoi, vaiTro, cd: cd.phieu_kho, luc })).filter((p) => p.duoc_duyet).map((p) => Number(p.id));
  // "để biết" theo TỪNG loại bật ô đó (HUY-LIEN-2 B6: quản lý duyệt huỷ — tiền đã ra két / tài khoản quán — chủ quán vẫn được báo, kèm số ở sổ hoàn)
  const biet = vaiTro === 'owner' ? loaiYc.filter((ma) => cd[ma].de_biet === 1) : [];
  const deBiet = biet.length
    ? await csdl.query(`SELECT id, loai, ma_cuoi, khach_sdt, du_lieu, nguoi_xu_ly, xu_ly_luc, lan_in, cach_hoan,
        CASE WHEN loai = '${HOAN}' THEN (SELECT h.so_tien FROM pos_hoan_tien h WHERE h.yeu_cau_id = pos_yeu_cau.id)
          ELSE (SELECT h.so_tien FROM pos_hoan_tien_mat h WHERE pos_yeu_cau.loai IN ('${HUY}', '${HUY_HO}') AND h.order_id = pos_yeu_cau.doi_tuong_id) END AS so_tien
      FROM pos_yeu_cau WHERE ${dsLoai(biet)} AND trang_thai = 'duyet' AND ly_do_ma <> 'chu_in_thang' AND nguoi_xu_ly <> ? AND xu_ly_luc >= ? ORDER BY id`,
    [...biet, nguoi, luc.slice(0, 10) + 'T00:00:00'])
    : [];
  return { so: cho.length + phieu.length, cho_ids: cho.map((r) => Number(r.id)), cho_loai: Object.fromEntries(cho.map((r) => [Number(r.id), r.loai])), phieu_ids: phieu,
    de_biet: deBiet.map((d) => ({ id: Number(d.id), loai: d.loai, ma_cuoi: d.ma_cuoi, nguoi_xu_ly: d.nguoi_xu_ly, xu_ly_luc: d.xu_ly_luc, lan_in: d.lan_in,
      cach_hoan: d.cach_hoan, so_tien: d.so_tien == null ? null : Number(d.so_tien), mo_ta: tinh.moTa({ ...d, du_lieu: docJson(d.du_lieu) }) })),
    ket_qua: ketQua, am, im, cach_lam: cachLam };
}

/** Sổ in: theo thẻ (`theId`), theo khách (`sdt`) hoặc theo kỳ [tu, den] (YYYY-MM-DD). Không mã đầy đủ. */
async function soIn(csdl, { theId, sdt, tu, den, luc }) {
  const [dk, p] = theId ? ['doi_tuong_id = ?', [theId]] : sdt ? ['khach_sdt = ?', [sdt]] : ['substr(xin_luc, 1, 10) BETWEEN ? AND ?', [tu, den]];
  return (await csdl.query(`SELECT ${COT} FROM pos_yeu_cau WHERE loai = 'in_gift' AND ${dk} ORDER BY id`, [luc, ...p])).map((y) => choMan(y, luc));
}

/** Cho khối gift card của hồ sơ khách / đơn: mỗi thẻ → { so_in: [...], yeu_cau: { id, trang_thai, lenh } | null } (yêu cầu gần nhất còn đáng hiện). */
async function choThe(csdl, ids, luc) {
  if (!ids.length) return new Map();
  const ds = await csdl.query(`SELECT ${COT}, ${LENH_TT}
    FROM pos_yeu_cau WHERE loai = 'in_gift' AND doi_tuong_id IN (${ids.map(() => '?').join(',')}) ORDER BY id`, [luc, ...ids]);
  const kq = new Map(ids.map((id) => [Number(id), { so_in: [], yeu_cau: null }]));
  for (const y of ds) {
    const m = kq.get(Number(y.doi_tuong_id));
    m.so_in.push(choMan(y, luc));
    // dòng MỚI NHẤT quyết định (thứ tự id): chủ quán in thẳng / từ chối / hết hạn sau một lệnh lỗi → thôi báo trạng thái cũ
    m.yeu_cau = y.trang_thai === 'cho' || (y.trang_thai === 'duyet' && y.ly_do_ma !== 'chu_in_thang')
      ? { id: Number(y.id), trang_thai: y.trang_thai, lenh: lenhCua(y.lenh_tt) } : null;
  }
  return kq;
}

module.exports = { laHuy, nguoiDuyetChon, timNguoiDuyetChon, chonNguoiDuyet, ghiHetHan, docCaiDat, luuCaiDat, xinIn, xinHuy, kiemThan, kiemViec, xinViec, cachLamLoai, kiemDuyet, duyet, ghiHetHieuLuc, dongYeuCauHuy, tuChoi, ghiInThang, hop, tomTat, soIn, choThe };
