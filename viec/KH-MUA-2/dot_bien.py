#!/usr/bin/env python3
"""KH-MUA-2 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/KH-MUA-2/dot_bien.py [tên...]          (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/KH-MUA-2/dot_bien.py --liet-ke          (chỉ in danh sách)
    python3 viec/KH-MUA-2/dot_bien.py --help

Khuôn viec/KH-MUA-1/dot_bien.py: chép server/, client/dist, hợp đồng và bài thử (+ cong_cu/gia_lap) ra thư mục tạm (BẢN CHÉP THẬT — chỉ
node_modules nối symlink; đích ghi kiểm realpath trong thư mục tạm — K5), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp
là HỎNG, K3), chạy bài thử TRONG bản sao (bài lấy GOC = thư mục cha của chính nó).
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
Không đụng server/ thật, data/, Turso, Ahamove thật.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
D, G, K = 'server/utils/donApp.js', 'server/utils/giaoHang.js', 'server/routes/kh/giao.js'
HD = 'HOP_DONG_API_KH.md'
BAI = {'mua2': 'cong_cu/thu_KHMUA2.js', 'hd': 'cong_cu/thu_HOPDONG_KH.js'}
CHEP_THU_MUC = ['server', 'client/dist', 'client/src/utils', 'cong_cu/gia_lap']   # client/src/utils: hoá đơn App dựng bằng hoaDon.js của quầy (dongHoaDon.js)

# (tên, bài, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── A3: báo phí gắn khách (kiemBaoPhi — chung báo giá + đặt đơn) ──
  ('BV-CHU-BAO-PHI', 'mua2', [(D, 'if (!bp || bp.khach_id == null || Number(bp.khach_id) !== Number(khach.id)) return', 'if (!bp) return', 1)], r'✗ A3a '),
  ('VS-CHU-BAO-PHI-NULL', 'mua2', [(D, 'bp.khach_id == null || Number(bp.khach_id) !== Number(khach.id)', '(bp.khach_id != null && Number(bp.khach_id) !== Number(khach.id))', 1)], r'✗ A3b '),
  ('VS-CHU-CHI-DAT-DON', 'mua2', [(D, 'const bp = gio.giao ? await kiemBaoPhi', 'const bp = gio.giao && !b.__bg ? await kiemBaoPhi', 1),
                                  (D, 'const kq = await kiemVaBaoGia(khach, b);\n  return kq.status ? kq : { status: 200', 'const kq = await kiemVaBaoGia(khach, { ...b, __bg: 1 });\n  return kq.status ? kq : { status: 200', 1)], r'✗ A3a '),
  ('BV-GIU-BAO-PHI', 'mua2', [(D, " || await queryOne('SELECT 1 AS co FROM pos_don_app WHERE ma_bao_phi = ? AND id IS NOT ? AND NOT (phone = ? AND bam IS ?)',\n    [ma, boQua.id ?? null, khach.phone, boQua.bam ?? null])", '', 1)], r'✗ A3h '),
  # soát vòng 1 lỗi 1: đưa ĐÚNG lỗi cũ trở lại — dòng giữ của cùng giỏ cũng tính là "đã dùng" → che lưới 10 giây
  # soát vòng 2 lỗi 4: nới vế `bam` — mọi dòng của cùng khách đều được bỏ qua (giỏ khác cũng lọt tới GIA_DA_DOI)
  ('VS-BO-VE-BAM', 'mua2', [(D, ' AND NOT (phone = ? AND bam IS ?)', ' AND NOT (phone = ?)', 1), (D, '[ma, boQua.id ?? null, khach.phone, boQua.bam ?? null]', '[ma, boQua.id ?? null, khach.phone]', 1)], r'✗ A3l '),
  ('VS-GIU-CHE-LUOI', 'mua2', [(D, ' AND NOT (phone = ? AND bam IS ?)', '', 1), (D, '[ma, boQua.id ?? null, khach.phone, boQua.bam ?? null]', '[ma, boQua.id ?? null]', 1)], r'✗ A3k '),
  # ── A3: một báo phí một đơn (UNIQUE trên dòng đơn App + tách hai khoá ở catch) ──
  ('BV-UNIQUE', 'mua2', [(D, "kq.gio.giao?.ma_bao_phi ?? null])).lastInsertRowid);", 'null])).lastInsertRowid);', 1)], r'✗ A3f '),
  ('VS-TRUNG-CHUNG', 'mua2', [(D, "return thanLoi(!cungKhoa && kq.gio.giao ? 'BAO_PHI_DA_DUNG' : 'DANG_XU_LY');", "return thanLoi('DANG_XU_LY');", 1)], r'✗ A3f '),
  ('VS-TRUNG-LUON-BAO-PHI', 'mua2', [(D, "return thanLoi(!cungKhoa && kq.gio.giao ? 'BAO_PHI_DA_DUNG' : 'DANG_XU_LY');", "return thanLoi(kq.gio.giao ? 'BAO_PHI_DA_DUNG' : 'DANG_XU_LY');", 1)], r'✗ A3g '),
  # ── A4: phí do máy chủ, không thu hộ, người nhận ──
  ('VS-PHI-THAN', 'mua2', [(D, "return { ma_bao_phi: g.ma_bao_phi, ten, sdt, ghi_chu: (g.ghi_chu || '').trim() || null };",
                            "return { ma_bao_phi: g.ma_bao_phi, ten, sdt, ghi_chu: (g.ghi_chu || '').trim() || null, phi: g.phi };", 1),
                           (D, 'phi_giao: gio.giao ? ct.shipping_fee + ct.giam_ship : 0', 'phi_giao: gio.giao ? (gio.giao.phi ?? ct.shipping_fee + ct.giam_ship) : 0', 1)], r'✗ A4b '),
  ('VS-PHI-GIAO-RONG', 'mua2', [(D, 'phi_giao: gio.giao ? ct.shipping_fee + ct.giam_ship : 0', 'phi_giao: gio.giao ? ct.shipping_fee : 0', 1)], r'✗ A4j '),
  ('BV-THAN-DON-GIAO', 'mua2', [(D, "  ...(giao ? { giao } : {}) });", '  });', 1)], r'✗ A4a '),
  ('VS-BO-KIEM-SDT', 'mua2', [(D, "if (!giaoHang.nguoiNhanHopLe(ten, sdt) || ten.length > GIAO_TOI_DA.TEN)", "if (!ten || ten.length > GIAO_TOI_DA.TEN)", 1)], r'✗ A4d '),
  # soát vòng 3 lỗi 1: mẫu đòi ĐÚNG câu trả của nhánh nguy hiểm (200 — giỏ chỉ thẻ được nhận giao), không chỉ tên ca
  ('BV-GIAO-CHI-MON', 'mua2', [(D, "  if (giao && !dong.some((d) => !d.loai)) return sai;", '', 1)], r'✗ A4l .*— HTTP 200'),
  # ── A2: báo phí ghi khách + trần lượt ──
  ('BV-KHACH-ID-GHI', 'mua2', [(G, 'bp.phi, hetHan, nguoi, now, khachId]);', 'bp.phi, hetHan, nguoi, now, null]);', 1)], r'✗ A2b '),
  ('BV-TRAN-BAO-PHI', 'mua2', [(K, "    if (!giuLuot('bao_phi', req, GIOI_GIAO.BAO_PHI_KHACH, GIOI_GIAO.BAO_PHI_IP, GIOI_GIAO.BAO_PHI_CUA_SO_MS)) return bao(res, 'QUA_NHIEU_LAN');\n", '', 1)], r'✗ A2i '),
  ('VS-TRAN-LECH', 'mua2', [(K, 'BAO_PHI_KHACH: 20,', 'BAO_PHI_KHACH: 21,', 1)], r'✗ A2i '),
  ('VS-TRAN-IP-BO', 'mua2', [(K, "\n  && giuLuotBoNho(`giao_${loai}:ip:${req.ip || ''}`, tranIp, ms);", ';', 1)], r'✗ A1e '),
  ('VS-LO-TOA-DO-BAO-PHI', 'mua2', [(K, 'ma_bao_phi: kq.ma_bao_phi, phi: kq.phi,', 'ma_bao_phi: kq.ma_bao_phi, phi: kq.phi, lat: 1,', 1)], r'✗ A2a '),
  # ── A5: khối giao ──
  ('VS-LO-TOA-DO', 'mua2', [(D, 'return { trang_thai: GIAO_APP[c.trang_thai] ?? null, dia_chi: c.dia_chi,', 'return { trang_thai: GIAO_APP[c.trang_thai] ?? null, dia_chi: c.dia_chi, lat: c.lat,', 1)], r'✗ A5a '),
  ('BV-TAI-XE-SOM', 'mua2', [(D, 'const coTx = CO_TAI_XE.includes(c.trang_thai) && ', 'const coTx = ', 1)], r'✗ A5c '),
  ('BV-GIAO-KHOI-DSDON', 'mua2', [(D, "  for (const c of await query(`SELECT * FROM pos_giao_chuyen WHERE order_id IN (${cho})`, ids)) Object.assign(kq.get(c.order_id) || {}, { c });\n", '', 1)], r'✗ A5a '),
  ('BV-THAN-GIAO', 'mua2', [(D, "    ...(kq.gio.giao ? { giao: { dia_chi: kq.bp.dia_chi, phi: kq.phiKhach } } : {}) });", '    });', 1)], r'✗ A5h '),
  # ── B1: quầy ──
  ('BV-MOI', 'mua2', [(G, "laApp ? 'moi' : 'dang_pha', laApp ? null : now, bp.phi, now]);", "'dang_pha', now, bp.phi, now]);", 1)], r'✗ A4g '),
  ('VS-MOI-QUAY', 'mua2', [(G, "laApp ? 'moi' : 'dang_pha', laApp ? null : now, bp.phi, now]);", "'moi', null, bp.phi, now]);", 1)], r'✗ B1b '),
  ('BV-APP-NHAN', 'mua2', [(G, 'app: c.khach_app != null,', 'app: false,', 1)], r'✗ B1a '),
  ('BV-NHAN-DONG-BO', 'mua2', [(G, "    await tx.run(`UPDATE pos_don_app SET tien_trinh_quay = 'dang_lam', nguoi_lam = ?, luc_lam = ? WHERE tien_trinh_quay = ''\n"
                                   "      AND phien_id IN (SELECT id FROM pos_phien_thanh_toan WHERE order_id = ? AND trang_thai = 'da_thu')`, [nguoi, now, orderId]);\n", '', 1)], r'✗ B1f '),
  ('BV-DANG-LAM-DONG-BO', 'mua2', [(D, '    if (g) return (await giaoHang.nhanDon(g.order_id, nguoi)).ok === true;\n', '', 1)], r'✗ B1e '),
  # ── A6: cài đặt giao ──
  ('VS-CHU-KHONG-HOAN-301', 'mua2', [(G, 'v.trim().length <= CHU_KHONG_HOAN_TOI_DA,', 'v.trim().length <= CHU_KHONG_HOAN_TOI_DA + 1,', 1)], r'✗ A6e '),
  ('VS-MO-KHONG-DIEM-LAY', 'mua2', [(K, 'const mo = aha.daCai() && !!cd.diem_lay;', 'const mo = true;', 1)], r'✗ A6c '),
  # ── D2: băm giỏ ──
  ('BV-BAM-GIAO', 'mua2', [(D, "...(b.cach_nhan === 'giao' ? [b.giao ?? null] : [])", '...[]', 1)], r'✗ D2c '),
  ('VS-BAM-LUON-GIAO', 'mua2', [(D, "...(b.cach_nhan === 'giao' ? [b.giao ?? null] : [])", '...[b.giao ?? null]', 1)], r'✗ D2b '),
  # ── D3 (soát vòng 1 lỗi 3): bỏ câu giành báo phí TRONG giao dịch tạo đơn (ghiChuyenDon kiểm changes) — lớp cuối của "một báo phí một đơn".
  # Đường App có lớp giữ trước (UNIQUE dòng đơn App); bài GIAO-1 D4 (dùng lại LẦN LƯỢT) bị phép đọc chặn sớm → SỐNG ở GIAO-1 (đã đo).
  # Ca canh: mua2 D1b — hai đơn quầy CÙNG LÚC cùng báo phí, rào ở câu đọc báo phí.
  ('BV-GIANH', 'mua2', [('server/utils/giaoHang.js', '  if (g.changes !== 1) return false;\n  const laApp', '  const laApp', 1)], r'✗ D1b '),
  # ── C1: hợp đồng v22 ──
  ('BV-HOPDONG-CUA-BAO-PHI', 'hd', [(HD, '    { "pt": "POST", "duong": "/giao/bao-phi", "token": true, "tra": ["ma_bao_phi", "phi", "km", "het_han", "dia_chi", "dia_chi_ahamove", "can_xac_nhan"] }\n', '', 1),
                                    (HD, '"tra": ["goi_y", "data"] },\n', '"tra": ["goi_y", "data"] }\n', 1)], r'✗ (mọi route dưới /api/kh|v22)'),
  ('VS-HOPDONG-CON-CHUA-GIAO', 'hd', [(HD, '    "NGOAI_GIO", "QUA_GIO_NHAN_DON",', '    "CHUA_GIAO", "NGOAI_GIO", "QUA_GIO_NHAN_DON",', 1)], r'✗ v22'),
]


def ban_sao(thay):
  """Chép thư mục cần + hợp đồng + bài thử ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_khmua2_')
  for d in CHEP_THU_MUC:
    shutil.copytree(os.path.join(GOC, d), os.path.join(tmp, d), ignore=shutil.ignore_patterns('node_modules'))
  for f in list(BAI.values()) + [HD]:
    os.makedirs(os.path.dirname(os.path.join(tmp, f)) or tmp, exist_ok=True)
    shutil.copyfile(os.path.join(GOC, f), os.path.join(tmp, f))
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


