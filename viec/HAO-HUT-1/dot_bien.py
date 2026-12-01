#!/usr/bin/env python3
"""HAO-HUT-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/HAO-HUT-1/dot_bien.py [tên...]             (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/HAO-HUT-1/dot_bien.py --liet-ke             (chỉ in danh sách)
    python3 viec/HAO-HUT-1/dot_bien.py --cay-goc <sha>       (bằng chứng ĐỎ như cổng A11: cả cây commit sha + bài thử hiện tại; --bai <file> chỉ một bài)
    python3 viec/HAO-HUT-1/dot_bien.py --so-ca <sha>         (in "SỐ CA <bài>: <N>" của mọi bài đổi, chạy trên cây hiện tại)

Khuôn viec/KHO-DON-VI-1/dot_bien.py: chép server/ và client/src/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (mỗi
chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy `node cong_cu/thu_HAOHUT1.js --may-chu <bản sao>/server`.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập (thoát 2 / "Bài thử sập") hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
Không đụng server/ thật, data/, Turso.
Hai đột biến của phiếu (D3) TƯƠNG ĐƯƠNG nên thay (chủ quán duyệt 30.11): "≤ thành <" → VS-BO-SAI-SO + VS-NHO-HON-KHONG-SAI-SO; "bỏ vế không dùng
mà lệch" → VS-KHONG-DUNG-BO-QUA.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BAI = 'cong_cu/thu_HAOHUT1.js'
T, H, KK = 'server/kho/tinh.js', 'server/kho/haoHut.js', 'server/kho/kiemKe.js'
DH, NC = 'server/kho/duongHaoHut.js', 'server/nang_cap/042_hao_hut.js'
CD, IX = 'client/src/pages/Kho/CaiDatKho.jsx', 'client/src/pages/Kho/index.jsx'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── A2: hàm thuần (tinh.js) ──
  ('VS-KHONG-DUNG-BO-QUA', [(T, "if (daDung <= SAI_SO) return true;", "if (daDung <= SAI_SO) return false;", 1)], r'✗ H6 '),
  ('VS-CHI-THIEU', [(T, "return Math.abs(lech) > (daDung * phanTram) / 100 + SAI_SO;", "return -lech > (daDung * phanTram) / 100 + SAI_SO;", 1)], r'✗ H4 '),
  ('VS-BO-SAI-SO', [(T, "return Math.abs(lech) > (daDung * phanTram) / 100 + SAI_SO;", "return Math.abs(lech) > (daDung * phanTram) / 100;", 1)], r'✗ H5 '),
  ('VS-NHO-HON-KHONG-SAI-SO', [(T, "return Math.abs(lech) > (daDung * phanTram) / 100 + SAI_SO;", "return Math.abs(lech) >= (daDung * phanTram) / 100;", 1)], r'✗ H1 '),
  ('BV-TINH', [(T, "  if (daDung <= SAI_SO) return true;   // kỳ không dùng mà vẫn lệch: luôn báo\n", "  return true;\n", 1)], r'✗ H1 '),
  # ── A2 chỗ gọi: % tính trên TỒN thay vì đã dùng ──
  ('VS-TREN-TON', [(KK, "d.hh = haoHut.danhGia(hh, maCua(d.m), d.lech);", "d.hh = haoHut.danhGia({ ...hh, daDung: new Map([[maCua(d.m), d.goc]]) }, maCua(d.m), d.lech);", 1)], r'✗ H(1|2) '),
  # ── A3: đã dùng (haoHut.daDungKy) ──
  ('VS-CONG-PHAT-SINH', [(H, "const LOAI_DUNG = \"('ban', 'xuat')\";", "const LOAI_DUNG = \"('ban', 'xuat', 'phat_sinh')\";", 1)], r'✗ H12a '),
  ('VS-BO-CHO-DUYET', [(H, "p.trang_thai IN ('da_duyet', 'cho_duyet') AND p.id > ?", "p.trang_thai = 'da_duyet' AND p.id > ?", 1)], r'✗ H13c '),
  ('VS-KHONG-KY', [(H, "AND p.id > ? AND p.id <= ?\"), [truoc.moc, moc]", "AND p.id > ? * 0 AND p.id <= ?\"), [truoc.moc, moc]", 1)], r'✗ H14 '),
  ('VS-KHONG-TRU-HUY', [(H, "if (truoc.luc) cong(", "if (false) cong(", 1)], r'✗ H12g '),
  # vòng sửa 1 (soát vòng 1 dựng — SỐNG trên bài cũ): bỏ cận dưới cửa sổ trừ phiếu huỷ
  ('VS-HUY-KHONG-CAN-DUOI', [(H, "[truoc.moc, truoc.luc]", "[truoc.moc, '0000']", 1)], r'✗ H12h '),
  # vòng sửa 2 (soát vòng 2 dựng — SỐNG trên bài cũ): mọi cận / lời hứa còn lại
  ('VS-KY-CAN-TREN', [(H, "AND p.id > ? AND p.id <= ?\"), [truoc.moc, moc]", "AND p.id > ? AND p.id <= ? + 1000000\"), [truoc.moc, moc]", 1)], r'✗ H14b '),
  ('VS-CONG-DAT-HANG', [(H, "const LOAI_DUNG = \"('ban', 'xuat')\";", "const LOAI_DUNG = \"('ban', 'xuat', 'dat')\";", 1)], r'✗ H12d '),
  ('VS-KHONG-KEP-0', [(H, "dung.set(id, Math.max(0, n))", "dung.set(id, n)", 1)], r'✗ H12i '),
  ('VS-TRONG-MUC-0', [(H, "trong_muc: !vuot && Math.abs(lech) > tinh.SAI_SO", "trong_muc: !vuot", 1)], r'✗ K1b '),
  ('VS-MAC-DINH-KHONG-XOA', [(H, "if (md == null) await tx.run('DELETE FROM pos_settings WHERE key = ?', [KHOA_MAC_DINH]);", "if (md == null) {}", 1)], r'✗ H19g '),
  ('BV-ROLLBACK', [(DH, "return r.loi ? { ...r, huy: true } : r;", "return r;", 1)], r'✗ H19h '),
  ('VS-HOPLE-THO', [(H, "const hopLe = (x) => (x == null ? null : docPhanTram(x) ?? null);", "const hopLe = (x) => (x == null ? null : Number(x));", 1)], r'✗ H27 '),
  ('VS-BANG-CAN-TREN', [(H, "AND ngay >= ? AND ngay <= ?", "AND ngay >= ? AND ngay < ?", 1)], r'✗ H18h '),
  ('VS-BANG-CAN-DUOI', [(H, "AND ngay >= ? AND ngay <= ?", "AND ngay > ? AND ngay <= ?", 1)], r'✗ H18h '),
  ('VS-366-HUT', [(H, "addDaysToDateString(tu, SO_NGAY_TOI_DA) > den", "addDaysToDateString(tu, SO_NGAY_TOI_DA) >= den", 1)], r'✗ H20b '),
  ('VS-366-NOI', [(H, "const SO_NGAY_TOI_DA = 366;", "const SO_NGAY_TOI_DA = 367;", 1)], r'✗ H20b '),
  # vòng sửa 4 (soát vòng 3 dựng — SỐNG trên bài vòng 2): biên 0, đơn vị hiện, giá muộn, cờ giá dòng không lệch, ngày ảo, thân sai
  ('VS-GIA-NULL-MUON', [(H, "const gia = 'gia' in a ? a.gia : n.gia_nhap;", "const gia = a.gia ?? n.gia_nhap;", 1)], r'✗ H26d '),
  ('VS-NHOM-0-TRUTHY', [(H, ": nhom != null ? { rieng, phan_tram: nhom", ": nhom ? { rieng, phan_tram: nhom", 1)], r'✗ H19i '),
  ('VS-MAC-DINH-0-OR', [(H, "cai ?? tinh.HAO_HUT_MAC_DINH", "cai || tinh.HAO_HUT_MAC_DINH", 1)], r'✗ H19i '),
  ('VS-TRONG-MUC-KHONG-DOI-DV', [(H, "${gon(Math.abs(d.lech) / he)} / ${gon((d.hh.da_dung * d.hh.phan_tram) / 100 / he)}",
    "${gon(Math.abs(d.lech))} / ${gon((d.hh.da_dung * d.hh.phan_tram) / 100)}", 1)], r'✗ H24b '),
  ('VS-CO-GIA-KHI-KHONG-LECH', [(H, "      if (Math.abs(lech) <= tinh.SAI_SO) continue;\n", "", 1)], r'✗ H18i '),
  ('VS-NGAY-AO', [(H, " || addDaysToDateString(tu, 0) !== tu || addDaysToDateString(den, 0) !== den", "", 1)], r'✗ H20c '),
  ('VS-NHOM-KHONG-MANG', [(H, "Array.isArray(b[khoa]) ? b[khoa] : null", "Array.isArray(b[khoa]) ? b[khoa] : []", 1)], r'✗ H19c '),
  ('VS-ID-0', [(H, "&& Number(x.id) > 0)", "&& Number(x.id) >= 0)", 1)], r'✗ H19c '),
  ('VS-THIEU-DA-DUNG-0', [(H, "if (a.da_dung == null) x.thieuDaDung = true; else x.daDung += Number(a.da_dung);", "x.daDung += Number(a.da_dung) || 0;", 1)], r'✗ H26c '),
  # ── A1: thứ tự áp nguyên liệu → nhóm → mặc định; trần 0–100 ──
  ('VS-NHOM-TRUOC', [(H, "rieng != null ? { rieng, phan_tram: rieng, theo: 'nguyen_lieu' }\n      : nhom != null ? { rieng, phan_tram: nhom, theo: 'nhom' }",
    "nhom != null ? { rieng, phan_tram: nhom, theo: 'nhom' }\n      : rieng != null ? { rieng, phan_tram: rieng, theo: 'nguyen_lieu' }", 1)], r'✗ H8 '),
  ('VS-KHONG-KIEM-100', [(H, "n >= 0 && n <= 100 ? n", "n >= 0 ? n", 1)], r'✗ H19c '),
  ('VS-QUAN-LY-DOI', [(DH, "router.put('/hao-hut', CHU_QUAN,", "router.put('/hao-hut', QUAN_LY,", 1)], r'✗ H19b '),
  ('VS-DE-DA-CAI', [(NC, "FROM kho_nhom_nguyen_lieu WHERE hao_hut_cho_phep IS NULL')", "FROM kho_nhom_nguyen_lieu')", 1),
    (NC, "WHERE id = ? AND hao_hut_cho_phep IS NULL'", "WHERE id = ?'", 1)], r'✗ H11b '),
  # ── B1–B3: kiểm kê tối (kiemKe.js) ──
  ('BV-KIEM-KE', [(KK, "chuY: bao.length > 0", "chuY: lech.length > 0", 1)], r'✗ B1 '),
  ('VS-AP-THANH-PHAM', [(KK, "if (hh && d.m.nguyen_lieu_id) d.hh", "if (hh) d.hh", 1)], r'✗ K3 '),
  ('VS-AP-BAN-GIAO', [(KK, "const hh = cheDo === 'kiemke' ? await", "const hh = true ? await", 1)], r'✗ K2b '),
  # vòng sửa 1 (soát vòng 1 dựng — SỐNG trên bài cũ): chấm ngưỡng cho MỌI chế độ nhưng chỉ chép trường vào ảnh khi kiểm kê → phép dò trường không thấy
  ('VS-AP-BAN-GIAO-AN', [(KK, "const hh = cheDo === 'kiemke' ? await", "const hh = true ? await", 1),
    (KK, "ghi_chu: d.ghi_chu, ...d.hh }", "ghi_chu: d.ghi_chu, ...(cheDo === 'kiemke' ? d.hh : {}) }", 1)], r'✗ K2c '),
  ('VS-BO-CHU-TRONG-MUC', [(KK, "+ (trongMuc.length ? ` · hao hụt trong mức:", "+ (false ? ` · hao hụt trong mức:", 1)], r'✗ H24 '),
  # ── C2: bảng Hao hụt — tiền theo giá LÚC KIỂM, làm tròn một lần ──
  ('VS-GIA-HIEN-TAI', [(H, "const gia = 'gia' in a ? a.gia : n.gia_nhap;", "const gia = n.gia_nhap;", 1)], r'✗ H26 '),
  ('VS-TIEN-KHONG-TRON', [(H, "tien: x.chuaGia ? null : Math.round(x.tien)", "tien: x.chuaGia ? null : x.tien", 1)], r'✗ H18b '),
  ('VS-TIEN-TUNG-LAN', [(H, "x.tien += -lech * Number(gia);", "x.tien += Math.round(-lech * Number(gia));", 1)], r'✗ H18b '),
  # ── C1 · C2: màn ──
  ('VS-O-NL-MO', [(CD, "aria-label={`Hao hụt ${n.ten}`} disabled={!chuQuan || dang}", "aria-label={`Hao hụt ${n.ten}`} disabled={dang}", 1)], r'✗ H21c '),
  ('BV-TAB', [(IX, "{tab === 'haohut' && quanLy && <HaoHut />}", "{tab === 'haohut' && <HaoHut />}", 1)], r'✗ H21e '),
]


def ban_sao(thay):
  """Chép server/ + client/src/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_haohut1_')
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
  tmp = tempfile.mkdtemp(prefix='dotbien_haohut1_cay_')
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
    for l in dong[:8]: print('   ' + l[:200])
    if len(dong) > 8: print(f'   … (+{len(dong) - 8} dòng)')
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
  for ten, tt, ghi in kq: print(f'{tt:5} {ten} — {ghi}')
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f"TỔNG: {len(kq)} đột biến · BẮT {dem['BẮT']} · SỐNG {dem['SỐNG']} · HỎNG {dem['HỎNG']} · LẠC {dem['LẠC']}")
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
