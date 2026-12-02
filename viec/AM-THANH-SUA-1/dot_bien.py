#!/usr/bin/env python3
"""AM-THANH-SUA-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/AM-THANH-SUA-1/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG — bản chưa đột biến — trước)
    python3 viec/AM-THANH-SUA-1/dot_bien.py --liet-ke
    python3 viec/AM-THANH-SUA-1/dot_bien.py --goc <sha>   (bằng chứng ĐỎ: chép server/ + client/src/ của commit <sha> + bài thử HIỆN TẠI, chạy)

Khuôn viec/AM-THANH-1/dot_bien.py: chép server/ và client/src/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (mỗi chuỗi
phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy bài thử bằng `--may-chu <bản sao>/server`. Mỗi đột biến chạy bài RIÊNG của nó:
thu_AMTHANHSUA1.js (quầy + hàm máy chủ + cấu trúc) hoặc thu_AMTHANH1.js (đường HTTP thật 413 / 400 — cần kho tạm).
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập (thoát 2 / "Bài thử sập") hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
Không đụng server/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BM = 'cong_cu/thu_AMTHANHSUA1.js'   # bài mới
BC = 'cong_cu/thu_AMTHANH1.js'      # bài cũ (đường HTTP thật)
RT, U, AM = 'server/routes/am-thanh.js', 'server/utils/amThanh.js', 'client/src/pages/CaiDat/AmThanh.jsx'

# (tên, bài, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── Quầy: câu nặng-quá ──
  ('VS-nang-qua-dung-cau-dai', BM, [(AM, '(kichThuoc > gioiHan.byte ? loiQuaLon(kichThuoc, gioiHan) : \'\')', '(kichThuoc > gioiHan.byte ? loiQuaDai(gioiHan) : \'\')', 1)], r'✗ A[2-5] '),
  ('VS-lam-tron-xuong', BM, [(AM, 'Math.ceil(kichThuoc / 1024)', 'Math.floor(kichThuoc / 1024)', 1)], r'✗ A(5|6|7) '),
  ('VS-lam-tron-gan-nhat', BM, [(AM, 'Math.ceil(kichThuoc / 1024)', 'Math.round(kichThuoc / 1024)', 1)], r'✗ A[67] '),
  ('BV-bo-so-KB-cua-tep', BM, [(AM, 'Tệp nặng ${Math.ceil(kichThuoc / 1024)} KB, tối đa', 'Tệp nặng quá, tối đa', 1)], r'✗ A[2567] '),
  ('VS-bo-so-KB-gioi-han-cung-100', BM, [(AM, 'tối đa ${gioiHan.byte / 1024} KB', 'tối đa 100 KB', 1)], r'✗ A8 '),
  ('BV-bo-cach-sua-mp3', BM, [(AM, ' — tệp .wav thường nặng, hãy dùng .mp3 hoặc .m4a (ghi âm trên iPhone ra .m4a là vừa)', '', 1)], r'✗ A3 '),
  ('VS-nang-qua-noi-ve-giay', BM, [(AM, 'KB — tệp .wav thường nặng', 'KB, dưới 5 giây — tệp .wav thường nặng', 1)], r'✗ A4 '),
  ('VS-biet-byte-lech-ge', BM, [(AM, 'kichThuoc > gioiHan.byte ?', 'kichThuoc >= gioiHan.byte ?', 1)], r'✗ B5 '),
  ('BV-bo-kiem-byte', BM, [(AM, '  const nang = kiemByte(kichThuoc, gioiHan);\n  if (nang) return nang;\n', '', 1)], r'✗ A(2|5|9|10) '),
  ('VS-byte-sau-thoi-luong', BM, [(AM, '  const nang = kiemByte(kichThuoc, gioiHan);\n  if (nang) return nang;\n  if (!Number.isFinite(thoiLuongMs)) return', '  if (!Number.isFinite(thoiLuongMs)) return', 1),
                                  (AM, "  if (thoiLuongMs > gioiHan.thoi_luong_ms) return loiQuaDai(gioiHan);\n  return '';", "  if (thoiLuongMs > gioiHan.thoi_luong_ms) return loiQuaDai(gioiHan);\n  return kiemByte(kichThuoc, gioiHan);", 1)], r'✗ A(9|10) '),
  # ── Quầy: câu dài-quá ──
  ('VS-dai-qua-bien-thoi-luong-ge', BM, [(AM, 'thoiLuongMs > gioiHan.thoi_luong_ms) return loiQuaDai', 'thoiLuongMs >= gioiHan.thoi_luong_ms) return loiQuaDai', 1)], r'✗ B5 '),
  ('BV-bo-kiem-thoi-luong', BM, [(AM, "  if (thoiLuongMs > gioiHan.thoi_luong_ms) return loiQuaDai(gioiHan);\n", '', 1)], r'✗ B[13] '),
  ('VS-dai-qua-so-giay-cung-5', BM, [(AM, 'dưới ${gioiHan.thoi_luong_ms / 1000 - 1} giây', 'dưới 5 giây', 1)], r'✗ B3 '),
  ('VS-dai-qua-nhac-KB', BM, [(AM, 'giây rồi tải lại`;   // máy nhận', 'giây rồi tải lại (tối đa ${gioiHan.byte / 1024} KB, dùng .mp3)`;   // máy nhận', 1)], r'✗ B2 '),
  ('VS-dai-qua-lech-may-chu', BM, [(AM, 'cắt còn dưới ${gioiHan.thoi_luong_ms / 1000 - 1} giây', 'cắt còn dưới ${gioiHan.thoi_luong_ms / 1000} giây', 1)], r'✗ (B[13]|C5) '),
  ('BV-bo-kiem-NaN', BM, [(AM, 'if (!Number.isFinite(thoiLuongMs))', 'if (false)', 1)], r'✗ B7 '),
  # ── Quầy: một đường dựng câu ──
  ('VS-chonTep-bo-kiemByte-dung-cau-rieng', BM, [(AM, "      const nang = kiemByte(tep.size, du.gioi_han);   // byte trước: tệp vượt dung lượng thì không đọc vào bộ nhớ\n      if (nang) { baoLoi(nang); return; }\n",
                                                  "      if (tep.size > du.gioi_han.byte) { baoLoi('Tiếng dài quá — cắt còn dưới 5 giây rồi tải lại'); return; }\n", 1)], r'✗ D[15] '),
  ('VS-chonTep-bo-kiemByte-ca-hai', BM, [(AM, "      const nang = kiemByte(tep.size, du.gioi_han);   // byte trước: tệp vượt dung lượng thì không đọc vào bộ nhớ\n      if (nang) { baoLoi(nang); return; }\n", '', 1)], r'✗ D5 '),
  ('VS-chonTep-doc-tep-truoc-kiem-byte', BM, [(AM, "      const nang = kiemByte(tep.size, du.gioi_han);   // byte trước: tệp vượt dung lượng thì không đọc vào bộ nhớ\n      if (nang) { baoLoi(nang); return; }\n      const ms = await docThoiLuong(await tep.arrayBuffer());\n",
                                             "      const bo = await tep.arrayBuffer();\n      const nang = kiemByte(tep.size, du.gioi_han);\n      if (nang) { baoLoi(nang); return; }\n      const ms = await docThoiLuong(bo);\n", 1)], r'✗ D5b '),
  ('VS-kiemTep-viet-lai-vi-tu-byte', BM, [(AM, '  const nang = kiemByte(kichThuoc, gioiHan);\n  if (nang) return nang;\n', '  if (kichThuoc > gioiHan.byte) return loiQuaLon(kichThuoc, gioiHan);\n', 1)], r'✗ D6 '),
  # ── Máy chủ: câu và chỗ dùng ──
  ('VS-may-chu-413-dung-cau-dai', BC, [(RT, "'AM_THANH_QUA_LON', loiQuaLon())", "'AM_THANH_QUA_LON', loiQuaDai())", 1)], r'✗ A7 '),
  ('VS-may-chu-400-dung-cau-nang', BC, [(RT, "'AM_THANH_QUA_DAI', loiQuaDai())", "'AM_THANH_QUA_DAI', loiQuaLon())", 1)], r'✗ A17 '),
  ('VS-may-chu-413-mat-cach-sua-mp3', BM, [(U, ' — hãy dùng .mp3 hoặc .m4a`', '`', 1)], r'✗ C2 '),
  ('VS-may-chu-413-bo-so-KB', BM, [(U, 'Tệp nặng quá, tối đa ${GIOI_HAN_AM_THANH / 1024} KB —', 'Tệp nặng quá —', 1)], r'✗ C2 '),
  ('VS-may-chu-413-noi-ve-giay', BM, [(U, 'KB — hãy dùng .mp3 hoặc .m4a`', 'KB, dưới ${GIAY_DE_CAT} giây — hãy dùng .mp3 hoặc .m4a`', 1)], r'✗ C[23] '),
  ('VS-may-chu-dai-qua-so-giay-lech', BM, [(U, 'const GIAY_DE_CAT = THOI_LUONG_TOI_DA_MS / 1000 - 1;', 'const GIAY_DE_CAT = THOI_LUONG_TOI_DA_MS / 1000;', 1)], r'✗ C[45] '),
  ('VS-may-chu-route-chep-cau-rieng', BM, [(RT, "'AM_THANH_QUA_DAI', loiQuaDai())", "'AM_THANH_QUA_DAI', 'Tiếng dài quá — cắt còn dưới 5 giây rồi tải lại')", 1)], r'✗ D[24] '),
]


def ban_sao(thay, goc_sha=None):
  """Chép server/ + client/src/ (bản hiện tại, hoặc của commit goc_sha) ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_amthanhsua1_')
  if goc_sha:
    ra = subprocess.run(['git', 'archive', goc_sha, 'server', 'client/src'], cwd=GOC, capture_output=True, check=True).stdout
    subprocess.run(['tar', '-x', '-C', tmp], input=ra, check=True)
  else:
    shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
    shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
  os.makedirs(os.path.join(tmp, 'client'), exist_ok=True)
  if not os.path.exists(os.path.join(tmp, 'client', 'node_modules')):
    os.symlink(os.path.join(GOC, 'client', 'node_modules'), os.path.join(tmp, 'client', 'node_modules'))   # esbuild dựng giao diện
  for f, goc, moi, n in thay:
    p = os.path.join(tmp, f)
    if not os.path.realpath(p).startswith(os.path.realpath(tmp) + os.sep):
      return tmp, f'{f}: đích ghi nằm NGOÀI thư mục tạm'   # K5
    s = open(p, encoding='utf-8').read()
    if s.count(goc) != n:
      return tmp, f'{f}: khớp {s.count(goc)} lần, cần {n}'
    open(p, 'w', encoding='utf-8').write(s.replace(goc, moi))
  return tmp, None


