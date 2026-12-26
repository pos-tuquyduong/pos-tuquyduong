/**
 * THONG-BAO-KM-1 — đọc / ghi CSDL của mục thông báo (khuôn LUAT §3: duong.js nhận yêu cầu, tinh.js phép tính, duLieu.js CSDL).
 * Mọi hàm nhận `csdl` (database.js) + giờ `luc` truyền vào (getNow ở chỗ gọi) → bài thử chạy tất định.
 * Lỗi trả dạng [status, code, lời] (duong.js đổi ra { error, code }).
 */
const H = require('./hangSo');
const tinh = require('./tinh');
const { kiemMo } = require('./mo');
const nhom = require('./nhomKhach');
const goi = require('./loiGoi');   // KHACH-TQ-1: tin mang tên từng khách
const { docCaiDat, chuDon, TIN_DANG_NHAP_QUAY } = require('../utils/thongBao');

const NGUOI_XEM = 50;   // số người xem trước được ở ngăn soạn tin mang tên
const loi = (st, code, chu) => ({ loi: [st, code, chu] });

/** Cài đặt đang dùng: tb_bat (công tắc quán), trần / giờ yên lặng (giá trị lạ → mặc định), mốc bật lại (Q9). */
async function docCaiDatKm(csdl) {
  const khoa = [...Object.keys(H.CAI_DAT), H.KHOA_BAT_LAI, 'tb_bat'];
  const m = Object.fromEntries((await csdl.query(`SELECT key, value FROM pos_settings WHERE key IN (${khoa.map(() => '?').join(', ')})`, khoa)).map((r) => [r.key, r.value]));
  return { ...tinh.caiDatTuDong(m), bat: m.tb_bat === '1', bat_lai_luc: tinh.chuanLuc(m[H.KHOA_BAT_LAI]) || '' };
}

const dsLoai = (csdl) => csdl.query(`SELECT ma, ten, bieu_tuong, tieu_de_mau, noi_dung_mau, mo_mac_dinh, gui_cho_mac_dinh, nhom
  FROM tb_km_loai WHERE bat = 1 ORDER BY thu_tu, ma`);

/** Phần chữ chung của tin soạn tay và gửi thử: loại (đang bật), tiêu đề, nội dung, mo → { loai, tieu_de, noi_dung, mo, hanMo } | { loi }. */
async function kiemNoiDung(csdl, b, luc) {
  const loai = typeof b.loai === 'string' ? await csdl.queryOne('SELECT ma, nhom FROM tb_km_loai WHERE ma = ? AND bat = 1', [b.loai]) : null;
  if (!loai) return loi(400, 'TIN_KHONG_HOP_LE', 'Chọn loại tin');
  const tieuDe = tinh.kiemChu(b.tieu_de, H.GIOI_HAN.tieu_de);
  if (!tieuDe) return loi(400, 'TIN_KHONG_HOP_LE', `Tiêu đề 1–${H.GIOI_HAN.tieu_de} ký tự, một dòng`);
  const noiDung = tinh.kiemChu(b.noi_dung, H.GIOI_HAN.noi_dung);
  if (!noiDung) return loi(400, 'TIN_KHONG_HOP_LE', `Nội dung 1–${H.GIOI_HAN.noi_dung} ký tự, một dòng`);
  if (goi.coTen(noiDung) && !tinh.kiemChu(goi.loiViet(noiDung), H.LOI_GOI.loi_toi_da)) return loi(400, 'TIN_KHONG_HOP_LE', `Lời nhắn sau tên khách 1–${H.LOI_GOI.loi_toi_da} ký tự`);
  const mo = await kiemMo(csdl, b.mo, luc);
  if (!mo) return loi(400, 'TIN_KHONG_HOP_LE', 'Chỗ mở trong App không có hoặc không còn');
  // THONG-BAO-KM-2: tin mở một mã săn sale phải ghi ĐÚNG mã đó trong chữ — chữ và chỗ mở không được lệch nhau (khách gõ mã theo chữ)
  const ma = String(b.mo).startsWith('ma:') ? String(b.mo).slice(3) : '';
  if (ma && !tinh.coMaTrongChu(`${tieuDe} ${noiDung}`, ma)) return loi(400, 'MA_KHONG_CO_TRONG_CHU', `Ghi mã ${ma} trong tiêu đề hoặc nội dung tin`);
  return { loai: loai.ma, nhom: loai.nhom, tieu_de: tieuDe, noi_dung: noiDung, mo: b.mo, hanMo: mo.het_han };
}

