#!/usr/bin/env python3
"""LICH-HO-2 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/LICH-HO-2/dot_bien.py [tên...]          (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/LICH-HO-2/dot_bien.py --liet-ke          (chỉ in danh sách)

Khuôn viec/CONG-HO-1/dot_bien.py: chép server/, client/src/, bài thử, bộ kiểm ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink),
thay chuỗi (phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy bài thử TRONG bản sao.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
TI, DU = 'server/ho/tinh.js', 'server/ho/duong.js'
UT, LH, KT = 'client/src/utils/lichHo.js', 'client/src/pages/CaiDat/LichHo.jsx', 'kiem_tra_truoc_khi_giao.js'
HK = 'client/src/pages/CaiDat/HoKinhDoanh.jsx'
BAI = 'cong_cu/thu_LICHHO2.js'
CHEP = [BAI, KT]

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── khung của một ngày (tinh.js) ──
  ('BV-THU', [(TI, 'tuan.filter((k) => !k.thu || k.thu.includes(thu))', 'tuan', 1)], r'✗ A1b '),
  ('BV-NGAY-THANG', [(TI, '  if (rieng) return', '  if (false) return', 1)], r'✗ A3 '),
  ('VS-NGAY-CONG-VOI-TUAN', [(TI, 'return rieng.nghi ? [] : [rieng];', 'return [rieng, ...khungCuaThu(lich.filter((k) => !k.ngay), thuCua(ngay) - 1)];', 1)], r'✗ A3 '),
  ('VS-NGHI-VE-LICH-TUAN', [(TI, '  if (rieng) return', '  if (rieng && !rieng.nghi) return', 1)], r'✗ A4 '),
  ('VS-CHU-NHAT-LA-0', [(TI, 'thuCua(ngay) - 1);', '(thuCua(ngay) - 1) % 7);', 1)], r'✗ A2 '),
  ('VS-THU-LECH-MOT', [(TI, 'thuCua(ngay) - 1);', 'thuCua(ngay));', 1)], r'✗ A1b '),
  ('VS-THU-THEO-MUI-MAY', [(TI, 'thuCua(ngay) - 1);', '((new Date(ngay).getDay() + 6) % 7) + 1);', 1)], r'✗ A7 '),
  ('VS-DEN-CUNG-TINH', [(TI, 'gio < x.den', 'gio <= x.den', 1)], r'✗ A1 '),
  ('BV-HO-THEO-NGAY', [(TI, 'khungLuc(khungCuaNgay(lich, now.slice(0, 10)), gio)', 'khungLuc(lich, gio)', 1)], r'✗ C1 '),
  ('BV-HAN-THEO-NGAY', [(TI, 'const khung = khungCuaNgay(lich, ngay);', 'const khung = lich;', 1)], r'✗ C4b '),
  ('VS-HAN-NGOAI-KHUNG-LICH-TUAN', [(TI, 'const ke = khung.filter(', 'const ke = lich.filter(', 1)], r'✗ A5b '),
  # ── kiemLich ──
  ('BV-THU-RONG', [(TI, 'thu.length > 0 && ', '', 1)], r'✗ B2 '),
  ('BV-THU-TRUNG', [(TI, ' && new Set(thu).size === thu.length', '', 1)], r'✗ B2 '),
  ('BV-THU-SO-NGUYEN', [(TI, ' && Number.isInteger(t)', '', 1)], r'✗ B2 '),
  ('BV-NGAY-CO-THAT', [(TI, ' && addDaysToDateString(s, 0) === s', '', 1)], r'✗ B3 '),
  ('VS-NGAY-SAI-O-QUA-KHU-BO-QUA', [(TI, 'if (coNgay && !laNgayThat(k.ngay))', 'if (coNgay && !(k.ngay < homNay) && !laNgayThat(k.ngay))', 1)], r'✗ B3 '),
  ('BV-NGAY-TRUNG', [(TI, 'if (coNgay && theoNgay.some(', 'if (false && theoNgay.some(', 1)], r'✗ B3b '),
  ('BV-THU-LAN-NGAY', [(TI, 'if (k.thu !== undefined && coNgay)', 'if (false)', 1)], r'✗ B3b '),
  ('BV-NGHI-CAN-NGAY', [(TI, 'if (nghi && !coNgay)', 'if (false)', 1)], r'✗ B3b '),
  ('BV-NGHI-DUNG-SAI', [(TI, "if (k.nghi !== undefined && typeof k.nghi !== 'boolean')", 'if (false)', 1)], r'✗ B3b '),
  ('BV-DON-NGAY-QUA', [(TI, 'if (coNgay && ngayDaQua(k, homNay)) continue;', '', 1)], r'✗ B7b '),
  ('VS-HOM-NAY-LA-DA-QUA', [(TI, 'k.ngay < homNay;', 'k.ngay <= homNay;', 1)], r'✗ B7 '),
  ('BV-TRAN-NGAY', [(TI, 'if (theoNgay.length > NGAY_TOI_DA)', 'if (false)', 1)], r'✗ B6 '),
  ('VS-TRAN-NGAY-SIET-MOT', [(TI, 'theoNgay.length > NGAY_TOI_DA', 'theoNgay.length >= NGAY_TOI_DA', 1)], r'✗ B6 '),
  ('VS-TRAN-KHUNG-TINH-CA-NGAY', [(TI, 'if (tuan.length > KHUNG_TOI_DA)', 'if (tuan.length + theoNgay.length > KHUNG_TOI_DA)', 1)], r'✗ B6 '),
  ('VS-NOI-LIEN-XET-GOP', [(TI, 'kiemNoiLien(khungCuaThu(tuan, t),', 'kiemNoiLien(tuan,', 1)], r'✗ B4 '),
  ('VS-NOI-LIEN-CHI-THU-HAI', [(TI, 't <= TEN_THU.length; t++', 't <= 1; t++', 1)], r'✗ B4b '),
  ('VS-LOI-LICH-CU-CHEN-THU', [(TI, "coThu ? `${TEN_THU[t - 1]}: ` : ''", '`${TEN_THU[t - 1]}: `', 1)], r'✗ B4c '),
  ('BV-XEP-THU', [(TI, '[...k.thu].sort((a, b) => a - b)', 'k.thu', 1)], r'✗ B1 '),
  ('BV-XEP-NGAY', [(TI, '  theoNgay.sort((a, b) => (a.ngay < b.ngay ? -1 : 1));\n', '', 1)], r'✗ B1 '),
  # ── cửa (duong.js) ──
  ('BV-GET-AN-NGAY-QUA', [(DU, 'c.lich.filter((k) => !ngayDaQua(k, homNay()))', 'c.lich', 1)], r'✗ B7 '),
  ('BV-LUU-TRUYEN-HOM-NAY', [(DU, 'kiemLich(b.lich, dung, homNay())', 'kiemLich(b.lich, dung)', 1)], r'✗ B7b '),
  ('BV-TAT-HO-NGAY-QUA', [(DU, ' && !ngayDaQua(k, homNay()))) return', ')) return', 1)], r'✗ B8 '),
  # ── màn (lichHo.js, LichHo.jsx, HoKinhDoanh.jsx) ──
  ('VS-GOM-THU-HAI-NGAY', [(UT, 'd.length > 2 ?', 'd.length > 1 ?', 1)], r'✗ E1 '),
  ('VS-CAU-NGAY-LECH-THU', [(UT, '/ 864e5 + 3) % 7', '/ 864e5 + 4) % 7', 1)], r'✗ E4 '),
  ('BV-GON-MAC-DINH-HO-1', [(UT, ' || Number(macDinh) !== 1', '', 1)], r'✗ E2b '),
  ('BV-GON-MOT-KHUNG', [(UT, 'tuan.length > 1 || lich.some((k) => !k.nghi && Number(k.ho) !== ho2.id)', 'false', 1)], r'✗ E2b '),
  ('VS-GON-DEM-CA-HO-TAT', [(UT, 'const dung = ho.filter((h) => h.dang_dung);', 'const dung = ho;', 1)], r'✗ E2 '),
  ('VS-BAY-THU-GUI-KEM-THU', [(UT, 'thu.length === TEN_THU.length ? tuan : { ...tuan, thu }', '{ ...tuan, thu }', 1)], r'✗ E3 '),
  ('VS-KHONG-THU-VAN-GUI-KHUNG', [(UT, '...(thu.length ? [', '...(tu ? [', 1)], r'✗ E3b '),
  ('BV-MAN-NGAY-TRUNG', [(UT, "if (ds.some((x) => x.ngay === k.ngay))", 'if (false)', 1)], r'✗ E5 '),
  ('BV-MAN-NGAY-QUA', [(UT, 'if (k.ngay < homNay)', 'if (false)', 1)], r'✗ E5 '),
  ('BV-LUU-KHI-KHONG-THU', [(UT, "!l.thu.length && !l.tu && !l.den ? '' : loiGio(l)", 'loiGio(l)', 1)], r'✗ E6 '),
  ('BV-THEM-KHUNG-CUNG-THU', [(UT, ', ...(cuoi?.thu ? { thu: cuoi.thu } : {})', '', 1)], r'✗ E7 '),
  ('BV-SUA-KHUNG-CHAM-NGAY', [(UT, 'j === i + 1 && !k.ngay ?', 'j === i + 1 ?', 1)], r'✗ E7 '),
  ('VS-DOI-NGAY-SAI-HO', [(LH, '? [ho2, ho1] : [ho1, ho2]', '? [ho2, ho2] : [ho1, ho1]', 1)], r'✗ F1 '),
  ('BV-HET-NGAY', [(LH, "gio === '00:00' ? 'hết ngày' : `tới ${gio}`", '`tới ${gio}`', 1)], r'✗ F6 '),
  ('BV-KHOA-NUT-THU', [(LH, 'type="button" disabled={!duocSua} aria-pressed', 'type="button" aria-pressed', 1)], r'✗ F7 '),
  ('BV-AN-NUT-LUU', [(LH, "{duocSua && (\n        <div style={{ display: 'grid'", "{(\n        <div style={{ display: 'grid'", 1)], r'✗ F7 '),
  ('BV-CAU-CHI-NGAY-CU-THE', [(LH, 'l.ngay.some((k) => !k.nghi) ?', 'false ?', 1)], r'✗ F5b '),
  ('VS-CAU-CHI-NGAY-NGHI', [(LH, 'l.ngay.some((k) => !k.nghi) ?', 'l.ngay.length ?', 1)], r'✗ F5b '),
  ('BV-KHOA-LUU-KHI-THEM-DO', [(LH, 'disabled={!!loi || !!them}', 'disabled={!!loi}', 1)], r'✗ F11 '),
  ('BV-THEM-NGAY-KIEM', [(LH, '    if (sai) return;\n', '', 1)], r'✗ F11 '),
  ('BV-THEM-NGAY-XEP', [(LH, 'sua({ ngay: [...l.ngay, k].sort((a, b) => (a.ngay < b.ngay ? -1 : 1)) });', 'sua({ ngay: [...l.ngay, k] });', 1)], r'✗ F11 '),
  ('BV-NHAC-CHUA-LUU', [(LH, '(them || coDoi) &&', 'them &&', 1)], r'✗ F10 '),
  ('VS-LUU-LICH-CU', [(HK, 'luuLich(ds, 1)', 'luuLich(lich, macDinh)', 1)], r'✗ F10 '),
  ('VS-DOI-NGAY-MOT-HO', [(HK, 'doiNgay={doiNgay}', 'doiNgay={() => doiNgay(1)}', 1)], r'✗ F12 '),
  ('BV-NGAY-O-MAN-NHIEU-KHUNG', [(HK, '(k.ngay ? (', '(false ? (', 1)], r'✗ F13 '),
  ('VS-O-GIO-TUAN-KHONG-NOI', [(LH, '<HaiGio o={l} sua={sua}', '<HaiGio o={l} sua={() => {}}', 1)], r'✗ F14 '),
  ('VS-O-DEN-GHI-VAO-TU', [(LH, 'sua({ [t]: e.target.value })', 'sua({ tu: e.target.value })', 1)], r'✗ F14 '),
  ('VS-GIO-NGAY-GHI-VAO-TUAN', [(LH, '<HaiGio o={them} sua={suaThem}', '<HaiGio o={them} sua={sua}', 1)], r'✗ F14 '),
  ('VS-THEM-THU-MAT-THU-CU', [(LH, '[...l.thu, t].sort()', '[t]', 1)], r'✗ F14 '),
  ('BV-MAN-DUNG-LAI-SAU-LUU', [(HK, 'key={JSON.stringify([gon.ho2.id, d.lich])} ', '', 1)], r'✗ F15 '),
  ('VS-DOI-NGAY-MAT-PHAN-SUA', [(HK, 'JSON.stringify([gon.ho2.id, d.lich])', 'JSON.stringify(d)', 1)], r'✗ F15 '),
  ('BV-CAU-CHUA-DAT-GIO', [(HK, '{!lich.length && <p', '{!lich.some((k) => !k.ngay) && <p', 1)], r'✗ F13b '),
  ('BV-GAN-MAN-GON', [(HK, '{gon ? <LichHo', '{false ? <LichGon', 1)], r'✗ F8 '),
  ('BV-BO-KIEM-CHAY-BAI', [(KT, "chayBaiThat('cong_cu/thu_LICHHO2.js', MT_SACH);", "// chayBaiThat('cong_cu/thu_LICHHO2.js', MT_SACH);", 1)], r'✗ G1 '),
]


def ban_sao(thay):
  """Chép server/ + client/src/ + bài thử + bộ kiểm ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_lichho2_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  shutil.copytree(os.path.join(GOC, 'cong_cu', 'gia_lap'), os.path.join(tmp, 'cong_cu', 'gia_lap'))
  for f in CHEP:
    shutil.copyfile(os.path.join(GOC, f), os.path.join(tmp, f))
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


