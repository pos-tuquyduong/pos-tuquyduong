#!/usr/bin/env python3
"""TOPPING-2 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/TOPPING-2/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/TOPPING-2/dot_bien.py --liet-ke      (chỉ in danh sách)

Khuôn viec/TOPPING-1/dot_bien.py: chép server/, client/src/ và HOP_DONG_API_KH.md ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink),
thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy `node cong_cu/thu_TOPPING2.js --may-chu <bản sao>/server`.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập (thoát 2) hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
Không đụng server/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BAI = 'cong_cu/thu_TOPPING2.js'
TP, P, KH, ST = 'server/utils/topping.js', 'server/routes/products.js', 'server/routes/kh/index.js', 'server/routes/settings.js'
KC, TT, SJ, HD = 'client/src/pages/BanHang/KhungChonMon.jsx', 'client/src/pages/CaiDat/ToppingToiDa.jsx', 'client/src/pages/Settings.jsx', 'HOP_DONG_API_KH.md'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── A1: một chỗ đọc, mặc định ──
  ('BV-mac-dinh-ve-3', [(TP, 'const TOPPING_PHAN_MAC_DINH = 10; ', 'const TOPPING_PHAN_MAC_DINH = 3; ', 1)], r'✗ T01 '),
  ('BV-bo-doc-cai-dat', [(TP, 'return chuanToiDaPhan(h?.value) ?? TOPPING_PHAN_MAC_DINH;', 'return TOPPING_PHAN_MAC_DINH;', 1)], r'✗ T02 '),
  ('VS-doc-khong-trim', [(TP, "const s = String(v ?? '').trim();", "const s = String(v ?? '');", 1)], r'✗ T05b'),
  ('VS-tran-nhan-21', [(TP, 'Number(s) <= TOPPING_PHAN_TRAN ? Number(s) : null', 'Number(s) <= TOPPING_PHAN_TRAN + 1 ? Number(s) : null', 1)], r'✗ T05 khoá hỏng "21"|✗ T04 '),
  # ── A2: chặn theo số đang áp (ngay dưới / ngay trên) ──
  ('VS-nho-hon-bang-sai-nguong', [(TP, 'phan > toiDa || daCo.has(p.id)', 'phan >= toiDa || daCo.has(p.id)', 1)], r'✗ T01 '),
  ('VS-nuoi-qua-1', [(TP, 'phan > toiDa || daCo.has(p.id)', 'phan > toiDa + 1 || daCo.has(p.id)', 1)], r'✗ T01 '),
  ('VS-loi-ghi-so-mac-dinh', [(TP, 'từ 1 tới ${toiDa} phần một ly', 'từ 1 tới ${TOPPING_PHAN_MAC_DINH} phần một ly', 1)], r'✗ T02 '),
  # ── A3: hai menu ──
  ('BV-menu-quay-so-cu', [(P, 'topping_toi_da_phan: toiDaPhan,', 'topping_toi_da_phan: 3,', 1)], r'✗ T10 '),
  ('BV-menu-app-so-cu', [(KH, 'topping_toi_da_phan: toiDaPhan });', 'topping_toi_da_phan: 3 });', 1)], r'✗ T11 '),
  # ── A4: cửa PUT /settings ──
  ('BV-bo-kiem-put', [(ST, 'if (KHOA_TOI_DA_PHAN in settings && String(', 'if (false && KHOA_TOI_DA_PHAN in settings && String(', 1)], r'✗ T20 '),
  ('VS-put-chan-ca-rong', [(ST, "String(settings[KHOA_TOI_DA_PHAN]).trim() !== '' && chuanToiDaPhan", 'chuanToiDaPhan', 1)], r'✗ T22'),
  # ── B: giao diện ──
  ('BV-quay-mac-dinh-1', [(KC, 'Number(sp.topping_toi_da_phan) || TOPPING_PHAN_MAC_DINH;', 'Number(sp.topping_toi_da_phan) || 1;', 1)], r'✗ T51'),
  ('BV-o-cai-dat-khong-khoa', [(TT, ' disabled={!duocSua} />', ' />', 1)], r'✗ T52b'),
  ('BV-o-khong-gan-vao-cai-dat', [(SJ, '              <ToppingToiDa />\n', '', 1)], r'✗ T53'),
  ('VS-o-ghi-nham-khoa', [(TT, 'topping_toi_da_phan: String(so).trim()', 'topping_toi_da: String(so).trim()', 1)], r'✗ T52[cd]'),
  ('VS-o-doc-nham-khoa', [(TT, "(caiDat || {}).topping_toi_da_phan ?? ''", "(caiDat || {}).topping_toi_da ?? ''", 1)], r'✗ T52e'),
  ('VS-o-gan-nham-tab', [(SJ, '              <ToppingToiDa />\n', '', 1), (SJ, '              <MauVoucher />\n', '              <MauVoucher />\n              <ToppingToiDa />\n', 1)], r'✗ T53'),
  # ── vòng sửa 2: đột biến đặt ở dòng component DÙNG hàm / chạm người dùng ──
  ('VS-o-luu-nham-khoa-o-cho-goi', [(TT, "await api.put('/settings', thanLuu(so));", "await api.put('/settings', { settings: { topping_toi_da: so.trim() } });", 1)], r'✗ T56d'),
  ('VS-o-doc-nham-khoa-o-cho-goi', [(TT, 'setSo(docSo(r.data))', "setSo(String((r.data || {}).topping_toi_da ?? '').trim())", 1)], r'✗ T56 '),
  ('BV-o-bo-doc-cai-dat', [(TT, "api.get('/settings').then(", "Promise.resolve({ data: {} }).then(", 1)], r'✗ T56 '),
  ('VS-o-nuot-loi-luu', [(TT, "catch (e) { baoLoiTu('lưu số phần topping tối đa', e); }", 'catch (e) { }', 1)], r'✗ T56f'),
  ('VS-o-sai-quyen', [(TT, "hasPermission('manage_settings')", "hasPermission('manage_products')", 1)], r'✗ T56b'),
  ('VS-o-onchange-rong', [(TT, 'onChange={(e) => setSo(e.target.value)}', 'onChange={() => {}}', 1)], r'✗ T56c'),
  ('VS-o-docso-bo-trim', [(TT, "(caiDat || {}).topping_toi_da_phan ?? '').trim()", "(caiDat || {}).topping_toi_da_phan ?? '')", 1)], r'✗ T56 '),
  # ── vòng sửa cuối (soát lần 3): từng THAM SỐ của dòng dùng — deps, URL, đường lỗi tải, chữ báo, thuộc tính ô ──
  ('BV-o-effect-bo-deps', [(TT, '  }, []);', '  });', 1)], r'✗ T56 '),
  ('VS-o-effect-deps-so', [(TT, '  }, []);', '  }, [so]);', 1)], r'✗ T56 '),
  ('VS-o-get-sai-duong', [(TT, "api.get('/settings')", "api.get('/setting')", 1)], r'✗ T56 '),
  ('VS-o-nuot-loi-tai', [(TT, ".catch((e) => baoLoiTu('tải số phần topping tối đa', e))", '.catch(() => {})', 1)], r'✗ T56i'),
  ('VS-o-thong-bao-dao', [(TT, 'baoXong(so.trim() ?', 'baoXong(!so.trim() ?', 1)], r'✗ T56h'),
  ('VS-o-max-sai', [(TT, 'max={TOPPING_PHAN_TRAN}', 'max="10"', 1)], r'✗ T56g'),
  ('VS-o-min-0', [(TT, 'min="1"', 'min="0"', 1)], r'✗ T56g'),
  ('VS-o-placeholder-sai', [(TT, 'placeholder={String(TOPPING_PHAN_MAC_DINH)}', 'placeholder="3"', 1)], r'✗ T56g'),
  ('VS-o-mac-dinh-lech-may-chu', [(TT, 'const TOPPING_PHAN_MAC_DINH = 10;', 'const TOPPING_PHAN_MAC_DINH = 5;', 1)], r'✗ T54'),
  # ── C1: hợp đồng ──
  ('BV-hop-dong-khong-tang-ban', [(HD, 'PHIEN_BAN: 24\n', 'PHIEN_BAN: 23\n', 1)], r'✗ T60 '),
  ('VS-hop-dong-con-hom-nay-3', [(HD, '(theo Cài đặt POS, chưa đặt = 10, trần 20;', '(hôm nay 3;', 1)], r'✗ T60b'),
]


def ban_sao(thay):
  """Chép server/ + client/src/ + hợp đồng ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_topping2_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  shutil.copy(os.path.join(GOC, HD), os.path.join(tmp, HD))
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
    khop = [l for l in hong if re.search(mau, l)]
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
