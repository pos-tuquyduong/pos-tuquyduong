#!/usr/bin/env python3
"""KHO-2c — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/KHO-2c/dot_bien.py [tên...]             (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/KHO-2c/dot_bien.py --liet-ke             (chỉ in danh sách)
    python3 viec/KHO-2c/dot_bien.py --cay-goc <sha>       (bằng chứng ĐỎ như cổng A11: cả cây commit sha + bài thử hiện tại; --bai <file> chỉ một bài)
    python3 viec/KHO-2c/dot_bien.py --so-ca <sha>         (in "SỐ CA <bài>: <N>" của mọi bài đổi, chạy trên cây hiện tại)

Khuôn viec/KHO-THE-1/dot_bien.py: chép server/ và client/src/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (mỗi
chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy `node cong_cu/thu_KHO2c.js --may-chu <bản sao>/server`.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập (thoát 2 / "Bài thử sập") hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
Không đụng server/ thật, data/, Turso.
Đổi so với ke_hoach.md: VS-SO-CHAT → VS-CHAN-CA-BANG (phép so có sai số — §9.9); VS-LO-THEO-DONG bỏ (xem trang_thai.md: "lô theo dòng" chỉ thêm lô có
phần phiếu khác âm-ròng, bị lọc `luong > SAI_SO` — không dựng được đỏ tất định); thêm BV-CHUYEN-PN / BV-CHUYEN-PX (mỗi chỗ gọi một đột biến, K4).
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BAI = 'cong_cu/thu_KHO2c.js'
T, L, DL, D = 'server/kho/tinh.js', 'server/kho/loDaDung.js', 'server/kho/duLieu.js', 'server/kho/duong.js'
XP = 'client/src/pages/Kho/XemPhieu.jsx'
LN = 'server/kho/loNguyenLieu.js'
SP = 'client/src/pages/Kho/suaPhieu.js'
CHAN = "    if (manh.some((m) => m.lo_id == null)) return { thieu: { khoa, luong: can } };\n"
CON = "['cho_duyet', 'da_duyet'].includes(cu?.trang_thai) && "
HUY = "  if (!choSua && " + CON + "(await loDaDung.phanDaDung(tx, id)).length) {"

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── số mới ≥ phần đã dùng (tinh.chiaPhanDaDung) ──
  ('VS-CHAN-CA-BANG', [(T, CHAN, "    if (manh.some((m) => m.lo_id == null) || loMoi.filter((l) => l.khoa === khoa).reduce((t, l) => t + l.con, 0) < can + SAI_SO) return { thieu: { khoa, luong: can } };\n", 1)], r'✗ C3 '),
  ('VS-SAI-SO-RONG', [(T, CHAN, "    if (manh.some((m) => m.lo_id == null && m.luong > 0.002)) return { thieu: { khoa, luong: can } };\n", 1)], r'✗ C4 '),
  ('BV-CHAN-DUOI', [(T, CHAN, "", 1)], r'✗ C4 '),
  ('VS-CHIA-KHAC-LOAI', [(T, "chiaTheoLo([{ khoa, luong: can }], loMoi.filter((l) => l.khoa === khoa));", "chiaTheoLo([{ khoa, luong: can }], loMoi);", 1)], r'✗ C6 '),
  # ── dòng chuyển (loDaDung.chuyenPhanDaDung) ──
  ('BV-CHUYEN', [(L, "  for (const d of kq.dong) {", "  for (const d of []) {", 1)], r'✗ C2 '),
  ('VS-CHI-BU-LO-CU', [(L, "  for (const d of kq.dong) {", "  for (const d of kq.dong.filter((x) => x.luong > 0)) {", 1)], r'✗ C2 '),
  ('VS-LO-MOI-SAI-THU-TU', [(L, "WHERE phieu_id = ? ORDER BY han_dung IS NULL, han_dung, id", "WHERE phieu_id = ? ORDER BY id", 1)], r'✗ C8 '),
  # ── phần đã dùng (loDaDung.phanDaDung) ──
  ('VS-BO-CHUOI', [(L, "  const chuoi = await require('./duLieu').chuoiDon(csdl, phieuId);", "  const chuoi = [phieuId];", 1)], r'✗ C7 '),
  ('VS-CHI-NGUYEN-LIEU', [(L, "FROM kho_lo l WHERE l.phieu_id IN (", "FROM kho_lo l WHERE l.nguyen_lieu_id IS NOT NULL AND l.phieu_id IN (", 1)], r'✗ C12 '),
  ('VS-KHONG-TINH-GIU', [(L, "p.trang_thai IN ('da_duyet', 'cho_duyet') AND p.loai <> 'DH'", "p.trang_thai = 'da_duyet' AND p.loai <> 'DH'", 1)], r'✗ C23 '),
  # ── chặn huỷ (duLieu.huyPhieu) ──
  ('BV-CHAN-HUY', [(DL, HUY, "  if (false && (await loDaDung.phanDaDung(tx, id)).length) {", 1)], r'✗ C9 '),
  ('VS-HUY-CHI-THANH-PHAM', [(DL, HUY, "  if (!choSua && " + CON + "(await loDaDung.phanDaDung(tx, id)).filter((d) => d.khoa.startsWith('sp:')).length) {", 1)], r'✗ C9 '),
  ('VS-HUY-KHONG-CHUOI', [(DL, HUY, "  if (!choSua && " + CON + "(await loDaDung.phanDaDung(tx, id)).filter((d) => d.phieu_id === id).length) {", 1)], r'✗ C9b '),
  ('BV-HUY-DA-HUY', [(DL, CON, '', 1)], r'✗ C9c '),   # vòng sửa 1: phiếu đã huỷ → PHIEU_DA_XU_LY
  ('BV-LOI-KK', [(DL, "${cu.loai === 'KK' ? '' : '; sửa số được", "${false ? '' : '; sửa số được", 1)], r'✗ C24 '),
  ('VS-LOI-KHONG-CHI-SUA', [(DL, "${cu.loai === 'KK' ? '' : '; sửa số được", "${true ? '' : '; sửa số được", 1)], r'✗ C9 '),
  # ── thẻ nguyên liệu: dòng chuyển không phải lần dùng (vòng sửa 1) ──
  ('BV-TRU-CUOI', [(LN, "\n      AND COALESCE(x.loai, '') <> 'chuyen_lo' AND ${DA_DUYET}) AS tru_cuoi", " AND ${DA_DUYET}) AS tru_cuoi", 1)], r'✗ C18b '),
  # ── đường sửa: mỗi chỗ gọi (K4) ──
  ('VS-SUA-CUNG-CHAN', [(D, "const huy = await duLieu.huyPhieu(tx, id, lyDoCua(req), req.user.username, luc, { choSua: true });",
    "const huy = await duLieu.huyPhieu(tx, id, lyDoCua(req), req.user.username, luc);", 1)], r'✗ C1 '),
  ('BV-CHUYEN-PN', [(D, "  const chuyen = await loDaDung.chuyenPhanDaDung(tx, id, moi.id, { nguoi: req.user.username, luc });", "  const chuyen = {};", 1)], r'✗ C2 '),
  ('VS-SUA-PX-CUNG-CHAN', [(DL, "  const huy = await huyPhieu(tx, id, lyDo, nguoi, luc, { choSua: true });", "  const huy = await huyPhieu(tx, id, lyDo, nguoi, luc);", 1)], r'✗ C12 '),
  ('BV-CHUYEN-PX', [(DL, "  const chuyen = moi.loi ? moi : await loDaDung.chuyenPhanDaDung(tx, id, moi.id, { nguoi, luc });", "  const chuyen = moi;", 1)], r'✗ C12 '),
  # ── xem phiếu ──
  ('BV-LOC-DONG', [(DL, "WHERE phieu_id = ? AND COALESCE(loai, '') <> 'chuyen_lo' ORDER BY id", "WHERE phieu_id = ? ORDER BY id", 1)], r'✗ C17 '),
  ('BV-DA-DUNG-DOC', [(D, "phan_da_dung: await loDaDung.tomTat(csdl, id), ", "", 1)], r'✗ C17 '),
  # ── màn (đọc nguồn — phần bấm thật: thao tác tay) ──
  # ── thân gửi máy chủ (suaPhieu.js — hàm thuần, bài thử CHẠY nó: C21a/b/c/e/f/g) ──
  ('VS-GIA-MAN-DOI', [(SP, "{ gia: them[d.id].gia, don_vi_gia: d.don_vi }", "{ don_gia: Math.round(Number(them[d.id].gia) / heSoHien(d)) }", 1)], r'✗ C21a '),
  ('VS-BO-QUA-GIA', [(SP, "them[d.id].gia === giaHien(d) ?", "true ?", 1)], r'✗ C21a '),
  ('VS-BO-QUA-HAN', [(SP, ": them[d.id].han || null", ": d.han_dung", 1)], r'✗ C21c '),
  ('BV-GUI-GHI-CHU', [(SP, "return { ghi_chu: them.ghi_chu, dong:", "return { ghi_chu: p.ghi_chu, dong:", 1)], r'✗ C21b '),
  ('VS-GIA-HIEN-DON-VI-LUU', [(SP, "String(Number((d.don_gia * heSoHien(d)).toFixed(3)))", "String(d.don_gia)", 1)], r'✗ C21e '),
  ('VS-CHU-DA-DUNG-RONG', [(SP, "return x ? ` · đã dùng ${x.luong_hien} ${x.don_vi}` : '';", "return '';", 1)], r'✗ C21g '),
  ('VS-CHU-DA-DUNG-THANH-PHAM', [(SP, ": y.san_pham_id === d.san_pham_id", ": false", 1)], r'✗ C21g '),   # vòng sửa 4
  ('VS-GHI-CHU-RONG-LAY-CU', [(SP, "return { ghi_chu: them.ghi_chu, dong:", "return { ghi_chu: them.ghi_chu || p.ghi_chu, dong:", 1)], r'✗ C21b2 '),
  ('VS-DH-THANH-PS', [(SP, "  if (p.loai === 'DH') return", "  if (false) return", 1)], r'✗ C21n '),
  ('VS-HET-HAN-BO-LO', [(SP, "p.su_co === 'het_han' && d.lo_id ?", "false ?", 1)], r'✗ C21n '),
  ('VS-LOC-SO-0', [(SP, "Number(sua[d.id]) > 0", "Number(sua[d.id]) >= 0", 1)], r'✗ C21n '),
  # ── màn XemPhieu VẼ THẬT (React giả — vòng sửa 4; mỗi đột biến bắt bằng hành vi, không dò chữ) ──
  ('BV-AN-NUT-HUY', [(XP, "{dl.phan_da_dung?.length ? <span", "{false ? <span", 1)], r'✗ C21h '),
  ('BV-LOI-KK-MAN', [(XP, "{p.loai === 'KK' ? '' : ', chỉ sửa số được'}", ", chỉ sửa số được", 1)], r'✗ C21l '),
  ('VS-MO-SUA-KHONG-O', [(XP, "setThem(p.loai === 'PN' ? themBanDau(dl) : null)", "setThem(null)", 1)], r'✗ C21i '),
  ('BV-O-GIA', [(XP, 'placeholder="giá" value={them[d.id].gia}', 'value={them[d.id].gia}', 1)], r'✗ C21i '),
  ('VS-O-GIA-KHONG-GO', [(XP, "onChange={(e) => setThem({ ...them, [d.id]: { ...them[d.id], gia: e.target.value } })}", "", 1)], r'✗ C21j '),
  ('VS-O-GHI-CHU-KHONG-GO', [(XP, " onChange={(e) => setThem({ ...them, ghi_chu: e.target.value })}", "", 1)], r'✗ C21j '),
  ('BV-O-HAN', [(XP, '<input className="input" type="date" value={them[d.id].han}', '<input className="input" value={them[d.id].han}', 1)], r'✗ C21i '),
  ('VS-AN-CHU-DA-DUNG', [(XP, "{chuDaDung(dl, d)}", "{''}", 1)], r'✗ C21i '),
  ('BV-DONG-SUA-KHI-DOI-PHIEU', [(XP, "setDl(null); setSua(null); tai();", "setDl(null); tai();", 1)], r'✗ C21k '),
  ('VS-GIAU-O', [(XP, "{them && <>", "{false && <>", 1)], r'✗ C21i '),   # đột biến của người soát vòng 3
  ('VS-LUU-THAN-CU', [(XP, "thanSua(dl, sua, them)", "thanSua(dl, sua, themBanDau(dl))", 1)], r'✗ C21o '),
]


def ban_sao(thay):
  """Chép server/ + client/src/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_kho2c_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  shutil.copy(os.path.join(GOC, 'client', 'package.json'), os.path.join(tmp, 'client', 'package.json'))   # "type": "module" cho import() suaPhieu.js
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


