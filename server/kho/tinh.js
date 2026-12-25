/**
 * KHO-1 — phép tính THUẦN của mục kho: không đọc CSDL, không đọc giờ. KHO-2a: định mức, phiếu xuất, chia lô, kết quả, hạn. Dùng lại ở KHO-3.
 */

const KIEU_SAN_PHAM = ['pha_tai_cho', 'lam_san', 'chua_dinh_luong'];

/** Tên gọn: NFC, cắt đầu / cuối, gộp khoảng trắng — giữ hoa / thường. */
function gonTen(ten) {
  return String(ten ?? '').normalize('NFC').trim().replace(/\s+/g, ' ');
}

/** Khoá so tên: gonTen + chữ thường — GIỮ dấu ("Táo tươi" ≠ "Táo đỏ"). */
function chuanHoaTen(ten) {
  return gonTen(ten).toLocaleLowerCase('vi');
}

/** Tên để hiện: như chuanHoaTen rồi viết hoa chữ đầu ("lá  DỨA" → "Lá dứa"). */
function chuanTenHienThi(ten) {
  const t = chuanHoaTen(ten);
  return t.charAt(0).toLocaleUpperCase('vi') + t.slice(1);
}

/** Đổi đơn vị: 1 đơn vị hiện = heSo đơn vị lưu. Mặc định lưu → hiện; veLuu = true thì hiện → lưu. */
function doiDonVi(so, heSo, veLuu = false) {
  return veLuu ? so * heSo : so / heSo;
}

/**
 * Triển khai công thức ra nguyên liệu gốc, cộng dồn. congThuc = { goc: <pos_product_id>, bang: { [spId]: [dòng] } },
 * dòng = { nguyen_lieu_id, luong } hoặc { thanh_phan_id, luong } (lượng cho 1 đơn vị). Trả [{ nguyen_lieu_id, luong }].
 * Gặp vòng (kể cả A→A) → ném lỗi code CONG_THUC_VONG_LAP, `chuoi` = các id từ gốc tới chỗ lặp. Hình kim cương không phải vòng.
 */
function trienKhai(congThuc, soPhan, dungLo = null) {
  const tong = new Map();
  const di = (spId, he, duong) => {
    for (const d of congThuc.bang[spId] || []) {
      if (d.nguyen_lieu_id != null) {
        tong.set(d.nguyen_lieu_id, (tong.get(d.nguyen_lieu_id) || 0) + he * d.luong);
      } else if (dungLo && dungLo.has(d.thanh_phan_id)) {   // KHO-GON-2 Q2: thành phần làm sẵn (gói) → trừ LÔ của nó, không triển khai
        const khoa = 'sp:' + d.thanh_phan_id;
        tong.set(khoa, (tong.get(khoa) || 0) + he * d.luong);
      } else if (duong.includes(d.thanh_phan_id)) {
        const loi = new Error('Công thức vòng lặp');
        loi.code = 'CONG_THUC_VONG_LAP';
        loi.chuoi = [...duong, d.thanh_phan_id];
        throw loi;
      } else {
        di(d.thanh_phan_id, he * d.luong, [...duong, d.thanh_phan_id]);
      }
    }
  };
  di(congThuc.goc, soPhan, [congThuc.goc]);
  return [...tong].map(([k, luong]) => (typeof k === 'string' ? { san_pham_id: Number(k.slice(3)), luong } : { nguyen_lieu_id: k, luong }));
}

/** KHO-GON-2: khoá chung của một thứ trong kho — 'nl:<id>' (nguyên liệu) hoặc 'sp:<id>' (thành phẩm / gói). */
const khoaThu = (d) => (d.nguyen_lieu_id != null ? 'nl:' + d.nguyen_lieu_id : 'sp:' + d.san_pham_id);

/** KHO-GON-2 A2: làm được tối đa bao nhiêu đơn với tồn hiện có. motPhan = [{ khoa, luong }] cho 1 đơn vị, ton = Map khoa → số.
 *  Công thức rỗng → null (không giới hạn); thiếu / âm → 0. SAI_SO: 0.3 / 0.1 = 2.999… vẫn là 3. */
