/**
 * Bước 077 (SO-DIA-CHI-1, chủ quán duyệt 10.12): SỔ ĐỊA CHỈ của khách — tối đa 5 địa chỉ có tên, ghi chú cho shipper, MỘT mặc định.
 * - pos_khach_dia_chi: khach_id = pos_customers.id (xoá TK đổi SĐT, id giữ). ma_vi_tri = Plus Code đầy đủ IN HOA (chỉ App ghi) | NULL.
 *   KHOÁ ở CSDL: CHECK "có vị trí HOẶC chữ ≥ 5 ký tự"; chỉ mục UNIQUE một mặc định / khách. Trần 5 khoá trong câu ghi (utils/soDiaChi.js).
 * - pos_giao_bao_phi.dia_chi_id (báo phí tạo từ địa chỉ nào của sổ) · pos_giao_chuyen.giao_ve (tên địa chỉ CHỤP lúc tạo đơn — bill "Giao về").
 * - Chép dữ liệu cũ MỘT lần: khách có address khác rỗng, SĐT không 'XOA-', chưa có dòng sổ → dòng "Nhà" mặc định (tachMaViTri — đúng một mã
 *   đầy đủ thì tách ra). Chuỗi không vị trí mà < 5 ký tự (CHECK chặn) → bỏ qua, giữ nguyên address, in số dòng bỏ qua. Không UPDATE / DELETE
 *   bảng cũ nào (address giữ nguyên) → chỉ hai themCot tự sao lưu. Chạy lại không nhân đôi (NOT EXISTS trong câu ghi).
 */
const { getNow } = require('../utils/helpers');
const { tachMaViTri, lamSachChu } = require('../utils/maViTri');

const TEN_MAC_DINH = 'Nhà';
const CHU_TOI_THIEU = 5;

const coBang = async (tx, bang) => !!(await tx.queryOne("SELECT 1 AS co FROM sqlite_master WHERE type = 'table' AND name = ?", [bang]));

module.exports.chay = async (tx, { themCot }) => {
  await tx.run(`CREATE TABLE IF NOT EXISTS pos_khach_dia_chi (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    khach_id INTEGER NOT NULL,
    ten TEXT NOT NULL,
    ma_vi_tri TEXT,
    chu TEXT,
    phuong TEXT,
    ghi_chu TEXT,
    mac_dinh INTEGER NOT NULL DEFAULT 0,
    tao_luc TEXT NOT NULL,
    sua_luc TEXT NOT NULL,
    sua_boi TEXT,
    CHECK (ma_vi_tri IS NOT NULL OR (chu IS NOT NULL AND length(trim(chu)) >= ${CHU_TOI_THIEU}))
  )`);
  await tx.run('CREATE INDEX IF NOT EXISTS idx_khach_dia_chi_khach ON pos_khach_dia_chi(khach_id)');
  await tx.run('CREATE UNIQUE INDEX IF NOT EXISTS idx_khach_dia_chi_mot_mac_dinh ON pos_khach_dia_chi(khach_id) WHERE mac_dinh = 1');
  if (await coBang(tx, 'pos_giao_bao_phi')) await themCot('pos_giao_bao_phi', 'dia_chi_id INTEGER');
  if (await coBang(tx, 'pos_giao_chuyen')) await themCot('pos_giao_chuyen', 'giao_ve TEXT');
  if (!(await coBang(tx, 'pos_customers'))) return;
  const now = getNow();
  let chep = 0, boQua = 0;
  for (const k of await tx.query(`SELECT id, address FROM pos_customers WHERE address IS NOT NULL AND trim(address) <> '' AND phone NOT LIKE 'XOA-%'
      AND NOT EXISTS (SELECT 1 FROM pos_khach_dia_chi d WHERE d.khach_id = pos_customers.id) ORDER BY id`)) {
    const { ma, chu } = tachMaViTri(lamSachChu(k.address));   // cùng luật làm sạch với mọi đường ghi sổ (soát lần 3)
    // "vị trí hoặc chữ ≥ 5" xét bằng CHÍNH biểu thức CHECK trong câu ghi (soát lần 2): JS đếm lệch SQLite (emoji, NUL) không làm bước sập
    const kq = await tx.run(`INSERT INTO pos_khach_dia_chi (khach_id, ten, ma_vi_tri, chu, mac_dinh, tao_luc, sua_luc, sua_boi)
      SELECT ?, ?, ?, ?, 1, ?, ?, 'nang_cap_077' WHERE NOT EXISTS (SELECT 1 FROM pos_khach_dia_chi WHERE khach_id = ?)
        AND (? IS NOT NULL OR (? IS NOT NULL AND length(trim(?)) >= ${CHU_TOI_THIEU}))`,
    [k.id, TEN_MAC_DINH, ma, chu, now, now, k.id, ma, chu, chu]);
    if (kq.changes) chep += kq.changes; else boQua++;
  }
  console.log(`[NANG CAP 077] so dia chi: chep ${chep} khach, bo qua ${boQua} dia chi cu qua ngan (giu nguyen address)`);
};