/** Đếm trước khi gửi (ô Gửi cho): số khách nhóm, số khách sẽ được đẩy, số khách có máy nhưng hôm nay đã đủ trần (chỉ vào hộp). null = nhóm sai. */
async function demNhom(csdl, guiCho, luc) {
  const dk = await nhom.dieuKienNhom(csdl, guiCho, luc);
  if (!dk) return null;
  const cd = await docCaiDatKm(csdl);
  const c = nhom.cauKhach(dk, cd, luc);
  const r = await csdl.queryOne(`SELECT COUNT(*) AS n, SUM(CASE WHEN co_may AND da_day < ? THEN 1 ELSE 0 END) AS day,
    SUM(CASE WHEN co_may AND da_day >= ? THEN 1 ELSE 0 END) AS du FROM (${c.sql})`, [cd.toi_da_ngay, cd.toi_da_ngay, ...c.ts]);
  return { so_khach: Number(r.n) || 0, so_day: Number(r.day) || 0, so_du_tran: Number(r.du) || 0 };
}

const cungNgay = (a, b) => a.slice(0, 10) === b.slice(0, 10);
/** Phép kiểm CHUNG của tạo và sửa tin (một quy tắc — một hàm). b = { loai, tieu_de, noi_dung, mo, gui_cho, het_han?, hen_luc? (thiếu = gửi ngay) }.
 *  Gửi ngay trong giờ yên lặng → 409 GIO_YEN_LANG + goi_y; hẹn vào giờ yên lặng → tự dời tới hết giờ yên lặng.
 *  → { nd, hen, hetHan, hanTuDat (1 = chủ quán tự đặt hạn, 0 = hạn mặc định) } | { loi } */
async function kiemTin(csdl, b, luc) {
  b = b || {};
  const nd = await kiemNoiDung(csdl, b, luc);
  if (nd.loi) return nd;
  if (!nhom.guiDuoc(b.gui_cho) || !(await nhom.dieuKienNhom(csdl, b.gui_cho, luc))) return loi(400, 'TIN_KHONG_HOP_LE', 'Nhóm khách không hợp lệ');
  const cd = await docCaiDatKm(csdl);
  // tin mang tên gửi cho đúng người đang mở ngăn soạn thấy → báo ngay, không ghi một tin rồi lặng lẽ "lỡ giờ"
  if (goi.coTen(nd.noi_dung) && !cd.bat) return loi(409, 'CONG_TAC_TAT', 'Công tắc "Gửi thông báo cho khách" đang tắt — bật ở Cài đặt › App khách hàng rồi thử lại');
  let hen = luc;
  if (b.hen_luc !== undefined && b.hen_luc !== null && b.hen_luc !== '') {
    hen = tinh.chuanLuc(b.hen_luc);
    if (!hen || hen < tinh.congGiay(luc, -H.HEN_QUA_KHU_GIAY)) return loi(400, 'TIN_KHONG_HOP_LE', 'Giờ hẹn không hợp lệ hoặc đã qua');
    if (tinh.trongGioYen(hen, cd)) hen = tinh.hetGioYen(hen, cd);
    if (nhom.trongNgay(b.gui_cho) && !cungNgay(hen, luc)) return loi(409, 'CHI_TRONG_NGAY', `Nhóm "${nhom.tenNhom(b.gui_cho)}" chỉ gửi trong ngày — hẹn sang ngày khác thì người nhận sẽ khác`);
  } else if (tinh.trongGioYen(luc, cd)) {
    if (nhom.trongNgay(b.gui_cho) && !cungNgay(tinh.hetGioYen(luc, cd), luc)) return loi(409, 'CHI_TRONG_NGAY', `Đang giờ yên lặng tới ${cd.gio_yen_den} ngày mai, lúc đó đã qua ngày. Mở từng khách để nhắn Zalo`);
    return { ...loi(409, 'GIO_YEN_LANG', `Đang giờ yên lặng (${cd.gio_yen_tu}–${cd.gio_yen_den}) — hẹn sang lúc hết giờ yên lặng?`), goi_y: tinh.hetGioYen(luc, cd) };
  }
  // hạn mặc định suy từ `mo` (gio_vang: giờ kết thúc) tính theo giờ GỬI, không theo giờ soạn (hẹn tin Giờ vàng cho ngày mai)
  let hetHan = hen === luc ? nd.hanMo : ((await kiemMo(csdl, nd.mo, hen)) || { het_han: nd.hanMo }).het_han;
  const hanTuDat = b.het_han !== undefined && b.het_han !== null && b.het_han !== '' ? 1 : 0;   // 0 = hạn mặc định — tấm Sửa không gửi lại (bước 084)
  if (hanTuDat) {
    hetHan = tinh.chuanLuc(b.het_han);
    if (!hetHan) return loi(400, 'TIN_KHONG_HOP_LE', 'Hạn của tin không hợp lệ');
  }
  if (hetHan && hetHan <= hen) return loi(400, 'TIN_KHONG_HOP_LE', 'Hạn của tin phải sau giờ gửi');
  return { nd, hen, hetHan, hanTuDat };
}