def lenh(tmp, bai=BAI):
  return ['node', os.path.join(GOC, bai), '--may-chu', os.path.join(tmp, 'server')]


def sach(ra):
  return re.sub(r'\x1b\[[0-9;]*m', '', ra)


def chay(ten, thay, mau):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    r = subprocess.run(lenh(tmp), cwd=GOC, capture_output=True, text=True, timeout=300)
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


def doi_chung():
  tmp, _ = ban_sao([])
  try:
    r = subprocess.run(lenh(tmp), cwd=GOC, capture_output=True, text=True, timeout=300)
    ra = sach((r.stdout or '') + (r.stderr or ''))
    m = re.search(r'(\d+) đạt · (\d+) hỏng', ra)
    return r.returncode == 0 and m is not None and m.group(2) == '0', (m.group(0) if m else ra[-200:])
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def bai_doi(sha):
  ra = subprocess.run(['git', 'diff', '--name-only', '--no-renames', sha, 'HEAD', '--', 'cong_cu'], cwd=GOC, capture_output=True, text=True, check=True).stdout
  return [f for f in ra.split() if re.match(r'^cong_cu/thu_[^/]*\.js$', f) and os.path.exists(os.path.join(GOC, f))]


def so_ca(ra):
  m = re.findall(r'(\d+) đạt · (\d+) hỏng', sach(ra))
  return int(m[-1][0]) + int(m[-1][1]) if m else None