def chay_bai(tmp):
  r = subprocess.run(['node', os.path.join(tmp, BAI)], cwd=tmp, capture_output=True, text=True, timeout=300)
  return r.returncode, re.sub(r'\x1b\[[0-9;]*m', '', (r.stdout or '') + (r.stderr or ''))


def chay(ten, thay, mau):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    ma, ra = chay_bai(tmp)
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if not re.search(r'\d+ đạt · \d+ hỏng', ra) or 'Bài thử sập' in ra:
      return ten, 'LẠC', 'bài sập: ' + (hong[-1] if hong else ra.strip()[-160:])
    if ma == 0:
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
    ma, ra = chay_bai(tmp)
    m = re.search(r'(\d+) đạt · (\d+) hỏng', ra)
    return ma == 0 and m is not None and m.group(2) == '0', (m.group(0) if m else ra[-160:]) + ''.join(' | ' + l.strip()[:140] for l in ra.splitlines() if '✗' in l)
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
  with ThreadPoolExecutor(max_workers=4) as ex:
    kq = list(ex.map(lambda d: chay(*d), ds))
  for ten, tt, ghi in kq: print(f'{tt:5} {ten} — {ghi}')
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f'TỔNG {len(kq)} đột biến · BẮT {dem["BẮT"]} · SỐNG {dem["SỐNG"]} · HỎNG {dem["HỎNG"]} · LẠC {dem["LẠC"]}')
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