const TIN_TRUNG = "gui_cho = ? AND noi_dung = ? AND substr(hen_luc, 1, 10) = ? AND trang_thai IN ('hen', 'dang_gui', 'xong')";
const raTin = (id, k) => ({ tin: { id, hen_luc: k.hen, trang_thai: 'hen' }, canh_bao: tinh.canhBaoChu(`${k.nd.tieu_de} ${k.nd.noi_dung}`) });

/** Tạo tin (soạn tay); ai = { nguoi }. KHACH-TQ-1: tin mang tên cùng lời, cùng nhóm trong một NGÀY GỬI chỉ gửi một lần (bấm đôi, hai máy cùng bấm, đã hẹn từ hôm trước) — điều kiện
 *  nằm trong câu ghi; lần sau → trả tin đã có + trung: true. Tin thường không đổi (gửi lại cùng lời vẫn được). */
async function taoTin(csdl, b, ai, luc) {
  const k = await kiemTin(csdl, b, luc);
  if (k.loi) return k;
  const nd = k.nd;
  const tsTrung = [b.gui_cho, nd.noi_dung, k.hen.slice(0, 10)];
  const r = await csdl.run(`INSERT INTO tb_km_tin (loai, nhom, tieu_de, noi_dung, mo, het_han, han_tu_dat, gui_cho, hen_luc, trang_thai, tao_boi, tao_luc)
    SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, 'hen', ?, ? WHERE ? = 0 OR NOT EXISTS (SELECT 1 FROM tb_km_tin WHERE ${TIN_TRUNG})`,
  [nd.loai, nd.nhom, nd.tieu_de, nd.noi_dung, nd.mo, k.hetHan, k.hanTuDat, b.gui_cho, k.hen, ai.nguoi, luc, goi.coTen(nd.noi_dung) ? 1 : 0, ...tsTrung]);
  if (r.changes !== 1) {
    const cu = await csdl.queryOne(`SELECT id, hen_luc, trang_thai FROM tb_km_tin WHERE ${TIN_TRUNG} ORDER BY id LIMIT 1`, tsTrung);
    // câu nằm trong canh_bao để MỌI màn gửi đều nói ra (màn Thông báo chỉ hiện canh_bao)
    const chu = cu.trang_thai === 'hen' ? `Lời này đã hẹn gửi lúc ${cu.hen_luc.slice(11, 16)}, máy không hẹn thêm lần nữa` : 'Lời này hôm nay đã gửi rồi, máy không gửi thêm lần nữa';
    return { tin: { ...cu, id: Number(cu.id) }, trung: true, canh_bao: [{ ma: 'trung', chu }] };
  }
  return raTin(Number(r.lastInsertRowid), k);
}

/** Câu ghi lên tin CHƯA bắt đầu gửi không đổi dòng nào: tin đã bắt đầu gửi / xong / huỷ / lỡ giờ → 409; không có (hoặc tin gửi thử) → 404. */
const khongConHen = async (csdl, id, viec) => ((await csdl.queryOne("SELECT 1 AS c FROM tb_km_tin WHERE id = ? AND trang_thai <> 'thu'", [id]))
  ? loi(409, 'DA_BAT_DAU_GUI', `Tin đã bắt đầu gửi, đã xong hoặc đã huỷ — không ${viec} được`) : loi(404, 'KHONG_TIM_THAY', 'Không có tin này'));