def chay_bai(tmp, bai):
  r = subprocess.run(['node', os.path.join(tmp, BAI[bai])], cwd=tmp, capture_output=True, text=True, timeout=400)
  return r.returncode, re.sub(r'\x1b\[[0-9;]*m', '', (r.stdout or '') + (r.stderr or ''))


def chay(ten, bai, thay, mau):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    ma, ra = chay_bai(tmp, bai)
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if not re.search(r'\d+ đạt · \d+ hỏng', ra) or 'Bài thử sập' in ra:
      return ten, 'LẠC', 'bài sập: ' + (hong[-1] if hong else ra.strip().splitlines()[-1][:160] if ra.strip() else '')
    if ma == 0:
      return ten, 'SỐNG', 'bài xanh trọn'
    khop = [l for l in hong if re.search(mau, l)]
    return (ten, 'BẮT', khop[0][:140]) if khop else (ten, 'LẠC', f'đỏ nhưng không khớp {mau}: ' + ' | '.join(h[:60] for h in hong[:3]))
  except subprocess.TimeoutExpired:
    return ten, 'LẠC', 'quá hạn 400 s'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def doi_chung():
  tmp, _ = ban_sao([])
  try:
    ok, dong = True, []
    for bai in BAI:
      ma, ra = chay_bai(tmp, bai)
      m = re.search(r'(\d+) đạt · (\d+) hỏng', ra)
      ok = ok and ma == 0 and m is not None and m.group(2) == '0'
      dong.append(f'{bai}: ' + (m.group(0) if m else ra[-160:]))
    return ok, ' · '.join(dong)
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
  print(f'TỔNG {len(kq)} đột biến · BẮT {dem["BẮT"]} · SỐNG {dem["SỐNG"]} · HỎNG {dem["HỎNG"]} · LẠC {dem["LẠC"]}')
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
