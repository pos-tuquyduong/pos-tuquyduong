#!/usr/bin/env python3
"""CHONG-TRUNG-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/CHONG-TRUNG-1/dot_bien.py [tên...]                  (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/CHONG-TRUNG-1/dot_bien.py --liet-ke                  (chỉ in danh sách)
    python3 viec/CHONG-TRUNG-1/dot_bien.py --goc <sha> [--bai <file>] (bằng chứng ĐỎ: bài HIỆN TẠI trên server/ + client/src/ của commit sha)
    python3 viec/CHONG-TRUNG-1/dot_bien.py --cay-goc <sha> --bai <file> (như cổng A11: cả cây gốc không .git + bài hiện tại)

Khuôn viec/KET-NOI-1/dot_bien.py: chép server/, client/src/ và cong_cu/gia_lap/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (mỗi chuỗi
phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy `node cong_cu/thu_CHONGTRUNG1.js --may-chu <bản sao>/server`.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập (thoát 2) hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
Không đụng server/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BAI = 'cong_cu/thu_CHONGTRUNG1.js'
CT, NC = 'server/utils/chongTrung.js', 'server/nang_cap/070_chong_trung.js'
W, DM = 'server/routes/wallets.js', 'server/routes/damages.js'
API, OR = 'client/src/utils/api.js', 'client/src/pages/Orders.jsx'
VK = 'client/src/components/ViKhach.jsx'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── máy chủ: route bỏ mã ──
  ('BV-TOPUP', [(W, "motLan({ ma: req.body.ma_gui, duong: 'wallets/topup'", "motLan({ ma: undefined, duong: 'wallets/topup'", 1)], r'✗ X1 nạp: cùng mã'),
  ('BV-ADJUST', [(W, "motLan({ ma: req.body.ma_gui, duong: 'wallets/adjust'", "motLan({ ma: undefined, duong: 'wallets/adjust'", 1)], r'✗ X1 chỉnh'),
  ('BV-DAMAGES', [(DM, "motLan({ ma: req.body.ma_gui, duong: 'damages'", "motLan({ ma: undefined, duong: 'damages'", 1)], r'✗ X11 đền'),
  # ── máy chủ: hàm chung motLan ──
  ('BV-TRA-TRONG-GD', [(CT, '      const cu = await daCo(tx, theo);\n      if (cu) return cu;\n', '', 1)], r'✗ X1 nạp: lần gửi lại tra mã'),
  ('BV-KHI-TRUNG', [(CT, '    const cu = laTrungKhoa(e) ? await daCo({ queryOne }, theo) : null;\n    if (cu) return cu;\n', '', 1)], r'✗ X5 nạp'),
  ('VS-KHONG-SO-THAN', [(CT, ' || d.than !== than', '', 1)], r'✗ X6 (nạp|chỉnh|đền)'),
  # vòng sửa 4 — Câu 5 (chủ quán chọn A): cùng đường + thân mà KHÁC người = đã ghi (trung), không 409
  ('BV-SO-NGUOI', [(CT, 'const theo = { ma, duong, than: bam(than) };', 'const theo = { ma, duong, nguoi, than: bam(than) };', 1),
                   (CT, 'async function daCo(q, { ma, duong, than }) {', 'async function daCo(q, { ma, duong, nguoi, than }) {', 1),
                   (CT, "'SELECT duong, than, ket_qua", "'SELECT duong, nguoi, than, ket_qua", 1),
                   (CT, 'if (d.duong !== duong || d.than !== than)', 'if (d.duong !== duong || d.nguoi !== nguoi || d.than !== than)', 1)], r'✗ (X7 nạp|Q11)'),
  ('VS-KHAC-NGUOI-BO-SO-THAN', [(CT, 'const theo = { ma, duong, than: bam(than) };', 'const theo = { ma, duong, nguoi, than: bam(than) };', 1),
                   (CT, 'async function daCo(q, { ma, duong, than }) {', 'async function daCo(q, { ma, duong, nguoi, than }) {', 1),
                   (CT, "'SELECT duong, than, ket_qua", "'SELECT duong, nguoi, than, ket_qua", 1),
                   (CT, 'if (d.duong !== duong || d.than !== than)', 'if (d.nguoi === nguoi && (d.duong !== duong || d.than !== than))', 1)], r'✗ X7b'),
  ('VS-KHONG-SO-DUONG', [(CT, 'd.duong !== duong || ', '', 1)], r'✗ X6b'),
  ('VS-LUU-LOI', [(CT, '      if (kq.huy) return kq;\n', '', 1), (CT, '      return kq;\n    });', '      return { ...kq, huy: false };\n    });', 1)], r'✗ X9 chỉnh: lần 1 thiếu'),
  ('VS-THAN-THO', [(CT, 'than: bam(than) }', 'than: JSON.stringify(than) }', 1)], r'✗ X12'),
  ('BV-DON-MA', [(CT, '      await donMaCu(tx, luc);\n', '', 1)], r'✗ X10 ghi tiền'),
  ('VS-HAN-NGUONG', [(CT, 'WHERE tao_luc < strftime', 'WHERE tao_luc <= strftime', 1)], r'✗ X10 dọn'),
  ('VS-HAN-SO', [(CT, 'const HAN_MA_GUI_NGAY = 7;', 'const HAN_MA_GUI_NGAY = 8;', 1)], r'✗ X10 hạn'),
  ('VS-MAU-RONG', [(CT, '{8,64}$/;', '{1,64}$/;', 1)], r'✗ X8 mã 7'),
  ('VS-MAU-DAI', [(CT, '{8,64}$/;', '{8,65}$/;', 1)], r'✗ X8 mã 7'),
  ('VS-MAU-HEP', [(CT, '{8,64}$/;', '{9,63}$/;', 1)], r'✗ X8 mã 8 và 64'),
  ('BV-MAU', [(CT, "  if (!(typeof ma === 'string' && MAU_MA_GUI.test(ma))) return LOI_MA_SAI;\n", '', 1)], r'✗ X8 mã 7'),
  # soát lần 1 (lỗi 4): đột biến kế hoạch đã hẹn — ghi mã SAU commit, ngoài giao dịch tiền (khuôn người soát dựng)
  ('VS-GHI-SAU-COMMIT', [(CT, """      await tx.run('INSERT INTO pos_chong_trung (ma, duong, nguoi, than, ket_qua, tao_luc) VALUES (?, ?, ?, ?, ?, ?)',
        [ma, duong, nguoi, theo.than, JSON.stringify(kq.body), luc]);
      return kq;
    });""", """      return { ...kq, _g: [ma, duong, nguoi, theo.than, JSON.stringify(kq.body), luc] };
    }).then(async (kq) => { if (kq._g) { const g = kq._g; delete kq._g; await require('../database').run('INSERT INTO pos_chong_trung (ma, duong, nguoi, than, ket_qua, tao_luc) VALUES (?, ?, ?, ?, ?, ?)', g); } return kq; });""", 1)], r'✗ X5 nạp'),
  ('BV-070-KHOA-CHINH', [(NC, '    ma TEXT PRIMARY KEY,', '    ma TEXT,', 1)], r'✗ X5 nạp'),
  # ── quầy: api.js + màn Đơn hàng ──
  ('BV-QUAY-GAN-MA', [(API, "topup: (data) => api.ghiTien('/wallets/topup', data),", "topup: (data) => api.post('/wallets/topup', data),", 1)], r'✗ Q1 walletsApi'),
  ('VS-QUAY-MA-MOI', [(API, '    const ma = cu?.ma || maGhiMoi();', '    const ma = maGhiMoi();', 1)], r'✗ Q2'),
  ('VS-QUAY-GIU-SAU-THANH-CONG', [(API, '      dat(null);\n      return kq;', '      return kq;', 1)], r'✗ Q3 lần 1 thành công'),
  ('VS-QUAY-GIU-SAU-400', [(API, " || (!cu?.chuaRo && err.status >= 400 && err.status < 500);", ";", 1)], r'✗ Q3 lần 1 lỗi 400'),
  ('VS-QUAY-BO-KHI-MAT-MANG', [(API, "const ro = err.code === 'KHOA_GUI_DA_DUNG' ||", "const ro = true ||", 1)], r'✗ Q2'),
  # vòng sửa 1 (soát lần 1, lỗi 1) — đưa ĐÚNG lỗi cũ trở lại: 4xx của lần bấm lại làm mất mã
  ('VS-QUAY-BO-4XX-KHI-CHUA-RO', [(API, '(!cu?.chuaRo && err.status >= 400', '(err.status >= 400', 1)], r'✗ Q(7|8)'),
  ('VS-QUAY-KHONG-BO-DA-DUNG', [(API, "const ro = err.code === 'KHOA_GUI_DA_DUNG' || (", "const ro = (", 1)], r'✗ Q9'),
  ('VS-QUAY-CHUA-RO-SAU-GUI', [(API, '    dat({ ma, chuaRo: true });   //', '    dat({ ma, chuaRo: !!cu?.chuaRo });   //', 1)], r'✗ Q10'),
  ('VS-QUAY-LUU-PIN', [(API, "(k === 'pin' ? undefined : v)", '(v)', 1)], r'✗ Q4 sessionStorage'),
  ('VS-QUAY-CHI-BO-NHO', [(API, "const KHOA_MA_GHI = 'pos_ma_ghi_tien';", "const KHOA_MA_GHI = 'pos_ma_ghi_tien'; let boNho = {};", 1),
                         (API, "try { return JSON.parse(sessionStorage.getItem(KHOA_MA_GHI)) || {}; }", "try { return boNho; }", 1),
                         (API, "try { sessionStorage.setItem(KHOA_MA_GHI, JSON.stringify(ds)); }", "try { boNho = ds; }", 1)], r'✗ Q4 mất mạng rồi tải lại'),
  ('VS-QUAY-TU-GUI-LAI', [(API, "this.post(endpoint, { ...data, ma_gui: ma });", "this.post(endpoint, { ...data, ma_gui: ma }, { thuLai: 'mang' });", 1)], r'✗ Q5'),
  ('BV-QUAY-DEN', [(OR, "api.ghiTien('/damages', {", "api.post('/damages', {", 1)], r'✗ Q1 màn Đơn hàng'),
  # vòng sửa 2 — Câu 4 (chủ quán chọn B): máy chủ trả trùng → ô VÀNG, hộp vẫn mở, quầy bỏ mã
  ('BV-VANG-VI', [(VK, "    if (r.trung) { setDaGhi(await cauDaGhi(khach.phone, cauThem)); onDoi?.(); return; }", "", 1)], r'✗ V1 nạp'),
  ('BV-VANG-DEN', [(OR, "      if (data.trung) {", "      if (false) {", 1)], r'✗ V4 đền: lần 1'),
  ('VS-VANG-SO-DU-CU', [(VK, "setDaGhi(await cauDaGhi(khach.phone, cauThem));",
    "setDaGhi(`Lệnh này ĐÃ ghi từ lần bấm trước — không ghi thêm. Số dư: ${r.balance.toLocaleString()}đ. ${cauThem}`);", 1)], r'✗ V1 nạp'),
  ('VS-VANG-DONG-HOP', [(VK, "cauThem)); onDoi?.(); return; }", "cauThem)); setCua(null); onDoi?.(); return; }", 1)], r'✗ V1 nạp'),
  ('VS-VANG-DEN-DONG-HOP', [(OR, "'Nếu cần đền THÊM, bấm Xác nhận lần nữa.'));\n        return;",
    "'Nếu cần đền THÊM, bấm Xác nhận lần nữa.'));\n        setShowDamageModal(false); return;", 1)], r'✗ V4 đền: lần 1'),
  ('VS-VANG-DEN-KHONG-SDT', [(OR, "cauDaGhi(damageForm.customer_phone, ", "cauDaGhi(null, ", 1)], r'✗ V4 đền: lần 1'),
  ('VS-VANG-BO-SO-DU', [(API, "${soDu == null ? '' :", "${true ? '' :", 1)], r'✗ V1 nạp'),
  ('VS-VANG-GIU-MA', [(API, "      dat(null);\n      return kq;", "      dat(kq.trung ? { ma, chuaRo: true } : null);\n      return kq;", 1)], r'✗ V2 nạp'),
  # vòng sửa 3 (soát lần 2, lỗi 3: S1–S6 người soát dựng) — câu vàng cũ không đi theo lệnh MỚI; tải lại danh sách; số dư (không khả dụng)
  ('VS-VANG-CON-KHI-MO-LAI', [(VK, "setHoiPin(false); setDaGhi(''); };", "setHoiPin(false); };", 1)], r'✗ V6 nạp'),
  ('VS-VANG-CON-KHI-GUI', [(VK, "    e.preventDefault();\n    setDaGhi('');\n", "    e.preventDefault();\n", 1)], r'✗ V7 nạp'),
  ('VS-VANG-DEN-CON-KHI-MO-LAI', [(OR, "    setDaGhiDen('');\n    setShowDamageModal(true);", "    setShowDamageModal(true);", 1)], r'✗ V8 đền'),
  ('VS-VANG-DEN-CON-KHI-GUI', [(OR, "    setSubmittingDamage(true);\n    setDaGhiDen('');\n", "    setSubmittingDamage(true);\n", 1)], r'✗ V9 đền'),
  ('VS-VANG-KHONG-TAI-LAI', [(VK, "cauThem)); onDoi?.(); return; }", "cauThem)); return; }", 1)], r'✗ V1 nạp: ô vàng → tải lại'),
  ('VS-VANG-KHA-DUNG', [(API, ".then((w) => w.balance, () => null)", ".then((w) => w.kha_dung, () => null)", 1)], r'✗ V1 nạp: lần 1'),
]


def ban_sao(thay):
  """Chép server/ + client/src/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_chongtrung1_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  shutil.copytree(os.path.join(GOC, 'cong_cu', 'gia_lap'), os.path.join(tmp, 'cong_cu', 'gia_lap'))   # doiSoat.js nạp lười bat_bien.js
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