/** Sửa tin CHƯA bắt đầu gửi (chủ quán câu 12): cùng phép kiểm lúc tạo; điều kiện trạng thái trong câu ghi; so_sua + 1 (nhịp không ghi theo bản cũ). */
async function suaTin(csdl, id, b, ai, luc) {
  const k = await kiemTin(csdl, b, luc);
  if (k.loi) return k;
  const nd = k.nd;
  const r = await csdl.run(`UPDATE tb_km_tin SET loai = ?, nhom = ?, tieu_de = ?, noi_dung = ?, mo = ?, het_han = ?, han_tu_dat = ?, gui_cho = ?, hen_luc = ?,
    sua_boi = ?, sua_luc = ?, so_sua = so_sua + 1 WHERE id = ? AND trang_thai = 'hen'`,
  [nd.loai, nd.nhom, nd.tieu_de, nd.noi_dung, nd.mo, k.hetHan, k.hanTuDat, b.gui_cho, k.hen, ai.nguoi, luc, id]);
  return r.changes === 1 ? raTin(id, k) : khongConHen(csdl, id, 'sửa');
}

/** Huỷ tin CHƯA bắt đầu gửi (điều kiện trong câu ghi). */
async function huyTin(csdl, id, ai, luc) {
  const r = await csdl.run("UPDATE tb_km_tin SET trang_thai = 'huy', huy_boi = ?, huy_luc = ? WHERE id = ? AND trang_thai = 'hen'", [ai.nguoi, luc, id]);
  return r.changes === 1 ? {} : khongConHen(csdl, id, 'huỷ');
}

/** KHACH-TQ-1: các tin gửi MỘT khách đang hiện ở màn Thông báo → mục "Một khách: <tên>" cho ô "Gửi cho" (đọc được tên, Sửa / Gửi lại vẫn đúng người đó). */
async function nhomMotKhach(csdl) {
  return (await csdl.query(`SELECT DISTINCT t.gui_cho AS ma, c.name FROM (SELECT gui_cho, trang_thai, id FROM tb_km_tin WHERE trang_thai <> 'thu' ORDER BY trang_thai = 'hen' DESC, id DESC LIMIT 200) t
    LEFT JOIN pos_customers c ON c.id = CAST(substr(t.gui_cho, 7) AS INTEGER) WHERE substr(t.gui_cho, 1, 6) = 'khach_' AND substr(t.gui_cho, 7) GLOB '[0-9]*'`))
    .map((x) => ({ ma: x.ma, ten: `Một khách: ${x.name || 'chưa có tên'}`, tham_so: null }));
}

/** KHACH-TQ-1 — ngăn soạn tin mang tên của tab Khách: ai nhận, ai không, lời gọi của từng người nhận (≤ NGUOI_XEM người đầu, để xem trước đúng tin sẽ tới).
 *  → { bat, tieu_de, dau_cho, loi_toi_da, so_khach, so_nhan, chua_app, tat_uu_dai, du_tran, goi } | null (nhóm sai). */
async function tinTen(csdl, guiCho, luc) {
  const dk = nhom.guiDuoc(guiCho) ? await nhom.dieuKienNhom(csdl, guiCho, luc) : null;
  if (!dk) return null;
  const cd = await docCaiDatKm(csdl);
  const c = nhom.cauKhach(dk, cd, luc);
  const ds = await csdl.query(`SELECT k.*, EXISTS (SELECT 1 FROM tb_thiet_bi t WHERE t.khach_id = k.khach_id) AS co_app, x.name, x.xung_ho FROM (${c.sql}) k JOIN pos_customers x ON x.id = k.khach_id ORDER BY k.khach_id`, c.ts);
  const nhan = ds.filter((x) => x.co_may && x.da_day < cd.toi_da_ngay);
  const ten = String((await csdl.queryOne("SELECT value FROM pos_settings WHERE key = 'store_name'"))?.value || '');
  return {
    bat: cd.bat, tieu_de: tinh.kiemChu(ten, H.GIOI_HAN.tieu_de) || H.TEN_QUAN_MAC_DINH, dau_cho: H.LOI_GOI.dau, loi_toi_da: H.LOI_GOI.loi_toi_da,
    so_khach: ds.length, so_nhan: nhan.length, chua_app: ds.filter((x) => !x.co_app).length, tat_uu_dai: ds.filter((x) => x.co_app && !x.co_may).length,
    du_tran: ds.filter((x) => x.co_may && x.da_day >= cd.toi_da_ngay).length, goi: (nhan.length ? nhan : ds).slice(0, NGUOI_XEM).map(goi.goiKhach),   // không ai nhận trong App (nhắn Zalo một khách) → vẫn có lời gọi
  };
}