def lenh(bai, tmp):
  return ['node', os.path.join(GOC, bai), '--may-chu', os.path.join(tmp, 'server')]


def sach(ra):
  return re.sub(r'\x1b\[[0-9;]*m', '', ra)


def chay(ten, bai, thay, mau):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    r = subprocess.run(lenh(bai, tmp), cwd=GOC, capture_output=True, text=True, timeout=300)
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
  """Đối chứng: bản chưa đột biến phải XANH ở cả hai bài."""
  tong = []
  for bai in (BM, BC):
    tmp, _ = ban_sao([])
    try:
      r = subprocess.run(lenh(bai, tmp), cwd=GOC, capture_output=True, text=True, timeout=300)
      ra = sach((r.stdout or '') + (r.stderr or ''))
      m = re.search(r'(\d+) đạt · (\d+) hỏng', ra)
      tong.append((bai, r.returncode == 0 and m is not None and m.group(2) == '0', m.group(0) if m else ra[-200:]))
    finally:
      shutil.rmtree(tmp, ignore_errors=True)
  return tong


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  if '--goc' in sys.argv:
    sha = sys.argv[sys.argv.index('--goc') + 1]
    for bai in (BM, BC):
      tmp, loi = ban_sao([], sha)
      try:
        r = subprocess.run(lenh(bai, tmp), cwd=GOC, capture_output=True, text=True, timeout=300)
        ra = sach((r.stdout or '') + (r.stderr or ''))
        print(f'═ {bai} trên cây {sha}:')
        for l in ra.splitlines():
          if '✗' in l or re.search(r'\d+ đạt · \d+ hỏng', l): print(l.rstrip()[:200])
        print(f'THOÁT {r.returncode}')
      finally:
        shutil.rmtree(tmp, ignore_errors=True)
    sys.exit(0)
  chon = [a for a in sys.argv[1:] if not a.startswith('--')]
  if '--liet-ke' in sys.argv:
    for t, *_ in DOT_BIEN: print(t)
    sys.exit(0)
  ds = [d for d in DOT_BIEN if not chon or d[0] in chon]
  if chon and len(ds) != len(chon):
    sys.exit('tên không có trong danh sách: ' + ', '.join(set(chon) - {d[0] for d in ds}))
  dc = doi_chung()
  for bai, ok, dong in dc:
    print(f'ĐỐI CHỨNG {bai} (bản chưa đột biến): {"XANH" if ok else "ĐỎ"} · {dong}')
  if not all(ok for _, ok, _ in dc):
    sys.exit('đối chứng đỏ — không chạy đột biến (K3)')
  with ThreadPoolExecutor(max_workers=4) as ex:
    kq = list(ex.map(lambda d: chay(*d), ds))
  for ten, tt, ghi in kq: print(f'{tt:5} {ten} — {ghi}')
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f"TỔNG: {len(kq)} đột biến · BẮT {dem['BẮT']} · SỐNG {dem['SỐNG']} · HỎNG {dem['HỎNG']} · LẠC {dem['LẠC']}")
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