def chay(ten, thay, mau):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    r = subprocess.run(lenh(tmp), cwd=GOC, capture_output=True, text=True, timeout=300)
    ra = (r.stdout or '') + (r.stderr or '')
    hong = [re.sub(r'\x1b\[[0-9;]*m', '', l).strip() for l in ra.splitlines() if '✗' in l]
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
    ra = (r.stdout or '') + (r.stderr or '')
    m = re.search(r'(\d+) đạt · (\d+) hỏng', re.sub(r'\x1b\[[0-9;]*m', '', ra))
    return r.returncode == 0 and m is not None and m.group(2) == '0', (m.group(0) if m else ra[-200:])
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def chay_goc(sha, bai):
  """Bằng chứng ĐỎ trên code chưa vá: bài HIỆN TẠI `bai` với server/ + client/src/ của commit `sha` (git archive, bản chép thật)."""
  import io, tarfile
  tmp = tempfile.mkdtemp(prefix='dotbien_chongtrung1_goc_')
  try:
    tar = subprocess.run(['git', 'archive', sha, 'server', 'client/src', 'cong_cu/gia_lap'], cwd=GOC, capture_output=True, check=True).stdout
    tarfile.open(fileobj=io.BytesIO(tar)).extractall(tmp, filter='data')
    os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
    r = subprocess.run(lenh(tmp, bai), cwd=GOC, capture_output=True, text=True, timeout=300)
    ra = re.sub(r'\x1b\[[0-9;]*m', '', ((r.stdout or '') + (r.stderr or '')).strip())
    print('\n'.join(l for l in ra.splitlines() if '✗' in l or 'đạt ·' in l or 'sập' in l))
    print(f'GỐC {sha} · {bai}: thoát {r.returncode}')
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def chay_cay_goc(sha, bai):
  """Như cổng A11: cả cây của commit `sha` (git archive, KHÔNG .git) + chép đè `bai` HIỆN TẠI, chạy `bai` trong cây đó."""
  import io, tarfile
  tmp = tempfile.mkdtemp(prefix='dotbien_chongtrung1_cay_')
  try:
    tar = subprocess.run(['git', 'archive', sha], cwd=GOC, capture_output=True, check=True).stdout
    tarfile.open(fileobj=io.BytesIO(tar)).extractall(tmp, filter='data')
    shutil.copy(os.path.join(GOC, bai), os.path.join(tmp, bai))
    os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
    if os.path.isdir(os.path.join(GOC, 'client', 'node_modules')):
      os.symlink(os.path.join(GOC, 'client', 'node_modules'), os.path.join(tmp, 'client', 'node_modules'))
    r = subprocess.run(['node', bai], cwd=tmp, capture_output=True, text=True, timeout=300)
    ra = re.sub(r'\x1b\[[0-9;]*m', '', ((r.stdout or '') + (r.stderr or '')).strip())
    print('\n'.join(l for l in ra.splitlines() if '✗' in l or 'đạt ·' in l or 'sập' in l))
    print(f'CÂY GỐC {sha} · {bai}: thoát {r.returncode}')
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  if '--cay-goc' in sys.argv:
    chay_cay_goc(sys.argv[sys.argv.index('--cay-goc') + 1], sys.argv[sys.argv.index('--bai') + 1]); sys.exit(0)
  if '--goc' in sys.argv:
    bai = sys.argv[sys.argv.index('--bai') + 1] if '--bai' in sys.argv else BAI
    chay_goc(sys.argv[sys.argv.index('--goc') + 1], bai); sys.exit(0)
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