/** KHACH-TQ-1: người gọi không được xem báo cáo → nhóm "còn tiền ví" chỉ đọc được tên (nhóm đó không nằm trong ô "Gửi cho" của họ). */
const cheNhom = (xemTien) => (t) => (xemTien || !nhom.canTien(t.gui_cho) ? t : { ...t, gui_cho: nhom.tenNhom(t.gui_cho) });

/** Sắp gửi + Đã gửi (100 tin gần nhất), kèm số máy / tới được / lượt mở TÍNH từ tb_km_gui, tb_km_mo (luật 7). `gui_cho` là MÃ nhóm — màn gửi lại đúng mã này khi Sửa / Gửi lại. */
async function dsTin(csdl, xemTien = false) {
  const che = cheNhom(xemTien);
  const cot = `t.id, t.loai, t.nhom, t.tieu_de, t.noi_dung, t.mo, t.het_han, t.han_tu_dat, t.gui_cho, t.hen_luc, t.trang_thai, t.ly_do, t.bat_dau_luc, t.tao_boi, t.sua_boi, t.sua_luc`;
  const sap = await csdl.query(`SELECT ${cot} FROM tb_km_tin t WHERE t.trang_thai = 'hen' ORDER BY t.hen_luc, t.id`);
  const da = await csdl.query(`SELECT ${cot},
      (SELECT COUNT(*) FROM tb_km_gui g WHERE g.tin_id = t.id) AS so_may,
      (SELECT COUNT(*) FROM tb_km_gui g WHERE g.tin_id = t.id AND g.ket_qua = 'ok') AS so_ok,
      (SELECT COUNT(*) FROM tb_km_mo o WHERE o.tin_id = t.id) AS so_mo
    FROM tb_km_tin t WHERE t.trang_thai IN ('dang_gui', 'xong', 'lo_gio', 'huy') ORDER BY COALESCE(t.bat_dau_luc, t.hen_luc) DESC, t.id DESC LIMIT 100`);
  return { sap_gui: sap.map(che), da_gui: da.map((t) => che({ ...t, so_may: Number(t.so_may), so_ok: Number(t.so_ok), so_mo: Number(t.so_mo) })) };
}

/** THONG-BAO-KM-2 — báo cáo MỘT tin (luật 7: TÍNH từ tb_km_gui, tb_km_mo, tb_km_nhan): máy gửi / tới được / lỗi / gỡ, lượt mở từ màn khoá (day) và từ
 *  hộp tin (hop), % mở = mở từ màn khoá / máy tới được (trần 100), tách nền tảng, số khách nhận đẩy / chỉ vào hộp. Tin gửi thử / không có → null (404). */