function toiDa(motPhan, ton) {
  if (!motPhan.length) return null;
  return Math.max(0, Math.min(...motPhan.map((d) => Math.floor(Math.max(0, Number(ton.get(d.khoa) ?? 0)) / d.luong + SAI_SO))));
}

/** KHO-GON-2 Q1: thứ cần vượt tồn. can = [{ khoa, luong }] (đã gộp), ton = Map khoa → số. Trả [{ khoa, can, co }]. */
const thieuKho = (can, ton) => can.filter((d) => d.luong > Number(ton.get(d.khoa) ?? 0) + SAI_SO).map((d) => ({ khoa: d.khoa, can: d.luong, co: Number(ton.get(d.khoa) ?? 0) }));

// ── KHO-2a: pha chế · phiếu xuất · kết quả · tồn ──
const SAP_HET_HAN_NGAY = 1;   // còn ≤ 1 ngày → đỏ "sắp hết hạn" (chủ quán chốt 29.10)
const HAN_NGAY_TOI_DA = 3650;   // hạn dùng thành phẩm tối đa 10 năm — số lớn hơn làm phép cộng ngày theo lịch ném lỗi (Date ngoài tầm)
const SAI_SO = 1e-9;
const KHOA_GIA = ['gia_nhap', 'don_gia', 'gia_von', 'tong_uoc_tinh', 'thanh_tien', 'tong_thanh_tien', 'don_vi_gia'];   // KHO-2b: mọi khoá tiền trả ra phải ở đây (KHO-IN-2: tiền phiếu nhận + đơn vị của đơn giá)

/** Thứ trong tuần (0 = chủ nhật) của 'YYYY-MM-DD' theo LỊCH — không dính múi giờ máy (Render chạy UTC). */
function thuCuaNgay(ngay) {
  const [nam, thang, ngayThang] = String(ngay).slice(0, 10).split('-').map(Number);
  const y = thang < 3 ? nam - 1 : nam;
  return (y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) + [0, 3, 2, 5, 0, 3, 5, 1, 4, 6, 2, 4][thang - 1] + ngayThang) % 7;
}

/** Định mức của một món cho thứ `thu`: dòng đúng thứ, không có thì dòng "mọi ngày" (thu NULL), không có nữa → 0. */
function chonDinhMuc(dong, thu) {
  const d = dong.find((x) => x.thu != null && Number(x.thu) === thu) || dong.find((x) => x.thu == null);
  return d ? Number(d.so_luong) : 0;
}

const canLam = (dinhMuc, dangCo) => Math.max(0, dinhMuc - dangCo);

/** Số ngày hạn dùng: chữ số thập phân nguyên, 1 … HAN_NGAY_TOI_DA, còn lại null (true, '0x10', 1.5, 0 đều null). MỘT vị từ cho PUT /san-pham, nhập SX, hanLo. */
const soNgayNguyen = (x) => (/^\d+$/.test(String(x ?? '').trim()) && Number(x) >= 1 && Number(x) <= HAN_NGAY_TOI_DA ? Number(x) : null);

/** mon = [{ san_pham_id, so_phan }] → { theo_mon: [{ san_pham_id, so_phan, nguyen_lieu (dòng nguyên liệu | dòng { san_pham_id } khi dungLo) }], thieu_cong_thuc: [id] }. MỘT hàm cho tạo và sửa phiếu. */
function lapPhieuXuat(mon, bang, dungLo = null) {   // dungLo: chỉ phiếu xuất pha chế truyền (Q2) — đặt hàng / phát sinh giữ cách cũ
  const thieu_cong_thuc = mon.filter((m) => !(bang[m.san_pham_id] || []).length).map((m) => m.san_pham_id);
  const theo_mon = thieu_cong_thuc.length ? [] : mon.map((m) => ({ ...m, nguyen_lieu: trienKhai({ goc: m.san_pham_id, bang }, m.so_phan, dungLo) }));
  return { theo_mon, thieu_cong_thuc };
}

