#!/usr/bin/env python3
"""SDC-MA-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/SDC-MA-1/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG cho từng bài trước)
    python3 viec/SDC-MA-1/dot_bien.py --liet-ke      (chỉ in danh sách)

Khuôn viec/SO-DIA-CHI-1/dot_bien.py: chép server/ + client/src/ + client/dist/ + cong_cu/gia_lap/ + bài màn quầy ra thư mục tạm (BẢN CHÉP THẬT — chỉ
node_modules nối symlink; đích ghi kiểm realpath nằm trong thư mục tạm, K5), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là
HỎNG, K3), rồi chạy bài của đột biến:
  'S' = cong_cu/thu_SODIACHI1.js `--may-chu <bản sao>/server` (máy chủ, CSDL thật trên tệp tạm)
  'G' = <bản sao>/cong_cu/thu_SODIACHI1_GD.js (màn quầy — bài đọc client/src theo thư mục của chính nó)
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập / đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng server/ hay client/ thật.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SD, MV, TK = 'server/utils/soDiaChi.js', 'server/utils/maViTri.js', 'client/src/components/TheKhach.jsx'
TACH = "    const t = choViTri ? { ma: null, chu: c } : tachMaViTri(c);\n"
NUA = "    if (!choViTri && t.chu && MA_NUA_VOI.test(t.chu)) return loi('MA_VI_TRI_SAI', LOI_MA_QUAY);"

# (tên, bài 'S' | 'G', [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  ('BV-TACH-MA', 'S', [(SD, TACH, "    const t = { ma: null, chu: c };\n", 1)], r'✗ M(1|2|3) '),
  ('VS-XOA-VI-TRI-CU', 'S', [(SD, '    if (t.ma) cot.ma_vi_tri = t.ma;\n', '    if (!choViTri) cot.ma_vi_tri = t.ma;\n', 1)], r'✗ M6 '),
  ('BV-MA-NUA-VOI', 'S', [(SD, NUA, '', 1)], r'✗ M5 '),
  ('VS-NUA-TRUOC-TACH', 'S', [(SD, 'MA_NUA_VOI.test(t.chu)', 'MA_NUA_VOI.test(c)', 1)], r'✗ M(1|2|3) '),
  ('VS-NUA-HAU-2', 'S', [(MV, '{7,8}\\\\+${KY_TU}{0,3})${SAU}', '{7,8}\\\\+${KY_TU}{2,3})${SAU}', 1)], r'✗ M5 '),
  ('VS-LOI-CHUNG', 'S', [(SD, "return loi('MA_VI_TRI_SAI', LOI_MA_QUAY);", "return loi('MA_VI_TRI_SAI');", 1)], r'✗ M5 '),
  ('VS-TACH-CA-APP', 'S', [(SD, TACH, '    const t = tachMaViTri(c);\n', 1)], r'✗ (M8b|S6b) '),
  # ── vòng sửa 1 (soát lần 1): mỗi đột biến đưa ĐÚNG lỗi cũ trở lại ──
  ('VS-NUA-NOI-TRUOC', 'S', [(MV, '${KY_TU}{4,7}\\\\+', '${KY_TU}{2,7}\\\\+', 1)], r'✗ M9 '),
  ('VS-NUA-NOI-CUT', 'S', [(MV, '|${KY_TU}{7,8}\\\\+${KY_TU}{0,3})', '|${KY_TU}{4,8}\\\\+${KY_TU}{0,3})', 1)], r'✗ M9 '),
  ('VS-NUA-MOI-CONG', 'S', [(SD, 'MA_NUA_VOI.test(t.chu)', '/\\+/.test(t.chu)', 1)], r'✗ M9 '),
  ('VS-VI-TRI-LUON-HIEN', 'G', [(TK, '{sua.co_vi_tri && <div className="dc-khoa">', '{(sua.co_vi_tri || true) && <div className="dc-khoa">', 1)], r'✗ GD13e '),
  # ── vòng sửa 2 (soát lần 2): mỗi đột biến đưa ĐÚNG lỗi cũ trở lại ──
  ('VS-NUA-HAU-1', 'S', [(MV, '{4,7}\\\\+${KY_TU}{1,3}|', '{4,7}\\\\+${KY_TU}{2,3}|', 1)], r'✗ M5 '),
  ('VS-NUA-CUT-7', 'S', [(MV, '|${KY_TU}{7,8}\\\\+', '|${KY_TU}{8}\\\\+', 1)], r'✗ M5 '),
  ('VS-NUA-KHONG-TRUOC', 'S', [(MV, 'new RegExp(`${TRUOC}(?:${KY_TU}{4,7}', 'new RegExp(`(?:${KY_TU}{4,7}', 1)], r'✗ M9 '),
  ('BV-PHAY-HAI-DAU', 'S', [(SD, 'const chu = t.chu && boMaViTri(t.chu);', 'const chu = t.chu && (choViTri ? boMaViTri(t.chu) : t.chu);', 1)], r'✗ M10 '),
  ('VS-NUA-CA-APP', 'S', [(SD, 'if (!choViTri && t.chu && MA_NUA_VOI', 'if (t.chu && MA_NUA_VOI', 1)], r'✗ M8c '),
  # ── vòng sửa 4 (soát lần 3, chat soát thay — LUAT §6.5): mỗi đột biến đưa ĐÚNG lỗi cũ trở lại ──
  ('VS-SOI-TRUOC-DAI', 'S', [(SD, "    if (chu && dai(chu) > GIOI.CHU) return loi('DIA_CHI_QUA_DAI', CHU_QUA_DAI.CHU);   // độ dài báo TRƯỚC phép soi mã (soát lần 3)\n", '', 1),
                             (SD, "    cot.chu = chu || null;\n", "    if (chu && dai(chu) > GIOI.CHU) return loi('DIA_CHI_QUA_DAI', CHU_QUA_DAI.CHU);\n    cot.chu = chu || null;\n", 1)], r'✗ M11 '),
  ('VS-NUA-BO-CO-I', 'S', [(MV, ")${SAU}`, 'iu');", ")${SAU}`, 'u');", 1)], r'✗ M5 '),
  ('BV-GD-VI-TRI-SUA', 'G', [(TK, '              {sua.co_vi_tri && <div className="dc-khoa">📍 {VI_TRI_CHU}</div>}\n', '', 1)], r'✗ GD13d '),
]
BAI = {'S': 'thu_SODIACHI1.js', 'G': 'thu_SODIACHI1_GD.js'}


def ban_sao(thay):
  """Chép server/ + client/src/ + client/dist/ + cong_cu/gia_lap/ + bài màn quầy ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_sdcma1_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  shutil.copytree(os.path.join(GOC, 'client', 'dist'), os.path.join(tmp, 'client', 'dist'))
  shutil.copytree(os.path.join(GOC, 'cong_cu', 'gia_lap'), os.path.join(tmp, 'cong_cu', 'gia_lap'))
  shutil.copy(os.path.join(GOC, 'cong_cu', BAI['G']), os.path.join(tmp, 'cong_cu', BAI['G']))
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


