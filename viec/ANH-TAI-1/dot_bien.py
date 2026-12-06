#!/usr/bin/env python3
"""ANH-TAI-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/ANH-TAI-1/dot_bien.py [tên...]             (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/ANH-TAI-1/dot_bien.py --liet-ke             (chỉ in danh sách)
    python3 viec/ANH-TAI-1/dot_bien.py --cay-goc <sha>       (bằng chứng ĐỎ như cổng A11: cả cây commit sha + bài thử hiện tại; --het in mọi dòng ✗)
    python3 viec/ANH-TAI-1/dot_bien.py --so-ca <sha>         (in "SỐ CA <bài>: <N>" của mọi bài đổi, chạy trên cây hiện tại)

Khuôn viec/XOA-MON-1/dot_bien.py: chép client/src/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG
số lần ghi sẵn — không khớp là HỎNG, K3), chạy `node cong_cu/thu_ANHTAI1.js --may-chu <bản sao>/server` (bài chỉ đọc <may-chu>/../client/src; server/ để rỗng).
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng client/src thật.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BAI = 'cong_cu/thu_ANHTAI1.js'
SP, AN, AP = 'client/src/pages/Kho/SanPham.jsx', 'client/src/pages/Kho/chung.js', 'client/src/utils/api.js'
NUT = '      {anh && <button className="btn btn-outline" disabled={dangTaiVe} title={GHI_CHU_TAI} onClick={taiVe}>{dangTaiVe ? \'Đang tải…\' : \'Tải ảnh về\'}</button>}\n'
TAI_TEP = "goiFetch(duong, { signal: huy.signal });\n      if (!response.ok) throw Object.assign(new Error(`HTTP ${response.status}`), { status: response.status });\n      return { blob"

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── nút (SanPham.jsx · AnhMonSua) ──
  ('VS-NUT-LUON-HIEN', [(SP, NUT, NUT.replace('{anh &&', '{true &&'), 1)], r'✗ B2'),
  ('BV-BO-NUT', [(SP, NUT, '', 1)], r'✗ B(1|4|9|12|15)'),
  ('BV-KHONG-KHOA-NUT', [(SP, 'disabled={dangTaiVe} title=', 'title=', 1)], r'✗ B9a'),
  ('BV-KHONG-CHAN-BAM-DOI', [(SP, '    if (dangTaiVe) return;\n    setDangTaiVe(true);', '    setDangTaiVe(true);', 1)], r'✗ B9b'),
  ('VS-KHOA-CHEO-XOA', [(SP, 'disabled={dang} onClick={xoa}>', 'disabled={dang || dangTaiVe} onClick={xoa}>', 1)], r'✗ B9c'),
  ('BV-LOI-IM-LANG', [(SP, "catch (err) { baoLoiTu('tải ảnh về', err); } finally { setDangTaiVe", 'catch (err) { /* nuốt */ } finally { setDangTaiVe', 1)], r'✗ B1[01]'),
  ('VS-DUONG-SP-ANH', [(SP, 'await api.taiTep(anh)', 'await api.taiTep(sp.anh)', 1)], r'✗ B12'),
  ('VS-TAI-QUA-FETCH-TRAN', [(SP, 'try { const { blob, kieu } = await api.taiTep(anh); luuAnhVe(blob, kieu, sp.name); }', 'try { await fetch(anh); const { blob, kieu } = await api.taiTep(anh); luuAnhVe(blob, kieu, sp.name); }', 1)], r'✗ B(4|14)'),
  ('BV-DONG-NHO', [(SP, '      {anh && <span className="kho-nho">{GHI_CHU_TAI}</span>}\n', '', 1)], r'✗ B15'),
  ('BV-TITLE-NUT', [(SP, 'disabled={dangTaiVe} title={GHI_CHU_TAI} onClick', 'disabled={dangTaiVe} onClick', 1)], r'✗ B15'),
  # ── tên tệp + lưu tệp (chung.js) ──
  ('VS-TEN-GIU-DAU', [(AN, 'boDau(ten).replace(', 'String(ten).toLowerCase().replace(', 1)], r'✗ B[68]'),
  ('VS-TEN-GIU-KHOANG-TRANG', [(AN, ".replace(/[^a-z0-9]+/g, '-')", ".replace(/[^a-z0-9 ]+/g, '-')", 1)], r'✗ B[68]'),
  ('VS-TEN-GIU-GACH-DAU-CUOI', [(AN, ".replace(/^-|-$/g, '')", '', 1)], r'✗ B8'),
  ('VS-TEN-RONG-KHONG-DU-PHONG', [(AN, "|| 'anh-mon'", "|| ''", 1)], r'✗ B8'),
  ('VS-DUOI-CO-DINH', [(AN, "DUOI_ANH[kieu] || 'jpg'", "'jpg'", 1)], r'✗ B7'),
  ('VS-BLOB-MOI', [(AN, 'URL.createObjectURL(blob);', 'URL.createObjectURL(new Blob([blob]));', 1)], r'✗ B5'),
  ('VS-NEN-LAI-CANVAS', [(AN, '  const url = URL.createObjectURL(blob);', "  document.createElement('canvas');\n  const url = URL.createObjectURL(blob);", 1)], r'✗ B(5|12)'),
  ('BV-KHONG-THU-HOI', [(AN, '  setTimeout(() => URL.revokeObjectURL(url), TRE_THU_HOI_MS);', '', 1)], r'✗ B13'),
  ('VS-THU-HOI-NGAY', [(AN, 'setTimeout(() => URL.revokeObjectURL(url), TRE_THU_HOI_MS);', 'URL.revokeObjectURL(url);', 1)], r'✗ B13'),
  ('VS-TRE-THU-HOI-0', [(AN, 'export const TRE_THU_HOI_MS = 4000;', 'export const TRE_THU_HOI_MS = 0;', 1)], r'✗ B13'),
  ('BV-KHONG-GAN-VAO-TRANG', [(AN, 'document.body.appendChild(neo); ', '', 1)], r'✗ B5'),
  ('VS-KIEU-CHI-HEADER', [(AN, 'kieu || blob.type', 'kieu', 1)], r'✗ B7'),
  # ── lấy blob + loại (api.js · taiTep) ──
  ('VS-TAI-TEP-BO-KIEM-OK', [(AP, TAI_TEP, "goiFetch(duong, { signal: huy.signal });\n      return { blob", 1)], r'✗ B1[01]'),
  ('VS-KIEU-GIU-CHARSET', [(AP, ".split(';')[0].trim().toLowerCase() };", ".trim().toLowerCase() };", 1)], r'✗ B7'),
  ('VS-KIEU-KHONG-HA-CHU', [(AP, ".split(';')[0].trim().toLowerCase() };", ".split(';')[0].trim() };", 1)], r'✗ B7'),
  ('BV-KHONG-HAN-GIO', [(AP, TAI_TEP, TAI_TEP.replace('goiFetch(duong, { signal: huy.signal })', 'goiFetch(duong)'), 1)], r'✗ B1[67]'),
  ('BV-LOI-QUA-HAN', [(AP, '    } catch (e) { throw huy.signal.aborted ? loiQuaHan() : e; } finally { clearTimeout(hen); }', '    } finally { clearTimeout(hen); }', 1)], r'✗ B1[67]'),
  ('VS-GUI-THE-DANG-NHAP',[(AP, TAI_TEP, "goiFetch(duong, { signal: huy.signal, headers: { Authorization: 'Bearer x' } });\n      if (!response.ok) throw Object.assign(new Error(`HTTP ${response.status}`), { status: response.status });\n      return { blob", 1)], r'✗ B4'),
  ('VS-BYTE-DUNG-LAI', [(AP, 'blob: await response.blob()', 'blob: new Blob([await response.arrayBuffer()])', 1)], r'✗ B(4|5|6)'),
]


def ban_sao(thay):
  """Chép client/src/ ra thư mục tạm (server/ để rỗng — bài chỉ đọc client), áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_anhtai1_')
  os.makedirs(os.path.join(tmp, 'server'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
  os.symlink(os.path.join(GOC, 'client', 'node_modules'), os.path.join(tmp, 'client', 'node_modules'))
  for f, goc, moi, n in thay:
    p = os.path.join(tmp, f)
    if not os.path.realpath(p).startswith(os.path.realpath(tmp) + os.sep):
      return tmp, f'{f}: đích ghi nằm NGOÀI thư mục tạm'   # K5
    s = open(p, encoding='utf-8').read()
    if s.count(goc) != n:
      return tmp, f'{f}: khớp {s.count(goc)} lần, cần {n}'
    open(p, 'w', encoding='utf-8').write(s.replace(goc, moi))
  return tmp, None


def lenh(tmp, bai=BAI):
  return ['node', os.path.join(GOC, bai), '--may-chu', os.path.join(tmp, 'server')]


def sach(ra):
  return re.sub(r'\x1b\[[0-9;]*m', '', ra)


def chay(ten, thay, mau, bai=BAI):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    r = subprocess.run(lenh(tmp, bai), cwd=GOC, capture_output=True, text=True, timeout=300)
    ra = sach((r.stdout or '') + (r.stderr or ''))
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if r.returncode == 2 or 'Bài thử sập' in ra:
      return ten, 'LẠC', 'bài sập: ' + (hong[-1] if hong else ra.strip().splitlines()[-1][:160] if ra.strip() else '')
    if r.returncode == 0:
      return ten, 'SỐNG', 'bài xanh trọn'
    khop = [l for l in hong if re.search(mau, l)]
    return (ten, 'BẮT', khop[0][:140]) if khop else (ten, 'LẠC', f'đỏ nhưng không khớp {mau}: ' + ' | '.join(h[:60] for h in hong[:3]))
  except subprocess.TimeoutExpired:
    return ten, 'LẠC', 'quá hạn 300 s'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def doi_chung(bai=BAI):
  tmp, _ = ban_sao([])
  try:
    r = subprocess.run(lenh(tmp, bai), cwd=GOC, capture_output=True, text=True, timeout=300)
    ra = sach((r.stdout or '') + (r.stderr or ''))
    m = re.findall(r'(\d+) đạt · (\d+) hỏng', ra)
    return r.returncode == 0 and bool(m) and m[-1][1] == '0', (' · '.join(m[-1]) if m else ra[-200:])
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def bai_doi(sha):
  ra = subprocess.run(['git', 'diff', '--name-only', '--no-renames', sha, 'HEAD', '--', 'cong_cu'], cwd=GOC, capture_output=True, text=True, check=True).stdout
  ds = [f for f in ra.split() if re.match(r'^cong_cu/thu_[^/]*\.js$', f) and os.path.exists(os.path.join(GOC, f))]
  if BAI not in ds and os.path.exists(os.path.join(GOC, BAI)):
    ds.append(BAI)   # chưa commit: vẫn tính
  return ds


def so_ca(ra):
  m = re.findall(r'(\d+) đạt · (\d+) hỏng', sach(ra))
  return int(m[-1][0]) + int(m[-1][1]) if m else None


def chay_cay_goc(sha, bai):
  """Như cổng A11: cả cây của commit `sha` (git archive, KHÔNG .git) + chép đè `bai` HIỆN TẠI, chạy `bai` trong cây đó."""
  import io, tarfile
  tmp = tempfile.mkdtemp(prefix='dotbien_anhtai1_cay_')
  try:
    tar = subprocess.run(['git', 'archive', sha], cwd=GOC, capture_output=True, check=True).stdout
    tarfile.open(fileobj=io.BytesIO(tar)).extractall(tmp, filter='data')
    shutil.copy(os.path.join(GOC, bai), os.path.join(tmp, bai))
    os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
    if os.path.isdir(os.path.join(GOC, 'client', 'node_modules')):
      os.symlink(os.path.join(GOC, 'client', 'node_modules'), os.path.join(tmp, 'client', 'node_modules'))
    r = subprocess.run(['node', bai], cwd=tmp, capture_output=True, text=True, timeout=300)
    ra = sach(((r.stdout or '') + (r.stderr or '')).strip())
    dong = [l.strip() for l in ra.splitlines() if '✗' in l or 'đạt ·' in l or 'sập' in l.lower() or 'Cannot find module' in l]
    print(f'== CÂY GỐC {sha} · {bai}: thoát {r.returncode}')
    toi = len(dong) if '--het' in sys.argv else 8
    for l in dong[:toi]: print('   ' + l[:200])
    if len(dong) > toi: print(f'   … (+{len(dong) - toi} dòng)')
    tong = [l.strip() for l in ra.splitlines() if 'đạt ·' in l]
    print('   TỔNG: ' + (tong[-1] if tong else 'không có dòng tổng'))
  except subprocess.TimeoutExpired:
    print(f'== CÂY GỐC {sha} · {bai}: QUÁ GIỜ 300 s')
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  if '--cay-goc' in sys.argv:
    sha = sys.argv[sys.argv.index('--cay-goc') + 1]
    ds = [sys.argv[sys.argv.index('--bai') + 1]] if '--bai' in sys.argv else bai_doi(sha)
    for b in ds: chay_cay_goc(sha, b)
    sys.exit(0)
  if '--so-ca' in sys.argv:
    for b in bai_doi(sys.argv[sys.argv.index('--so-ca') + 1]):
      r = subprocess.run(['node', b], cwd=GOC, capture_output=True, text=True, timeout=600)
      print(f'SỐ CA {b}: {so_ca((r.stdout or "") + (r.stderr or ""))}' + ('' if r.returncode == 0 else f'   (thoát {r.returncode})'))
    sys.exit(0)
  chon = [a for a in sys.argv[1:] if not a.startswith('--')]
  if '--liet-ke' in sys.argv:
    for t, *_ in DOT_BIEN: print(t)
    sys.exit(0)
  ds = [d for d in DOT_BIEN if not chon or d[0] in chon]
  if chon and len(ds) != len(chon):
    sys.exit('tên không có trong danh sách: ' + ', '.join(set(chon) - {d[0] for d in ds}))
  for bai in sorted({(d[3] if len(d) > 3 else BAI) for d in ds}):
    ok, dong = doi_chung(bai)
    print(f'ĐỐI CHỨNG {bai} (bản chưa đột biến): {"XANH" if ok else "ĐỎ"} · {dong}')
    if not ok:
      sys.exit('đối chứng đỏ — không chạy đột biến (K3)')
  with ThreadPoolExecutor(max_workers=4) as ex:
    kq = list(ex.map(lambda d: chay(*d), ds))
  for ten, tt, ghi in kq: print(f'{tt:5} {ten} — {ghi}')
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f"TỔNG: {len(kq)} đột biến · BẮT {dem['BẮT']} · SỐNG {dem['SỐNG']} · HỎNG {dem['HỎNG']} · LẠC {dem['LẠC']}")
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