/** Chia lượng cần (mỗi dòng { khoa, luong }) vào các lô đã xếp hạn gần nhất trước ([{ id, con }]). Hết lô → phần thiếu lo_id null (tồn âm, không chặn). */
function chiaTheoLo(can, lo) {
  const con = lo.map((l) => ({ id: l.id, con: Number(l.con) }));
  const manh = [];
  let i = 0;
  for (const c of can) {
    let thieu = c.luong;
    while (thieu > SAI_SO && i < con.length) {
      const lay = Math.min(thieu, con[i].con);
      manh.push({ khoa: c.khoa, lo_id: con[i].id, luong: lay });
      con[i].con -= lay;
      thieu -= lay;
      if (con[i].con <= SAI_SO) i++;
    }
    if (thieu > SAI_SO) manh.push({ khoa: c.khoa, lo_id: null, luong: thieu });
  }
  return manh;
}

/** KHO-2c (chủ quán 31.10): phần đã dùng của lô cũ [{ lo_id, khoa, luong }] → dòng chuyển: +luong bù lô cũ về 0, −(tổng theo khoa) chia vào lô MỚI cùng khoa
 *  ([{ id, khoa, con }] đã xếp hạn gần trước). Lô mới không chứa đủ (số mới < phần đã dùng) → { thieu: { khoa, luong } }. */
function chiaPhanDaDung(daDung, loMoi) {
  const dong = [];
  for (const khoa of [...new Set(daDung.map((d) => d.khoa))]) {
    const cua = daDung.filter((d) => d.khoa === khoa);
    const can = cua.reduce((t, d) => t + d.luong, 0);
    const manh = chiaTheoLo([{ khoa, luong: can }], loMoi.filter((l) => l.khoa === khoa));
    if (manh.some((m) => m.lo_id == null)) return { thieu: { khoa, luong: can } };
    dong.push(...cua.map((d) => ({ lo_id: d.lo_id, khoa, luong: d.luong })), ...manh.map((m) => ({ lo_id: m.lo_id, khoa, luong: -m.luong })));
  }
  return { dong };
}

/** Số phiếu kế tiếp trong ngày: PX-YYMMDD-NNN. soCuoi = số phiếu cuối cùng của ngày đó (hoặc null). */
function soPhieuKe(loai, ngay, soCuoi) {
  const n = soCuoi ? Number(String(soCuoi).split('-').pop()) + 1 : 1;
  return `${loai}-${ngay.slice(2, 4)}${ngay.slice(5, 7)}${ngay.slice(8, 10)}-${String(n).padStart(3, '0')}`;
}

const lechQuaNguong = (chuan, thuc, lechChoPhep) => lechChoPhep != null && chuan > 0 && (Math.abs(thuc - chuan) / chuan) * 100 > Number(lechChoPhep) + SAI_SO;

// ── HAO-HUT-1: hao hụt cho phép khi kiểm kê tối (chủ quán 29.11) ──
const HAO_HUT_MAC_DINH = 3;   // % mặc định khi chủ quán chưa cài khoá kho_hao_hut_mac_dinh

/** Lệch kiểm kê tối của MỘT nguyên liệu có VƯỢT mức cho phép? Mức = phanTram % của lượng ĐÃ DÙNG trong kỳ (không phải % tồn); thiếu và dư cùng luật. */
function haoHutQuaNguong({ daDung, lech, phanTram }) {
  if (Math.abs(lech) <= SAI_SO) return false;
  if (daDung <= SAI_SO) return true;   // kỳ không dùng mà vẫn lệch: luôn báo
  return Math.abs(lech) > (daDung * phanTram) / 100 + SAI_SO;
}

