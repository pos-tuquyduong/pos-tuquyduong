/**
 * KENH-1a — phép tính THUẦN của bán theo kênh (không đọc CSDL; bài thử cong_cu/thu_KENH1a.js). Tiền là số nguyên đồng; % là PHẦN NGHÌN số nguyên
 * (25% = 250, 4,5% = 45) — không số thực nào trong phép tiền.
 */
const DON_VI_LAM_TRON = 1000;          // giá kênh làm tròn tới 1.000đ (chủ quán 01.11)
const MAU_MA_SAN = /^[A-Z0-9#-]{1,30}$/;   // mã đơn của sàn sau chuẩn hoá
const MAU_TIEN_TO = /^[A-Z]{1,4}$/;
const TIEN_TO_CUA_QUAN = ['HD', 'APP'];    // dãy số hoá đơn của quầy / App (utils/helpers.js capSoHoaDon) — kênh không được dùng

/** Giá kênh của một giá quầy: + cong_pn phần nghìn, làm tròn tới 1.000 (nửa lên). */
const giaKenh = (giaQuay, congPn) => Math.round((Number(giaQuay) * (1000 + Number(congPn))) / (1000 * DON_VI_LAM_TRON)) * DON_VI_LAM_TRON;

/** Giá kênh một dòng: "Giá riêng" chỉ cho cỡ Thường (món một cỡ / cỡ gốc — Q5); cỡ khác và topping theo %. */
const giaKenhDong = ({ giaQuay, coGoc, giaRieng, congPn }) => (coGoc && giaRieng != null ? Number(giaRieng) : giaKenh(giaQuay, congPn));

/** COMBO-1d — bản chụp combo (utils/combo.chupCombo) → CÙNG combo ở giá kênh: giá = giá riêng của kênh hoặc giá quầy + %; tiền chênh từng món đổi + %.
 *  Quy giá TRƯỚC rồi đi qua đúng moCombo của quầy nên luật chia giá chỉ có một chỗ. */
const comboGiaKenh = (ct, giaRieng, congPn) => ({ ...ct, gia: giaRieng != null ? Number(giaRieng) : giaKenh(ct.gia, congPn),
  o: ct.o.map((x) => ({ ...x, doi: x.doi.map((d) => ({ ...d, chenh: giaKenh(d.chenh, congPn) })) })) });

/** Phần nghìn của một số tiền, làm tròn tới đồng. */
const phanNghin = (tien, pn) => Math.round((Number(tien) * Number(pn)) / 1000);

/**
 * Tiền một đơn sàn. dong = [{ unit_price, quantity }] (giá đã sửa nếu có). Phí / thuế tính trên TỔNG GIÁ KÊNH trước giảm quán chịu (demo 01.11 — Q3).
 * → { tong_gia_kenh, phi, thue, tong (khách trả sàn), du_kien_ve }
 */
function tienDon(dong, giam, phiPn, thuePn) {
  const tongGiaKenh = dong.reduce((s, d) => s + Number(d.unit_price) * Number(d.quantity), 0);
  const phi = phanNghin(tongGiaKenh, phiPn);
  const thue = phanNghin(tongGiaKenh, thuePn);
  const tong = tongGiaKenh - Number(giam);
  return { tong_gia_kenh: tongGiaKenh, phi, thue, tong, du_kien_ve: tong - phi - thue };
}

/** Mã đơn của sàn: bỏ mọi khoảng trắng, chữ hoa → chuỗi hợp lệ | null. */
function chuanMaSan(s) {
  if (typeof s !== 'string') return null;
  const m = s.replace(/\s+/g, '').toUpperCase();
  return MAU_MA_SAN.test(m) ? m : null;
}

/** Tiền tố kênh hợp lệ (1–4 chữ hoa, không trùng dãy của quầy / App)? → chuỗi | null. */
function kiemTienTo(s) {
  const t = typeof s === 'string' ? s.trim().toUpperCase() : '';
  return MAU_TIEN_TO.test(t) && !TIEN_TO_CUA_QUAN.includes(t) ? t : null;
}

/** Số nguyên ≥ 0 (giá sửa, giảm quán chịu, % phần nghìn) — số thật, không chuỗi. */
const soNguyenKhongAm = (x) => typeof x === 'number' && Number.isSafeInteger(x) && x >= 0;   // số nguyên AN TOÀN (1e21 không qua — tiền phải cộng nhân đúng)

// ─── KENH-1b — báo cáo kênh + sổ "sàn đã chuyển" theo tuần ───
const LECH_TO_DO = 1000;            // sàn chuyển lệch dự kiến về QUÁ số này (đồng, cả hai phía) → tô đỏ (chủ quán, phiếu KENH-1b)

/** Lệch tiền sàn chuyển của MỘT tuần — một hàm cho báo cáo kênh, lần ghi sổ và Đối soát tuần. */
const lechSan = (daChuyen, duKienVe) => {
  const lech = Number(daChuyen) - Number(duKienVe);
  return { lech, do: Math.abs(lech) > LECH_TO_DO };
};

/** MỘT vị từ "đơn vào tiền của kênh" (dự kiến về): hoàn tất và không phải đơn thử — cho gomBaoCao và lần ghi sổ chuyển (POST /kenh/doi-soat). */
const vaoTien = (d) => d.trang_thai === 'completed' && !Number(d.la_thu);

const COT_TIEN = ['tong_gia_kenh', 'giam_quan', 'tong', 'phi', 'thue', 'du_kien_ve'];
const dongRong = (kenh, ky) => ({ ky_tu: ky.tu, ky_den: ky.den, kenh_id: kenh.kenh_id, ten: kenh.ten, tien_to: kenh.tien_to, mau: kenh.mau,
  so_don: 0, so_huy: 0, ...Object.fromEntries(COT_TIEN.map((c) => [c, 0])), sua_gia: { so_dong: 0, chenh: 0 } });

/**
 * Gom báo cáo kênh theo kỳ × kênh (hàm thuần — kỳ do nơi gọi tính bằng doiSoat.tinhKy, không nạp CSDL ở đây).
 * don    = [{ kenh_id, ten, tien_to, mau, thu_tu, ngay (YYYY-MM-DD ngày tạo), trang_thai, la_thu (0/1), tong_gia_kenh, giam_quan, tong, phi, thue, du_kien_ve,
 *           sua_dong, sua_chenh }] — đơn sàn trong khoảng đọc (tháng: tới hết tuần cuối bắt đầu trong khoảng).
 * chuyen = [{ kenh_id, ten, tien_to, mau, thu_tu, tuan_tu, so_tien, ghi_chu, nguoi, luc }] — dòng MỚI NHẤT mỗi (kênh, tuần).
 * nhom   = 'ngay' | 'tuan' | 'thang'; kyCua(ngay) → { tu, den } kỳ chứa ngày; tuanCua(ngay) → { tu, den } tuần chứa ngày; tu / den = biên khoảng báo cáo.
 * Luật: đơn hoàn tất cộng tiền; đơn huỷ (không phải đơn thử) chỉ tăng so_huy; đơn thử bỏ hẳn. Ngày: không cột chuyển. Tuần: số chuyển mới nhất
 * (chưa ghi → chua_ghi, không lệch). Tháng: tuần thuộc tháng theo NGÀY BẮT ĐẦU; đã chuyển = Σ tuần đã ghi; lệch = Σ (chuyển − dự kiến về CỦA TUẦN)
 * trên tuần đã ghi; đỏ khi CÓ tuần đỏ (lệch +/− không triệt tiêu).
 * DONVI-1c — `donVe`: đơn sàn của CẢ quán khi `don` chỉ là của hộ đang xem. Sàn chuyển một khoản cho cả quán nên "đã chuyển" và lệch so với dự kiến về cả quán
 * (cột thêm `ve_ca_quan`), không so với riêng một hộ.
 */
function gomBaoCao(don, chuyen, { nhom, kyCua, tuanCua, tu, den, donVe = null }) {
  const bang = new Map();
  const kenhCua = new Map();
  const lay = (k, ky) => {
    const khoa = `${ky.tu}|${k.kenh_id}`;
    if (!bang.has(khoa)) bang.set(khoa, dongRong(k, ky));
    kenhCua.set(k.kenh_id, k);
    return bang.get(khoa);
  };
  const veTuan = new Map();   // `${tuan_tu}|${kenh_id}` → dự kiến về của tuần (đơn hoàn tất)
  for (const d of (donVe || don).filter(vaoTien)) {
    const kt = `${tuanCua(d.ngay).tu}|${d.kenh_id}`;
    veTuan.set(kt, (veTuan.get(kt) || 0) + Number(d.du_kien_ve));
  }
  const coDong = (d) => !Number(d.la_thu) && d.ngay >= tu && d.ngay <= den && (vaoTien(d) || d.trang_thai === 'cancelled');
  for (const d of (donVe || []).filter(coDong)) lay(d, kyCua(d.ngay));   // hộ đang xem không có đơn trong kỳ vẫn có dòng để ghi số sàn đã chuyển
  for (const d of don.filter(coDong)) {
    const xong = vaoTien(d);
    const r = lay(d, kyCua(d.ngay));
    if (!xong) { r.so_huy += 1; continue; }
    r.so_don += 1;
    for (const c of COT_TIEN) r[c] += Number(d[c]);
    r.sua_gia.so_dong += Number(d.sua_dong || 0);
    r.sua_gia.chenh += Number(d.sua_chenh || 0);
  }
  if (nhom !== 'ngay') {
    const daGhi = new Map();   // `${kỳ.tu}|${kenh}` → [tuần đã ghi]
    for (const c of chuyen) {
      if (c.tuan_tu < tu || c.tuan_tu > den) continue;
      const ky = kyCua(c.tuan_tu);
      lay(c, ky);
      const khoa = `${ky.tu}|${c.kenh_id}`;
      daGhi.set(khoa, [...(daGhi.get(khoa) || []), { so_tien: Number(c.so_tien), ve: veTuan.get(`${c.tuan_tu}|${c.kenh_id}`) || 0, c }]);
    }
    for (const [khoa, r] of bang) {
      const ds = daGhi.get(khoa) || [];
      if (!ds.length) { Object.assign(r, { da_chuyen: null, lech: null, do: false, chua_ghi: true }); continue; }
      const tuan = ds.map((x) => ({ ...x, ...lechSan(x.so_tien, x.ve) }));
      Object.assign(r, { da_chuyen: tuan.reduce((s, x) => s + x.so_tien, 0), lech: tuan.reduce((s, x) => s + x.lech, 0), do: tuan.some((x) => x.do), chua_ghi: false,
        ...(donVe ? { ve_ca_quan: tuan.reduce((s, x) => s + x.ve, 0) } : {}) });
      if (nhom === 'tuan') Object.assign(r, { ghi_chu: ds[0].c.ghi_chu ?? null, nguoi: ds[0].c.nguoi ?? null, luc: ds[0].c.luc ?? null });
    }
  }
  const thuTu = (id) => [Number(kenhCua.get(id)?.thu_tu ?? 0), Number(id)];
  return [...bang.values()].sort((a, b) => (a.ky_tu < b.ky_tu ? -1 : a.ky_tu > b.ky_tu ? 1 : 0)
    || thuTu(a.kenh_id)[0] - thuTu(b.kenh_id)[0] || thuTu(a.kenh_id)[1] - thuTu(b.kenh_id)[1]);
}

module.exports = { DON_VI_LAM_TRON, giaKenh, giaKenhDong, comboGiaKenh, phanNghin, tienDon, chuanMaSan, kiemTienTo, soNguyenKhongAm, LECH_TO_DO, lechSan, vaoTien, gomBaoCao };
