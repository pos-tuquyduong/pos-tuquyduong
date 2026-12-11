#!/usr/bin/env python3
"""CO-LY-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/CO-LY-1/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/CO-LY-1/dot_bien.py --liet-ke      (chỉ in danh sách)

Khuôn viec/TOPPING-1/dot_bien.py: chép server/ và client/src/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (mỗi
chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy `node cong_cu/thu_COLY1.js --may-chu <bản sao>/server` (bài đọc client/src
của bản sao cạnh server). BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập (thoát 2) hoặc đỏ không khớp mẫu = LẠC.
Xanh trọn = SỐNG. Không đụng server/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BAI = 'cong_cu/thu_COLY1.js'
O, CL, R, K, M = 'server/routes/orders.js', 'server/utils/coLy.js', 'server/routes/co-ly.js', 'server/kho/banHang.js', 'server/kho/mon.js'
P, KH, A, MK, DL = 'server/routes/products.js', 'server/routes/kh/index.js', 'server/utils/donApp.js', 'server/utils/manKhach.js', 'server/kho/duLieu.js'
DM, GH, BC, BK = 'server/routes/damages.js', 'server/utils/giaoHang.js', 'server/routes/reports.js', 'server/routes/backup.js'
IP, T, KC = 'client/src/utils/inPhieu.js', 'client/src/pages/BanHang/tinh.js', 'client/src/pages/Kho/chung.js'
TD = 'server/utils/tienDaTra.js'
LOC_CO = " AND COALESCE(co_ma, '') = COALESCE(?, '')`, [order_id, product_code, coMa]);"

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── C: máy chủ tự tra giá theo (món, cỡ) ──
  ('BV-GIA-CO', [(O, ': rieng ? rieng.gia : co.gia;', ': rieng ? rieng.gia : product.price;', 1)], r'✗ C1 '),
  ('VS-GIA-CO-MAC-DINH', [(CL, 'const c = ds ? ds.find((x) => x.ma === muon)', 'const c = ds ? (co == null ? ds[1] : ds.find((x) => x.ma === muon))', 1)], r'✗ C7 '),
  ('VS-CO-AN-VAN-BAN', [(CL, 'WHERE c.hien = 1 AND c.ma <> ?', 'WHERE c.ma <> ?', 1)], r'✗ (C6|M1) '),
  ('BV-CO-KHONG-BAN', [(CL, ': muon === CO_GOC ? { gia: product.price, he_so: 1 } : null;', ': { gia: product.price, he_so: 1 };', 1)], r'✗ C6 '),
  ('BV-TINH-THU-CO', [(O, ', co_ma: it.co_ma ?? null, co_ten_ngan: it.co_ten_ngan ?? null })) } };', ' })) } };', 1)], r'✗ C2 '),
  ('BV-CHUP-CO', [(O, 'item.co_ma ?? null, item.co_ten ?? null, item.co_ten_ngan ?? null],', 'null, null, null],', 1)], r'✗ C8 '),
  ('BV-TEN-CO', [(O, 'product_name: coLy.tenCo(product.name, co.co_ten_ngan),', 'product_name: product.name,', 1)], r'✗ C8 '),
  # ── D: gói chỉ cỡ Thường ──
  ('BV-GOI-CO', [(O, 'if (layTuGoi && co.co_ma && co.co_ma !== coLy.CO_GOC) {', 'if (false) {', 1)], r'✗ D2 '),
  ('VS-GOI-CO', [(O, 'if (layTuGoi && co.co_ma && co.co_ma !== coLy.CO_GOC) {', 'if (layTuGoi && co.co_ma) {', 1)], r'✗ D2b '),
  # ── E: kho × hệ số ──
  ('BV-KHO-HE-SO', [(K, 'const sl = Number(i?.quantity) * (p ? heSo.get(`${p.id}|${i.co}`) ?? 1 : 1);', 'const sl = Number(i?.quantity);', 1)], r'✗ E1 '),
  ('VS-KHO-TRU-CHEP', [(K, 'quantity: i.quantity, co: i.co_ma }));', 'quantity: i.quantity }));', 1)], r'✗ E1 '),
  ('VS-KHO-LAM-TRON', [(K, 'const sl = Number(i?.quantity) * (p ? heSo.get(`${p.id}|${i.co}`) ?? 1 : 1);',
     'const sl = Math.round(Number(i?.quantity) * (p ? heSo.get(`${p.id}|${i.co}`) ?? 1 : 1));', 1)], r'✗ E2 '),
  # ── F: in / màn khách ──
  ('BV-PHA-CHE-GOP', [(IP, "\\u0000${m.co_ma || ''}\\u0000${ghiChu}", '\\u0000${ghiChu}', 1)], r'✗ F3 '),
  ('BV-TEM-CO', [(IP, 'ten: cat(tenPha(m)),', "ten: cat(String(m.product_name || '')),", 1)], r'✗ F2 '),
  ('BV-MAN-KHACH-CO', [(MK, "|| p?.name || 'Món', it.co_ten_ngan);", "|| p?.name || 'Món', null);", 1)], r'✗ F5 '),
  ('VS-TEN-APP-CHUA-TRA', [(A, 'ten: tenCo(kq.d.ten[j], kq.ghep[i].it.co_ten_ngan),', 'ten: kq.d.ten[j],', 1)], r'✗ F7 '),
  # ── G: quầy ──
  ('BV-KHOA-GOP', [(T, "|${m.note || ''}|${m.co || ''}`;", "|${m.note || ''}`;", 1)], r'✗ G1 '),
  ('BV-THAN-CO', [(T, '      ...(m.co ? { co: m.co } : {}),   // CO-LY-1', '      // CO-LY-1', 1)], r'✗ G2 '),
  ('BV-MON-THEO-CO', [(T, "(c ? { ...s, price: c.gia, name: `${s.name} (${c.ten_ngan})`, co_chon: c.ma } : s);", '(s);', 1)], r'✗ G3 '),
  ('VS-MON-THEO-CO-GIA', [(T, '{ ...s, price: c.gia, name:', '{ ...s, name:', 1)], r'✗ G3 '),
  ('BV-O-CUA-CO', [(KC, 'co_nhieu: (sp?.co || []).length > 0, co: (sp?.co || []).map(', 'co_nhieu: false, co: [].map(', 1)], r'✗ G4 '),
  ('VS-CO-GOC-NGUOC', [(CL, 'CASE WHEN ma = ? THEN 1 ELSE 0 END AS goc', 'CASE WHEN ma <> ? THEN 1 ELSE 0 END AS goc', 1)], r'✗ A1b '),
  # ── M / H: menu quầy, App ──
  ('BV-MENU-CO', [(P, 'co: coMon.has(p.id) ? coMon.get(p.id).map(({ ma, ten, ten_ngan, gia }) => ({ ma, ten, ten_ngan, gia })) : null,', 'co: null,', 1)], r'✗ M1 '),
  ('VS-MENU-HE-SO', [(P, '.map(({ ma, ten, ten_ngan, gia }) => ({ ma, ten, ten_ngan, gia }))', '.map((c) => c)', 1)], r'✗ M1 '),
  ('VS-HE-SO-RA-APP', [(P, '.map(({ ma, ten, ten_ngan, gia }) => ({ ma, ten, ten_ngan, gia }))', '.map((c) => c)', 1),
     (KH, 'p.co.map((c) => ({ ma: c.ma,', 'p.co.map((c) => ({ ...c, ma: c.ma,', 1)], r'✗ H1b '),
  ('BV-APP-CO', [(A, '      ...(m.co != null ? { co: m.co } : {}),   // CO-LY-1: taoDon tự tra giá theo cỡ', '', 1)], r'✗ H2 '),
  ('BV-APP-KIEM-CO', [(A, "    if (m.co != null && !(typeof m.co === 'string' && m.co && m.co.length <= MA_CO_TOI_DA)) return sai;", '', 1)], r'✗ H3 '),
  ('BV-BAM-CO', [(A, '        ...(m?.co !== undefined ? [{ co: m.co }] : [])])) : null,', '        ])) : null,', 1)], r'✗ H4 '),
  ('BV-GIU-MA-CO', [(A, "  'CO_KHONG_BAN',   // CO-LY-1", '  // CO-LY-1', 1)], r'✗ H6 '),
  # ── A / B: Cài đặt › Cỡ ly, lưu món ──
  ('VS-CO-QUYEN', [(R, "router.put('/', authenticate, checkPermission('chi_chu_quan'), async", "router.put('/', authenticate, async", 1)], r'✗ A3 '),
  ('BV-CO-DANG-DUNG', [(R, "if (await tx.queryOne('SELECT 1 AS co FROM pos_mon_co WHERE co_ma = ? LIMIT 1', [ma])) {", 'if (false) {', 1)], r'✗ A4 '),
  ('BV-CO-GOC-AN', [(CL, 'if (!goc || goc.hien !== 1 || goc.he_so_mac_dinh !== 1)', 'if (!goc)', 1)], r'✗ A5 '),
  ('VS-TEN-21', [(CL, 'const ten = chuGon(c.ten, TEN_CO_TOI_DA);', 'const ten = chuGon(c.ten, TEN_CO_TOI_DA + 1);', 1)], r'✗ A6 '),
  ('VS-SAO-LUU-NHAN', [(BK, "label: 'Giá và hệ số từng cỡ'", "label: 'Giá / hệ số từng cỡ'", 1)], r'✗ A7b '),
  ('BV-SAO-LUU-CO', [(BK, "{ name: 'pos_mon_co', label: 'Giá và hệ số từng cỡ', key: 'rowid' },", '', 1)], r'✗ A7 '),
  ('BV-LUU-CO', [(M, '  if (p.co) {\n    const r = await coLy.ghiCoMon(tx, id, p.co, p.coChuQuan);', '  if (false) {\n    const r = await coLy.ghiCoMon(tx, id, p.co, p.coChuQuan);', 1)], r'✗ B1 '),
  ('VS-GIA-0', [(CL, 'if (!Number.isInteger(c.gia) || c.gia <= 0) return SAI_GIA;', 'if (!Number.isInteger(c.gia) || c.gia < 0) return SAI_GIA;', 1)], r'✗ B2 '),
  ('VS-HE-SO-QUYEN', [(CL, 'if (!laChuQuan && ds.some((c) => c.he_so !== undefined))', 'if (false && ds.some((c) => c.he_so !== undefined))', 1)], r'✗ B3 '),
  # soát vòng 1: hệ số riêng theo ĐỐI TƯỢNG (bỏ cỡ có hệ số riêng = đổi hệ số gián tiếp)
  ('BV-HE-SO-GIAN-TIEP', [(CL, 'if (!laChuQuan && [...cu].some(', 'if (false && [...cu].some(', 1)], r'✗ B3c '),
  ('VS-HE-SO-SO-1', [(CL, '&& hs !== macDinh.get(ma))', '&& hs !== 1)', 1)], r'✗ B3d '),
  ('BV-HE-SO-TRUYEN-QUYEN', [(M, "p.coChuQuan = vaiTro === 'owner';", 'p.coChuQuan = true;', 1)], r'✗ B3c '),
  ('VS-HE-SO-CHAN-CHU-QUAN', [(M, "p.coChuQuan = vaiTro === 'owner';", 'p.coChuQuan = false;', 1)], r'✗ B3e '),
  # soát vòng 2
  ('VS-HE-SO-LOI-CU', [(CL, "'Hệ số nguyên liệu của cỡ này ở món khác mặc định hiện tại — chỉ chủ quán bỏ được cỡ này'", "'Cỡ này có hệ số nguyên liệu riêng — chỉ chủ quán bỏ được'", 1)], r'✗ B3f '),
  ('VS-KHO-AN-CO', [(DL, 'JOIN pos_co_ly c ON c.ma = mc.co_ma ORDER BY c.thu_tu', 'JOIN pos_co_ly c ON c.ma = mc.co_ma WHERE c.hien = 1 ORDER BY c.thu_tu', 1)], r'✗ B3h '),
  ('VS-TOPPING-RIENG-GIA', [(O, 'const unitPrice = layTuGoi ? 0 : rieng ? rieng.gia : co.gia;', 'const unitPrice = layTuGoi ? 0 : co.gia;', 1)], r'✗ K5d '),
  ('VS-BAN-KHONG-KIEM-BO', [(K, "  if (await dangBanKhongKiem(tx)) return { bo_qua_kho: true };", '', 1)], r'✗ K5e '),
  # vòng sửa 4 (soát vòng 3): mỗi khẳng định "đột biến bắt ca Y" có đột biến neo ĐÚNG ca Y
  ('BV-HE-SO-ROLLBACK', [(M, 'coLy.ghiCoMon(tx, id, p.co, p.coChuQuan);\n    if (r.sai) return huy(loi(', 'coLy.ghiCoMon(tx, id, p.co, p.coChuQuan);\n    if (r.sai) return (loi(', 1)], r'✗ B3g '),
  ('VS-HE-SO-GIAN-TIEP-TOPPING', [(CL, 'if (!laChuQuan && [...cu].some(', 'if (false && [...cu].some(', 1)], r'✗ B3g '),
  ('VS-CO-AN-VAN-BAN-K5F', [(CL, 'WHERE c.hien = 1 AND c.ma <> ?', 'WHERE c.ma <> ?', 1)], r'✗ K5f '),
  ('BV-CO-TOPPING', [(CL, 'if (ds.length && laToppingTheoNhom(mon?.category)) return', 'if (false) return', 1)], r'✗ B5 '),
  ('BV-KHO-DS-CO', [(DL, "      co: coMon.filter((c) => c.san_pham_id === p.id).map((c) => ({ ma: c.ma, gia: Number(c.gia), he_so: Number(c.he_so) })) })),", '      })),', 1)],
   r'✗ B8 '),
  # ── J: báo cáo ──
  ('BV-APP-MENU-CO', [(KH, 'co: p.co ? p.co.map((c) => ({ ma: c.ma,', 'co: false ? p.co.map((c) => ({ ma: c.ma,', 1)], r'✗ H1 '),
  ('BV-DA-TRA-CO', [(TD, 'SELECT id, product_id, product_code, co_ma, quantity,', 'SELECT id, product_id, product_code, quantity,', 1)], r'✗ R1'),
  ('BV-BAO-CAO-CO', [(BC, "GROUP BY oi.product_id, COALESCE(oi.co_ma, '')", 'GROUP BY oi.product_id', 2)], r'✗ J1 '),
  # ── R: đền theo cỡ (đường TIỀN) ──
  ('BV-DEN-CO', [(DM, " AND dong_cha_id IS NULL" + LOC_CO, ' AND dong_cha_id IS NULL`, [order_id, product_code]);', 1),
     (DM, 'FROM pos_damage_logs WHERE order_id = ? AND product_code = ?' + LOC_CO, 'FROM pos_damage_logs WHERE order_id = ? AND product_code = ?`, [order_id, product_code]);', 1),
     (DM, "AND p.product_code = ? AND COALESCE(p.co_ma, '') = COALESCE(?, '')`, [order_id, product_code, coMa]);", 'AND p.product_code = ?`, [order_id, product_code]);', 1),
     (DM, ' && (d.co_ma ?? null) === coMa && d.dong_cha_id == null)', ' && d.dong_cha_id == null)', 1)], r'✗ R1a '),
  ('VS-DEN-CO-TRAN', [(DM, ' && (d.co_ma ?? null) === coMa && d.dong_cha_id == null)', ' && d.dong_cha_id == null)', 1)], r'✗ R1a '),
  ('VS-DEN-CO-SO-LUONG', [(DM, " AND dong_cha_id IS NULL" + LOC_CO, ' AND dong_cha_id IS NULL`, [order_id, product_code]);', 1)], r'✗ R1d '),
  # soát vòng 1: TỪNG vế lọc cỡ của đường đền
  ('BV-DEN-DA-CO', [(DM, 'FROM pos_damage_logs WHERE order_id = ? AND product_code = ?' + LOC_CO, 'FROM pos_damage_logs WHERE order_id = ? AND product_code = ?`, [order_id, product_code]);', 1)], r'✗ R1b '),
  ('BV-DEN-TP-CO', [(DM, "AND p.product_code = ? AND COALESCE(p.co_ma, '') = COALESCE(?, '')`, [order_id, product_code, coMa]);", 'AND p.product_code = ?`, [order_id, product_code]);', 1)], r'✗ R2 '),
  ('BV-DEN-SAI-CO-LOI', [(DM, 'if (khac?.con != null && Number(khac.con) === 0) return', 'if (false) return', 1)], r'✗ R1e '),
  ('BV-THONG-KE-CO', [(DM, "GROUP BY product_code, COALESCE(co_ma, '')", 'GROUP BY product_code', 1)], r'✗ R4 '),
  ('BV-CO-MA-RONG', [(DM, "const coMa = req.body.co_ma === '' ? null : req.body.co_ma ?? null;", 'const coMa = req.body.co_ma ?? null;', 1)], r'✗ R1g '),
  ('BV-HONG-GIAO-CO', [(GH, "GROUP BY product_code, COALESCE(co_ma, '')", 'GROUP BY product_code', 1)], r'✗ R3 '),
]


def ban_sao(thay):
  """Chép server/ + client/src/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_coly1_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
  for f, goc, moi, n in thay:
    p = os.path.join(tmp, f)
    if not os.path.realpath(p).startswith(os.path.realpath(tmp) + os.sep):
      return tmp, f'{f}: đích ghi nằm NGOÀI thư mục tạm'   # K5
    s = open(p, encoding='utf-8').read()
    if s.count(goc) != n:
      return tmp, f'{f}: khớp {s.count(goc)} lần, cần {n}'
    open(p, 'w', encoding='utf-8').write(s.replace(goc, moi))
  return tmp, None