/** Kết quả pha chế: đủ kết quả (hoặc phiếu sửa của chủ quán — số đã chốt) → da_dien; qua ngày làm (giờ VN) → tu_chot; còn lại cho_dien. */
function trangThaiKetQua(ngayLam, homNay, duKetQua, laPhieuSua) {
  if (duKetQua || laPhieuSua) return 'da_dien';
  return homNay > ngayLam ? 'tu_chot' : 'cho_dien';
}

/** Hạn lô so với bây giờ và mốc "bây giờ + SAP_HET_HAN_NGAY" (chuỗi getNow so được theo thứ tự chữ). */
function trangThaiHan(han, bayGio, mocSapHet) {
  if (!han) return null;
  return han <= bayGio ? 'qua_han' : han <= mocSapHet ? 'sap_het' : 'con';
}

/**
 * Dòng phiếu (đọc từ sổ — in lại sau khi sửa công thức vẫn đúng số) → bảng tổng + bảng theo món. nl: Map id → nguyên liệu; ten: Map spId → tên.
 * Lượng trả dương, theo đơn vị lưu; luong_hien theo đơn vị hiện.
 */
function bangPhieu(dong, nl, ten, donViSp = new Map()) {   // KHO-GON-2: dòng xuất có thể là gói (san_pham_id) — donViSp: Map spId → đơn vị bán
  const hien = (khoa, luong) => {
    const id = Number(khoa.slice(3));
    if (khoa.startsWith('sp:')) return { san_pham_id: id, ten: ten.get(id), don_vi: donViSp.get(id) || 'phần', luong, luong_hien: luong };
    const n = nl.get(id) || {};
    return { nguyen_lieu_id: id, ten: n.ten, don_vi: n.don_vi_hien || n.don_vi_luu, luong, luong_hien: doiDonVi(luong, n.he_so_doi || 1) };
  };
  const gop = (ds) => {
    const m = new Map();
    for (const d of ds) {
      const khoa = khoaThu({ nguyen_lieu_id: d.nguyen_lieu_id == null ? null : Number(d.nguyen_lieu_id), san_pham_id: Number(d.san_pham_id) });
      const g = m.get(khoa) || { luong: 0, don_gia: d.don_gia };
      g.luong += -d.so_luong;
      m.set(khoa, g);
    }
    return [...m].map(([khoa, g]) => ({ ...hien(khoa, g.luong), don_gia: g.don_gia }));
  };
  const xuat = dong.filter((d) => d.loai === 'xuat');
  return {
    tong: gop(xuat),
    theo_mon: dong.filter((d) => d.loai === 'thanh_pham').map((d) => {
      const spId = Number(d.san_pham_id);
      const soPhan = Number(d.so_luong);
      return { san_pham_id: spId, ten: ten.get(spId), so_phan: soPhan, lo_id: d.lo_id == null ? null : Number(d.lo_id),
        nguyen_lieu: gop(xuat.filter((x) => Number(x.cho_mon_id) === spId)).map((n) => ({ ...n, mot_phan_hien: n.luong_hien / soPhan })) };
    }),
  };
}

/** Bỏ mọi khoá giá (giá nhập, đơn giá, giá vốn) ở mọi tầng — phản hồi cho người không được thấy giá. */
function boGia(x) {
  if (Array.isArray(x)) return x.map(boGia);
  if (x && typeof x === 'object') return Object.fromEntries(Object.entries(x).filter(([khoa]) => !KHOA_GIA.includes(khoa)).map(([khoa, v]) => [khoa, boGia(v)]));
  return x;
}

// ── KHO-2b: đặt hàng · nhận hàng · phát sinh ──
const HAN_MUC_DAT_HANG_MAC_DINH = 500000;   // quản lý tự duyệt đơn đặt hàng tới mức này (chủ quán chốt 26.10)
const HAN_MUC_NOI_BO_MAC_DINH = 50000;   // dùng nội bộ / người / ngày theo giá vốn (chủ quán chốt 31.10)
// DOC-BAO-CAO-1: 'chi_mai' = Xuất sang Chi Mai (kho riêng của Chi Mai) — chỉ nguyên liệu, lô như phiếu xuất, KHÔNG vào hao hụt / giá vốn quán.
const SU_CO_CHI_MAI = 'chi_mai';
const SU_CO = ['hong', 'do_vo', 'het_han', 'noi_bo', 'khac', SU_CO_CHI_MAI];
const HAY_MUA_SO = 8;   // tab "Sắp hết & hay mua": số nguyên liệu nhận nhiều nhất …
const HAY_MUA_NGAY = 30;   // … trong ngần này ngày