async function baoCao(csdl, id, xemTien = false) {
  const tin = await csdl.queryOne(`SELECT id, loai, nhom, tieu_de, noi_dung, mo, het_han, gui_cho, hen_luc, trang_thai, ly_do, bat_dau_luc, xong_luc, tao_boi, tao_luc
    FROM tb_km_tin WHERE id = ? AND trang_thai <> 'thu'`, [id]);
  if (!tin) return null;
  const so = (x) => Number(x) || 0;
  const g = await csdl.query('SELECT nen_tang, ket_qua, COUNT(*) AS n FROM tb_km_gui WHERE tin_id = ? GROUP BY nen_tang, ket_qua', [id]);
  const m = await csdl.query('SELECT nen_tang, tu, COUNT(*) AS n FROM tb_km_mo WHERE tin_id = ? GROUP BY nen_tang, tu', [id]);
  const k = Object.fromEntries((await csdl.query('SELECT trang_thai, COUNT(*) AS n FROM tb_km_nhan WHERE tin_id = ? GROUP BY trang_thai', [id])).map((r) => [r.trang_thai, so(r.n)]));
  const tong = (ds, loc) => ds.filter(loc).reduce((a, r) => a + so(r.n), 0);
  const may = { tong: tong(g, () => true), ok: tong(g, (r) => r.ket_qua === 'ok'), loi: tong(g, (r) => r.ket_qua === 'loi'), go: tong(g, (r) => r.ket_qua === 'go') };
  const moDay = tong(m, (r) => r.tu === 'day');
  return {
    tin: cheNhom(xemTien)(tin), may,
    mo: { day: moDay, hop: tong(m, (r) => r.tu === 'hop'), khong_ro: tong(m, (r) => r.tu !== 'day' && r.tu !== 'hop'), phan_tram: tinh.phanTramMo(moDay, may.ok) },
    nen_tang: Object.fromEntries(H.NEN_TANG.map((n) => [n, { may: tong(g, (r) => r.nen_tang === n), ok: tong(g, (r) => r.nen_tang === n && r.ket_qua === 'ok'),
      mo: tong(m, (r) => r.nen_tang === n) }])),
    // dòng nhận giữ GIU_HOP_NGAY ngày — tin cũ hơn thì số khách về 0 (số máy / lượt mở vẫn còn)
    khach: { day: (k.da || 0) + (k.dang || 0), hop: k.hop || 0, cho: k.cho || 0, lo_gio: k.lo_gio || 0 },
  };
}

/** Ô "Người nhận" (B8 bổ sung): đếm KHÁCH (không máy), bỏ XOA-; "bật Ưu đãi" cùng vị từ máy với câu chọn người nhận. */
async function nguoiNhan(csdl, luc) {
  const cd = await docCaiDatKm(csdl);
  const m = nhom.mayUuDai(cd.bat_lai_luc);
  const dem = async (dk, ts = []) => Number((await csdl.queryOne(`SELECT COUNT(DISTINCT m.khach_id) AS n FROM tb_thiet_bi m JOIN pos_customers c ON c.id = m.khach_id
    WHERE c.phone NOT LIKE 'XOA-%' AND ${dk}`, ts)).n) || 0;
  const nen = (t) => dem(`${tinh.NEN_TANG_SQL} = ?`, [t]);   // cùng luật nền tảng với sổ gửi (tinh.nenTang)
  return {
    don_hang: await dem('m.cho_phep = 1'),
    uu_dai: await dem(m.sql, m.ts),
    ios: await nen('ios'), android: await nen('android'), web: await nen('web'),
    tat_uu_dai_30: Number((await csdl.queryOne(`SELECT COUNT(DISTINCT s.khach_id) AS n FROM tb_km_dong_y s JOIN pos_customers c ON c.id = s.khach_id
      WHERE c.phone NOT LIKE 'XOA-%' AND s.nguon = 'doi_cong_tac' AND s.uu_dai = 0 AND s.luc >= ?
        AND NOT EXISTS (SELECT 1 FROM tb_thiet_bi m WHERE m.khach_id = s.khach_id AND ${m.sql})`, [tinh.congNgay(luc, -H.GIU_HOP_NGAY), ...m.ts])).n) || 0,
  };
}

// ── Hộp tin App ────────────────────────────────────────────────────────────
const COT_HOP = 't.id, t.nhom, t.tieu_de, t.noi_dung, t.bat_dau_luc AS luc, t.het_han, t.mo';
const raHop = (t, kh) => ({ id: String(t.id), nhom: t.nhom, tieu_de: t.tieu_de, noi_dung: goi.dienTen(t.noi_dung, kh), luc: t.luc, het_han: t.het_han || null, mo: t.mo });

/** Hộp tin của khách: tin ưu đãi / tin quán đã bắt đầu gửi tới nhóm có khách + tin đơn của chính khách (theo SĐT hiện tại) + OTP-QUAY-2 tin "đăng nhập
 *  bằng mã tại quầy" (mã quầy đánh dấu bao_khach — maKhach.xacMinhMa) — 30 ngày, ≤ 50, mới trước. */