def lenh(tmp):
  return ['node', os.path.join(GOC, BAI), '--may-chu', os.path.join(tmp, 'server')]


def sach(ra):
  return re.sub(r'\x1b\[[0-9;]*m', '', ra)


def chay(ten, thay, mau):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    r = subprocess.run(lenh(tmp), cwd=GOC, capture_output=True, text=True, timeout=600)
    ra = sach((r.stdout or '') + (r.stderr or ''))
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if r.returncode == 2 or 'BÀI SẬP' in ra:
      return ten, 'LẠC', 'bài sập: ' + (hong[-1] if hong else ra.strip().splitlines()[-1][:160] if ra.strip() else '')
    if r.returncode == 0:
      return ten, 'SỐNG', 'bài xanh trọn'
    khop = [l for l in hong if re.search(mau, l + ' ')]
    return (ten, 'BẮT', khop[0][:140]) if khop else (ten, 'LẠC', f'đỏ nhưng không khớp {mau}: ' + ' | '.join(h[:60] for h in hong[:3]))
  except subprocess.TimeoutExpired:
    return ten, 'LẠC', 'quá hạn 600 s'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def doi_chung():
  tmp, _ = ban_sao([])
  try:
    r = subprocess.run(lenh(tmp), cwd=GOC, capture_output=True, text=True, timeout=600)
    ra = sach((r.stdout or '') + (r.stderr or ''))
    m = re.search(r'(\d+) đạt · (\d+) hỏng', ra)
    return r.returncode == 0 and m is not None and m.group(2) == '0', (m.group(0) if m else ra[-200:])
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  chon = [a for a in sys.argv[1:] if not a.startswith('--')]
  if '--liet-ke' in sys.argv:
    for t, *_ in DOT_BIEN: print(t)
    sys.exit(0)
  ds = [d for d in DOT_BIEN if not chon or d[0] in chon]
  if chon and len(ds) != len(chon):
    sys.exit('tên không có trong danh sách: ' + ', '.join(set(chon) - {d[0] for d in ds}))
  ok, dong = doi_chung()
  print(f'ĐỐI CHỨNG (bản chưa đột biến): {"XANH" if ok else "ĐỎ"} · {dong}')
  if not ok:
    sys.exit('đối chứng đỏ — không chạy đột biến (K3)')
  with ThreadPoolExecutor(max_workers=3) as ex:
    kq = list(ex.map(lambda d: chay(*d), ds))
  for ten, tt, ghi in kq: print(f'{tt:5} {ten} — {ghi}')
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f"TỔNG: {len(kq)} đột biến · BẮT {dem['BẮT']} · SỐNG {dem['SỐNG']} · HỎNG {dem['HỎNG']} · LẠC {dem['LẠC']}")
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