/** Hạn mức từ Cài đặt: không có dòng → mặc định; số nguyên ≥ 0 → số đó; giá trị lạ (khôi phục không qua kiểm) → 0 = chặt nhất. */
const hanMuc = (giaTri, macDinh) => (giaTri == null ? macDinh : /^\d+$/.test(String(giaTri).trim()) ? Number(giaTri) : 0);

/** Tổng tiền dòng [{ so_luong, don_gia }] = Σ |lượng| × giá, làm tròn đồng; một dòng thiếu giá → null. */
const tongTien = (dong) => (dong.every((d) => d.don_gia != null) ? Math.round(dong.reduce((t, d) => t + Math.abs(d.so_luong) * d.don_gia, 0)) : null);

/** MỘT vị từ cho tạo và duyệt: tổng không tính được = coi như vượt. */
const trongHanMuc = (tong, muc) => tong != null && tong <= muc;

/** Gộp lượng theo nguyên liệu, giữ thứ tự gặp đầu: [{ nguyen_lieu_id, luong }] → cùng dạng, mỗi nguyên liệu một dòng. */
function gopLuong(ds) {
  const m = new Map();
  for (const d of ds) m.set(d.nguyen_lieu_id, (m.get(d.nguyen_lieu_id) || 0) + d.luong);
  return [...m].map(([nguyen_lieu_id, luong]) => ({ nguyen_lieu_id, luong }));
}

/** Phần còn lại của đơn: dòng đặt [{ nguyen_lieu_id, so_luong }] trừ dòng đã nhận (cùng dạng). Trả mỗi dòng đặt + cờ đơn đã đủ. */
function conLaiDon(dat, nhan) {
  const daNhan = new Map(gopLuong(nhan.map((d) => ({ nguyen_lieu_id: Number(d.nguyen_lieu_id), luong: Number(d.so_luong) }))).map((d) => [d.nguyen_lieu_id, d.luong]));
  const con_lai = gopLuong(dat.map((d) => ({ nguyen_lieu_id: Number(d.nguyen_lieu_id), luong: Number(d.so_luong) })))
    .map((d) => ({ nguyen_lieu_id: d.nguyen_lieu_id, dat: d.luong, da_nhan: daNhan.get(d.nguyen_lieu_id) || 0, con_lai: Math.max(0, d.luong - (daNhan.get(d.nguyen_lieu_id) || 0)) }));
  return { con_lai, du: con_lai.every((d) => d.con_lai <= SAI_SO) };
}

/** Hạn gõ tay: 'YYYY-MM-DD' → cuối ngày đó; 'YYYY-MM-DDTHH:mm:ss' giữ; trống → null; sai dạng → undefined (đường trả 400). */
function chuanHan(x) {
  const s = String(x ?? '').trim();
  if (!s) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s + 'T23:59:59';
  return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(s) ? s : undefined;
}