async function hopKhach(csdl, khach, luc) {
  const moc = tinh.congNgay(luc, -H.GIU_HOP_NGAY);
  const km = await csdl.query(`SELECT ${COT_HOP} FROM tb_km_nhan n JOIN tb_km_tin t ON t.id = n.tin_id
    WHERE n.khach_id = ? AND t.trang_thai IN ('dang_gui', 'xong') AND t.bat_dau_luc >= ? ORDER BY t.bat_dau_luc DESC, t.id DESC LIMIT ?`, [khach.id, moc, H.HOP_TOI_DA]);
  const cd = await docCaiDat();
  const don = (await csdl.query(`SELECT g.id, g.ma_don, g.luc, o.code FROM tb_da_gui g JOIN pos_don_app a ON a.ma = g.ma_don
      JOIN pos_phien_thanh_toan p ON p.id = a.phien_id JOIN pos_orders o ON o.id = p.order_id
    WHERE a.phone = ? AND g.luc >= ? ORDER BY g.luc DESC, g.id DESC LIMIT ?`, [khach.phone, moc, H.HOP_TOI_DA]))
    .map((d) => ({ id: 'd' + d.id, nhom: 'don_hang', tieu_de: cd.tieu_de, noi_dung: chuDon(cd, { ma: d.ma_don, code: d.code }), luc: d.luc, het_han: null, mo: 'don:' + d.ma_don }));
  const quay = (await csdl.query(`SELECT id, dung_luc FROM pos_kh_ma_dang_nhap WHERE sdt = ? AND bao_khach = 1 AND dung_luc >= ?
    ORDER BY dung_luc DESC, id DESC LIMIT ?`, [khach.phone, moc, H.HOP_TOI_DA]))
    .map((m) => ({ id: 'q' + m.id, nhom: 'tai_khoan', tieu_de: TIN_DANG_NHAP_QUAY.tieu_de, noi_dung: TIN_DANG_NHAP_QUAY.noiDung(m.dung_luc), luc: m.dung_luc,
      het_han: null, mo: 'trang_chu' }));
  return [...km.map((t) => raHop(t, khach)), ...don, ...quay].sort((a, b) => (a.luc < b.luc ? 1 : a.luc > b.luc ? -1 : 0)).slice(0, H.HOP_TOI_DA);
}

/** Hộp tin chung (khách CHƯA đăng nhập, B12): chỉ tin "Tất cả khách" đã bắt đầu gửi, chưa hết hạn, 30 ngày, ≤ 50, mới trước. */
async function hopChung(csdl, luc) {
  return (await csdl.query(`SELECT ${COT_HOP} FROM tb_km_tin t WHERE t.gui_cho = 'tat_ca' AND t.trang_thai IN ('dang_gui', 'xong')
    AND t.bat_dau_luc >= ? AND (t.het_han IS NULL OR t.het_han > ?) ORDER BY t.bat_dau_luc DESC, t.id DESC LIMIT ?`,
  [tinh.congNgay(luc, -H.GIU_HOP_NGAY), luc, H.HOP_TOI_DA])).map((t) => raHop(t, null));
}

/** Đếm chạm (KHÔNG danh tính): tin có thật, đã gửi, ≤ 30 ngày → ghi tb_km_mo; không thì false (404). */
async function ghiCham(csdl, id, nenTang, tu, luc) {
  if (!/^\d{1,12}$/.test(id) || !(await csdl.queryOne("SELECT 1 AS c FROM tb_km_tin WHERE id = ? AND trang_thai IN ('dang_gui', 'xong') AND bat_dau_luc >= ?",
    [Number(id), tinh.congNgay(luc, -H.GIU_HOP_NGAY)]))) return false;
  await csdl.run('INSERT INTO tb_km_mo (tin_id, nen_tang, tu, luc) VALUES (?, ?, ?, ?)', [Number(id), nenTang, tu || null, luc]);
  return true;
}

module.exports = { tinTen, docCaiDatKm, dsLoai, kiemNoiDung, kiemTin, demNhom, baoCao, taoTin, suaTin, huyTin, dsTin, nhomMotKhach, nguoiNhan, hopKhach, hopChung, ghiCham };