def chay_bai(tmp, bai):
  lenh = (['node', os.path.join(GOC, 'cong_cu', BAI['S']), '--may-chu', os.path.join(tmp, 'server')] if bai == 'S'
          else ['node', os.path.join(tmp, 'cong_cu', BAI['G'])])
  r = subprocess.run(lenh, cwd=GOC, capture_output=True, text=True, timeout=400)
  return r, re.sub(r'\x1b\[\d+m', '', (r.stdout or '') + (r.stderr or ''))


TONG = r'(\d+) đạt · (\d+) hỏng'


def chay(ten, bai, thay, mau):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    r, ra = chay_bai(tmp, bai)
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if not re.search(TONG, ra):
      return ten, 'LẠC', 'bài sập (không in dòng tổng): ' + (ra.strip().splitlines()[-1][:160] if ra.strip() else '')
    if r.returncode == 0:
      return ten, 'SỐNG', 'bài xanh trọn'
    khop = [l for l in hong if re.search(mau, l)]
    return (ten, 'BẮT', khop[0][:140]) if khop else (ten, 'LẠC', f'đỏ nhưng không khớp {mau}: ' + ' | '.join(h[:60] for h in hong[:3]))
  except subprocess.TimeoutExpired:
    return ten, 'LẠC', 'quá hạn 400 s'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def doi_chung(bai):
  tmp, _ = ban_sao([])
  try:
    r, ra = chay_bai(tmp, bai)
    m = re.search(TONG, ra)
    return r.returncode == 0 and m is not None and m.group(2) == '0', (m.group(0) if m else ra[-200:])
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  if '--liet-ke' in sys.argv:
    for d in DOT_BIEN: print(f'{d[0]:28} · bài {BAI[d[1]]} · mẫu {d[3]}')
    sys.exit(0)
  ten = [a for a in sys.argv[1:] if not a.startswith('--')]
  lam = [d for d in DOT_BIEN if not ten or d[0] in ten]
  if ten and len(lam) != len(set(ten)):
    print('✗ tên lạ: ' + ', '.join(sorted(set(ten) - {d[0] for d in lam}))); sys.exit(2)
  for bai in sorted({d[1] for d in lam}):
    ok, tom = doi_chung(bai)
    print(f'ĐỐI CHỨNG {BAI[bai]} (bản sao chưa đột biến): {"xanh" if ok else "ĐỎ"} — {tom}')
    if not ok:
      print('✗ đối chứng đỏ — kết quả đột biến vô nghĩa'); sys.exit(2)
  with ThreadPoolExecutor(max_workers=4) as ex:
    kq = list(ex.map(lambda d: chay(*d), lam))
  for t, tt, ly in kq: print(f'  {tt:5} {t:28} {ly}')
  bat = sum(1 for _, tt, _ in kq if tt == 'BẮT')
  print(f'\nĐỘT BIẾN SDC-MA-1: {bat}/{len(kq)} bị bắt')
  sys.exit(0 if bat == len(kq) else 1)