// ── KHO-GON-1: việc hôm nay ──
const GIAO_VIEC = ['nv', 'sang', 'toi', 'ql', 'tat_ca'];
const CA = ['sang', 'toi'];
const LY_DO_KIEM_KE = 'kiểm kê: đếm thiếu';   // Q8: lý do kiểm kê ghi lên phiếu pha chế chờ khi trừ phần thiếu vào nó (chỉ để người đọc phiếu biết; khoá kết quả pha chế theo món — duLieu.monDaChot, Q14)
/** Giờ hạn "HH:mm" (00:00–23:59) — trống → null; sai dạng → undefined (đường trả 400). */
const chuanGio = (x) => { const s = String(x ?? '').trim(); return !s ? null : /^([01]\d|2[0-3]):[0-5]\d$/.test(s) ? s : undefined; };
/** Quá giờ: chưa xong, có hạn, phút hiện tại (giờ VN máy chủ) ĐÃ QUA phút hạn — đúng 20:00 chưa quá, 20:01 mới quá. */
const quaGio = (viec, bayGio) => !viec.xong_luc && !!viec.gio_han && String(bayGio).slice(11, 16) > viec.gio_han;
/** MỘT vị từ "việc này của ai" cho danh sách và nút Xong. Chủ / quản lý thấy hết; nhân viên không thấy việc ql; hai ca → nv · tat_ca · đúng ca. */
function viecHienCho(viec, { vaiTro, soCa, ca }) {
  if (vaiTro === 'owner' || vaiTro === 'manager') return true;
  if (viec.giao === 'ql') return false;
  return soCa !== 2 || viec.giao === 'nv' || viec.giao === 'tat_ca' || viec.giao === ca;
}

/** Lỗi do đụng khoá duy nhất / khoá chính (tên trùng, bước nâng cấp đã chạy). */
function laTrungKhoa(loi) {
  return /SQLITE_CONSTRAINT_(UNIQUE|PRIMARYKEY)/.test(String(loi && loi.code)) || /UNIQUE constraint|PRIMARY KEY/i.test(String(loi && loi.message));
}

/** Số ≥ 0 hữu hạn → số; trống / sai → null. MỘT hàm cho tồn tối thiểu (duong.js) và % lệch nhóm món (products.js) — soát KHO-MON-1 lần 2. */
const soKhongAm = (x) => (x !== '' && x != null && Number(x) >= 0 && Number.isFinite(Number(x)) ? Number(x) : null);

// ── KHO-DON-VI-1: đơn vị khi gõ số kho. Bảng hệ số MỘT chỗ (máy chủ) — màn nhận danh sách don_vi_chon, không chép bảng. ──
/** Đơn vị cơ bản: tên chuẩn → [loại, số đơn vị gốc của loại (kg / lít)]. Bí danh gõ khác → tên chuẩn. */
const DON_VI_CO_BAN = { g: ['khoi', 0.001], kg: ['khoi', 1], ml: ['the_tich', 0.001], 'lít': ['the_tich', 1] };
const BI_DANH_DON_VI = { l: 'lít', lit: 'lít', 'lit.': 'lít' };
/** A3: tên quy cách đóng gói chọn được (đơn vị lẻ khác: thêm vào đây). */
const TEN_QUY_CACH = ['gói', 'chai', 'túi', 'hộp', 'lon', 'thùng', 'quả', 'bó', 'cái'];
const TEN_DON_VI_TOI_DA = 12;   // KHO-THE-1 B1: tên đơn vị gõ thêm ≤ 12 ký tự
/** KHO-THE-1 B1/B2: tên quy cách hợp lệ cho nl — 1…TEN_DON_VI_TOI_DA ký tự (sau chuanDonVi), không phải đơn vị cơ bản (g · kg · ml · lít — máy tự đổi),
 *  không trùng đơn vị lưu / hiện của nl, chưa có (daCo = tên đã có, cả cái đã tắt). MỘT vị từ cho phép chặn của máy chủ và danh sách màn chọn. */
const tenQuyCachHopLe = (nl, ten, daCo = []) => {
  const t = chuanDonVi(ten);
  return [...t].length >= 1 && [...t].length <= TEN_DON_VI_TOI_DA && !DON_VI_CO_BAN[t] && ![nl.don_vi_luu, nl.don_vi_hien, ...daCo].some((x) => chuanDonVi(x) === t);
};
/** Tên quy cách còn thêm được cho nl trong danh sách gợi ý (mặc định 9 tên A3; màn nhận 9 tên ∪ tên đã thêm ở mọi nguyên liệu — quyCach.goiYTen). */
const tenQuyCachThemDuoc = (nl, daCo = [], goiY = TEN_QUY_CACH) => goiY.filter((t) => tenQuyCachHopLe(nl, t, daCo));
const chuanDonVi = (d) => { const s = String(d ?? '').normalize('NFC').trim().toLocaleLowerCase('vi'); return BI_DANH_DON_VI[s] || s; };