def chay_cay_goc(sha, bai):
  """Như cổng A11: cả cây của commit `sha` (git archive, KHÔNG .git) + chép đè `bai` HIỆN TẠI, chạy `bai` trong cây đó."""
  import io, tarfile
  tmp = tempfile.mkdtemp(prefix='dotbien_kho2c_cay_')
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
    for l in dong[:30]: print('   ' + l[:200])
    if len(dong) > 30: print(f'   … (+{len(dong) - 30} dòng)')
    tong = [l.strip() for l in ra.splitlines() if 'đạt ·' in l]
    print('   TỔNG: ' + (tong[-1] if tong else 'không có dòng tổng'))
    print('   XANH TRÊN GỐC: ' + ' · '.join(l.strip()[2:].split(' ')[0] for l in ra.splitlines() if l.strip().startswith('✓')))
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
  ok, dong = doi_chung()
  print(f'ĐỐI CHỨNG (bản chưa đột biến): {"XANH" if ok else "ĐỎ"} · {dong}')
  if not ok:
    sys.exit('đối chứng đỏ — không chạy đột biến (K3)')
  with ThreadPoolExecutor(max_workers=4) as ex:
    kq = list(ex.map(lambda d: chay(*d), ds))
  for ten, ket, ghi in kq:
    print(f'{ket:5} {ten:24} {ghi}')
  bat = sum(1 for _, k, _ in kq if k == 'BẮT')
  print(f'\nTỔNG: {bat}/{len(kq)} BẮT')
  sys.exit(0 if bat == len(kq) else 1)