/** Số đơn vị LƯU của 1 `donVi` cho nguyên liệu nl ({ don_vi_luu, don_vi_hien, he_so_doi }); quyCach = [{ don_vi, so_luu }] đang bật của ĐÚNG nl.
 *  Thứ tự: đơn vị lưu → 1 · đơn vị hiện → he_so_doi (y như veLuu hôm nay) · cùng loại trong bảng → tỉ số · quy cách → so_luu · khác → null. */
function heSoVeLuu(nl, donVi, quyCach = []) {
  const d = chuanDonVi(donVi);
  if (!d) return null;
  if (d === chuanDonVi(nl.don_vi_luu)) return 1;
  if (d === chuanDonVi(nl.don_vi_hien)) return Number(nl.he_so_doi) || 1;
  const a = DON_VI_CO_BAN[d], b = DON_VI_CO_BAN[chuanDonVi(nl.don_vi_luu)];
  if (a && b) return a[0] === b[0] ? a[1] / b[1] : null;
  const q = quyCach.find((x) => chuanDonVi(x.don_vi) === d);
  return q && Number(q.so_luu) > 0 ? Number(q.so_luu) : null;
}
const loiDonVi = (donVi) => Object.assign(new Error(`Không đổi được đơn vị "${donVi}" cho nguyên liệu này`), { code: 'DON_VI_KHONG_DOI_DUOC' });
/** A1: số gõ theo donVi → số đơn vị LƯU (cùng phép nhân với veLuu). Không đổi được → ném DON_VI_KHONG_DOI_DUOC. */
function doiVeLuu(nl, so, donVi, quyCach = []) {
  const he = heSoVeLuu(nl, donVi, quyCach);
  if (he == null) throw loiDonVi(donVi);
  return Number(so) * he;
}
/** KHO-THE-1 A4: giá gõ theo donVi (đ / gói) → đồng / 1 đơn vị LƯU (đ / kg), làm tròn LAM_TRON_GIA. Không đổi được → ném DON_VI_KHONG_DOI_DUOC. */
const LAM_TRON_GIA = 1;   // đồng
function giaVeLuu(nl, gia, donVi, quyCach = []) {
  const he = heSoVeLuu(nl, donVi, quyCach);
  if (he == null) throw loiDonVi(donVi);
  return Math.round(Number(gia) / he / LAM_TRON_GIA) * LAM_TRON_GIA;
}
/** KHO-THE-1 A2: chip đơn vị định lượng khi thêm nguyên liệu → 3 cột (máy tự đặt): g / kg → lưu kg, hiện g, 0,001 · ml / lít → lưu lít, hiện ml, 0,001 ·
 *  tên khác (cái, gói…) → lưu = hiện = tên, 1. Tên rỗng / quá TEN_DON_VI_TOI_DA → null. */
const DON_VI_CHIP = { khoi: { don_vi_luu: 'kg', don_vi_hien: 'g', he_so_doi: 0.001 }, the_tich: { don_vi_luu: 'lít', don_vi_hien: 'ml', he_so_doi: 0.001 } };
function donViTuChip(ten) {
  const t = chuanDonVi(ten);
  if (!t || [...t].length > TEN_DON_VI_TOI_DA) return null;
  return DON_VI_CO_BAN[t] ? { ...DON_VI_CHIP[DON_VI_CO_BAN[t][0]] } : { don_vi_luu: t, don_vi_hien: t, he_so_doi: 1 };
}
/** KHO-DON-VI-2 A2: dòng nguyên liệu lưu kg / lít, hệ số 1, mà cột HIỆN trống hoặc = đơn vị lưu → { don_vi_hien: 'g' | 'ml', he_so_doi: 0,001 } (cùng 3 cột
 *  donViTuChip); dòng khác → null. MỘT vị từ cho bước nâng cấp 065, khôi phục sao lưu cũ (backup.js) và thân cũ của ghiNguyenLieu.tao. Không đụng don_vi_luu / số tồn. */
function hienChuan(r) {
  const luu = chuanDonVi(r.don_vi_luu);
  if (!['kg', 'lít'].includes(luu) || Number(r.he_so_doi ?? 1) !== 1 || (r.don_vi_hien != null && String(r.don_vi_hien).trim() !== '' && chuanDonVi(r.don_vi_hien) !== luu)) return null;
  const { don_vi_hien, he_so_doi } = donViTuChip(luu);
  return { don_vi_hien, he_so_doi };
}
/** KHO-THE-1 B3/B4: khoá so tên nhà cung cấp / nhóm — không dấu, không hoa, gộp khoảng trắng ("Cô  Lan" = "co lan"). */
const tenKhongDau = (ten) => gonTen(ten).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();

/** Chiều ngược: số đơn vị lưu → số theo donVi (để hiện "1 gói = 500 g"). */
function doiRaDonVi(nl, soLuu, donVi, quyCach = []) {
  const he = heSoVeLuu(nl, donVi, quyCach);
  if (he == null) throw loiDonVi(donVi);
  return Number(soLuu) / he;
}
/** Đơn vị chọn được: hiện (đầu — mặc định ô chọn) · lưu · cùng loại · quy cách (goi: true). [{ don_vi, so_luu, goi? }], không lặp tên cùng nghĩa. */
function donViChon(nl, quyCach = []) {
  const ra = [];
  const them = (donVi, goi) => {
    if (!donVi || ra.some((x) => chuanDonVi(x.don_vi) === chuanDonVi(donVi))) return;
    const he = heSoVeLuu(nl, donVi, quyCach);
    if (he != null) ra.push(goi ? { don_vi: donVi, so_luu: he, goi: true } : { don_vi: donVi, so_luu: he });
  };
  them(nl.don_vi_hien); them(nl.don_vi_luu);
  const loai = DON_VI_CO_BAN[chuanDonVi(nl.don_vi_luu)]?.[0];
  for (const [ten, [l]] of Object.entries(DON_VI_CO_BAN)) if (l === loai) them(ten);
  for (const q of quyCach) them(q.don_vi, true);
  return ra;
}

module.exports = { soKhongAm, KIEU_SAN_PHAM, SAP_HET_HAN_NGAY, HAN_NGAY_TOI_DA, gonTen, chuanHoaTen, chuanTenHienThi, doiDonVi, trienKhai, laTrungKhoa, thuCuaNgay, chonDinhMuc,
  canLam, soNgayNguyen, lapPhieuXuat, chiaTheoLo, chiaPhanDaDung, soPhieuKe, lechQuaNguong, trangThaiKetQua, trangThaiHan, bangPhieu, boGia,
  HAN_MUC_DAT_HANG_MAC_DINH, HAN_MUC_NOI_BO_MAC_DINH, SU_CO, SU_CO_CHI_MAI, HAY_MUA_SO, HAY_MUA_NGAY, SAI_SO, hanMuc, tongTien, trongHanMuc, gopLuong, conLaiDon, chuanHan,
  GIAO_VIEC, CA, LY_DO_KIEM_KE, chuanGio, quaGio, viecHienCho, khoaThu, toiDa, thieuKho,
  TEN_QUY_CACH, TEN_DON_VI_TOI_DA, tenQuyCachHopLe, tenQuyCachThemDuoc, chuanDonVi, LAM_TRON_GIA, giaVeLuu, donViTuChip, hienChuan, tenKhongDau, heSoVeLuu, doiVeLuu, doiRaDonVi, donViChon, HAO_HUT_MAC_DINH, haoHutQuaNguong };
