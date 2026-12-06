#!/usr/bin/env python3
"""PHA-CHE-GON-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/PHA-CHE-GON-1/dot_bien.py [tên...]             (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/PHA-CHE-GON-1/dot_bien.py --liet-ke             (chỉ in danh sách)
    python3 viec/PHA-CHE-GON-1/dot_bien.py --cay-goc <sha>       (bằng chứng ĐỎ như cổng A11: cả cây commit sha + bài thử hiện tại; --bai <file> chỉ một bài)
    python3 viec/PHA-CHE-GON-1/dot_bien.py --so-ca <sha>         (in "SỐ CA <bài>: <N>" của mọi bài đổi, chạy trên cây hiện tại)

Khuôn viec/HUONG-DAN-PHA-1/dot_bien.py: chép server/ và client/src/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (mỗi chuỗi phải
khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy `node cong_cu/thu_PHACHEGON1.js --may-chu <bản sao>/server`.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng server/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BAI = 'cong_cu/thu_PHACHEGON1.js'
PG, PC = 'client/src/pages/Kho/phaCheGon.js', 'client/src/pages/Kho/PhaChe.jsx'
CPJ, UC = 'client/src/components/CachPha.jsx', 'client/src/components/useCachPha.js'
IX, CSS = 'client/src/pages/Kho/index.jsx', 'client/src/pages/Kho/kho.css'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── Phần tính · số gửi / số đang nhập ──
  ('VS-SO-GUI-NOI-BO', [(PG, "export const soGuiCua = (m, n) => (m.me_ra ? n * m.me_ra : n);", "export const soGuiCua = (m, n) => n;", 1)], r'✗ B(2e|4e|6a|6e)'),
  ('VS-GUI-SO-0', [(PG, ".filter((x) => x.n > 0);", ".filter((x) => x.n >= 0);", 1)], r'✗ B6a'),
  # ── Tự điền khi mở ──
  ('VS-TUDIEN-LAM-TRON-XUONG', [(PG, "Math.ceil(m.can_lam / m.me_ra)", "Math.floor(m.can_lam / m.me_ra)", 1)], r'✗ B3[ab]'),
  ('VS-TUDIEN-CONG-THUC-BO', [(PG, "filter((m) => m.can_lam > 0 && m.co_cong_thuc)", "filter((m) => m.can_lam > 0)", 1)], r'✗ B3a'),
  ('VS-TUDIEN-CAN-LAM-0', [(PG, "filter((m) => m.can_lam > 0 && m.co_cong_thuc)", "filter((m) => m.can_lam >= 0 && m.co_cong_thuc)", 1)], r'✗ B3a'),
  ('BV-TU-DIEN', [(PC, "setChon(tuDien(r.mon));", "setChon({});", 1)], r'✗ B3c'),
  # ── Phân nhóm ──
  ('VS-NHOM-MUC-NOI', [(PG, "else if (!(m.dinh_muc > 0)) r.chuaLam", "else if (!(m.dinh_muc >= 0)) r.chuaLam", 1)], r'✗ B1[afh]'),
  ('VS-NHOM-NHAP-BO', [(PG, "m.can_lam > 0 || soDang(chon, m) > 0 || chon[m.san_pham_id] === '')", "m.can_lam > 0 || chon[m.san_pham_id] === '')", 1)], r'✗ B1c'),
  ('VS-NHOM-CAN-LAM-BO', [(PG, "m.can_lam > 0 || soDang(chon, m) > 0 || chon[m.san_pham_id] === '')", "soDang(chon, m) > 0 || chon[m.san_pham_id] === '')", 1)], r'✗ B1a'),
  ('VS-NHOM-DAT-0-RA', [(PG, "m.can_lam > 0 || soDang(chon, m) > 0 || chon[m.san_pham_id] === '')", "(m.can_lam > 0 && chon[m.san_pham_id] === undefined) || soDang(chon, m) > 0 || chon[m.san_pham_id] === '')", 1)], r'✗ B1e'),
  ('VS-NHOM-LY-DO-DAO', [(PG, "if (!m.co_cong_thuc) r.chuaLam.push({ m, lyDo: 'cong_thuc' });\n    else if (!(m.dinh_muc > 0)) r.chuaLam.push({ m, lyDo: 'muc' });",
                          "if (!(m.dinh_muc > 0)) r.chuaLam.push({ m, lyDo: 'muc' });\n    else if (!m.co_cong_thuc) r.chuaLam.push({ m, lyDo: 'cong_thuc' });", 1)], r'✗ B1f'),
  ('VS-NHOM-CONG-THUC-BO', [(PG, "if (!m.co_cong_thuc) r.chuaLam.push({ m, lyDo: 'cong_thuc' });\n    else if", "if (false) r.chuaLam.push({ m, lyDo: 'cong_thuc' });\n    else if", 1)], r'✗ B1[afh]'),
  ('BV-O-RONG-GIU-NHOM', [(PG, " || chon[m.san_pham_id] === '') r.canLam.push(m);", ") r.canLam.push(m);", 1)], r'✗ B1(d2|u)'),
  ('VS-O-RONG-MOI-MON', [(PG, "chon[m.san_pham_id] === '')", "chon[m.san_pham_id] === undefined)", 1)], r'✗ B1[a-z0-9]+ '),
  ('VS-XEP-TANG-DAN', [(PG, "r.canLam.sort((a, b) => b.can_lam - a.can_lam);", "r.canLam.sort((a, b) => a.can_lam - b.can_lam);", 1)], r'✗ B1[aj]'),
  ('BV-XEP', [(PG, "  r.canLam.sort((a, b) => b.can_lam - a.can_lam);\n", "", 1)], r'✗ B1[aj]'),
  # ── Thiếu nguyên liệu nào ──
  ('VS-THIEU-SIET-1', [(PG, "d.luong * sp > Number(kho.get(d.khoa)?.ton ?? 0) + SAI_SO)", "d.luong * sp > Number(kho.get(d.khoa)?.ton ?? 0) - 1)", 1)], r'✗ B2[af]'),
  ('VS-THIEU-NOI-1', [(PG, "d.luong * sp > Number(kho.get(d.khoa)?.ton ?? 0) + SAI_SO)", "d.luong * sp > Number(kho.get(d.khoa)?.ton ?? 0) + 1)", 1)], r'✗ B2[bg]'),
  ('VS-THIEU-BO-SAI-SO', [(PG, "d.luong * sp > Number(kho.get(d.khoa)?.ton ?? 0) + SAI_SO)", "d.luong * sp > Number(kho.get(d.khoa)?.ton ?? 0))", 1)], r'✗ B2g'),
  ('VS-THIEU-KHONG-NOI', [(PG, "const sp = soGuiCua(m, n);", "const sp = n;", 1)], r'✗ B2e'),
  ('BV-THIEU-LIET-KE-HET', [(PG, "m.mot_phan.filter((d) => d.luong * sp > Number(kho.get(d.khoa)?.ton ?? 0) + SAI_SO).map(", "m.mot_phan.map(", 1)], r'✗ B2[bcdef]'),
  # ── Bảng nhân ──
  ('VS-BANG-KHONG-NHAN', [(PG, "can: gon(raHien(d.luong * soPhan, k?.he_so_doi))", "can: gon(raHien(d.luong, k?.he_so_doi))", 1)], r'✗ B4[aeg]'),
  ('VS-BANG-0-KHONG-LA-1', [(PG, "const soPhan = n > 0 ? soGuiCua(m, n) : 1;", "const soPhan = soGuiCua(m, n);", 1)], r'✗ B4[bf]'),
  ('VS-BANG-0-NOI-LA-1-NOI', [(PG, "const soPhan = n > 0 ? soGuiCua(m, n) : 1;", "const soPhan = n > 0 ? soGuiCua(m, n) : (m.me_ra || 1);", 1)], r'✗ B4f'),
  ('VS-BANG-DON-VI-LUU', [(PG, "can: gon(raHien(d.luong * soPhan, k?.he_so_doi))", "can: gon(d.luong * soPhan)", 1)], r'✗ B4g'),
  ('VS-BANG-KHO-DON-VI-LUU', [(PG, "co: gon(raHien(Number(k?.ton ?? 0), k?.he_so_doi))", "co: gon(Number(k?.ton ?? 0))", 1)], r'✗ B4g'),
  ('VS-BANG-THIEU-SIET-1', [(PG, "thieu: d.luong * soPhan > Number(k?.ton ?? 0) + SAI_SO }", "thieu: d.luong * soPhan > Number(k?.ton ?? 0) - 1 }", 1)], r'✗ B4d'),
  ('VS-BANG-THIEU-NOI-1', [(PG, "thieu: d.luong * soPhan > Number(k?.ton ?? 0) + SAI_SO }", "thieu: d.luong * soPhan > Number(k?.ton ?? 0) + 1 }", 1)], r'✗ B4(c|d2)'),
  ('VS-BANG-BO-SAI-SO', [(PG, "thieu: d.luong * soPhan > Number(k?.ton ?? 0) + SAI_SO }", "thieu: d.luong * soPhan > Number(k?.ton ?? 0) }", 1)], r'✗ B4d2'),
  ('BV-BANG-THIEU', [(PG, "thieu: d.luong * soPhan > Number(k?.ton ?? 0) + SAI_SO }", "thieu: false }", 1)], r'✗ B4c'),
  ('BV-BANG-GHI-ME', [(PG, "${m.me_ghi ? ` · ${m.me_ghi}` : ''}", "", 1)], r'✗ B4e2'),
  # ── Sổ cách pha: lọc ──
  ('VS-LOC-KHONG-BO-DAU', [(PG, "const t = boDau(tu).trim();", "const t = String(tu).trim();", 1)], r'✗ B5[bcd]'),
  ('VS-LOC-TIEN-TO', [(PG, "boDau(m.ten).includes(t)", "boDau(m.ten).startsWith(t)", 1)], r'✗ B5d'),
  ('VS-LOC-KHONG-TRIM', [(PG, "const t = boDau(tu).trim();", "const t = boDau(tu);", 1)], r'✗ B5a'),
  # ── Màn · gửi phiếu, khoá nút ──
  ('VS-KHOA-BO-DANG-GUI', [(PC, "const khoa = dangGui || !gui.length ||", "const khoa = !gui.length ||", 1)], r'✗ B6f'),
  ('VS-KHOA-BO-KHONG-MON', [(PC, "const khoa = dangGui || !gui.length ||", "const khoa = dangGui ||", 1)], r'✗ B6g'),
  ('VS-KHOA-BO-O-SAI', [(PC, "|| oSai || thieu.length > 0;", "|| thieu.length > 0;", 1)], r'✗ B6h'),
  ('VS-KHOA-BO-THIEU', [(PC, "|| oSai || thieu.length > 0;", "|| oSai;", 1)], r'✗ B6[ce]|✗ B2e'),
  ('VS-GUI-SO-NOI-SAI', [(PC, "so_phan: x.so_phan }", "so_phan: x.n }", 1)], r'✗ B6e'),
  ('BV-MA-GUI', [(PC, ", ma_gui: maGui }", " }", 1)], r'✗ B6e'),
  # ── Màn · nhóm, thẻ, nút ──
  ('VS-DA-DU-MO-SAN', [(PC, 'data-nhom="da_du">', 'data-nhom="da_du" open>', 1)], r'✗ B1k'),
  ('VS-CHUA-LAM-GAP-SAN', [(PC, 'data-nhom="chua_lam" open>', 'data-nhom="chua_lam">', 1)], r'✗ B1k'),
  ('VS-VAN-LAM-DAT-0', [(PC, "onClick={() => datSo(m, '1')}", "onClick={() => datSo(m, '0')}", 1)], r'✗ B1n'),
  ('VS-NUT-MUC-AI-CUNG-THAY', [(PC, "{quanLy && <button", "{<button", 1)], r'✗ B1r'),
  ('VS-MO-TAB-DAO', [(PC, "moTab(lyDo === 'cong_thuc' ? 'sp' : 'dm')", "moTab(lyDo === 'cong_thuc' ? 'dm' : 'sp')", 1)], r'✗ B1q'),
  ('VS-LOC-NHOM-BO', [(PC, "(m) => nhom === 'tat_ca' || m.nhom_id === nhom", "(m) => true", 1)], r'✗ B1s'),
  ('BV-NUT-HOP', [(PC, "        {nutHop(m, 'Công thức & cách pha')}\n", "", 1)], r'✗ B2c'),
  ('VS-THANH-NGUOC', [(PC, "Math.round((m.dang_co / m.dinh_muc) * 100)", "Math.round((m.dinh_muc / m.dang_co) * 100)", 1)], r'✗ B2d'),
  ('VS-DANG-CO-DAO', [(PC, "Đang có {so(m.dang_co)} / Mức cần giữ {so(m.dinh_muc)}", "Đang có {so(m.dinh_muc)} / Mức cần giữ {so(m.dang_co)}", 1)], r'✗ B2a'),
  ('VS-KHO-KHONG-DO', [(PC, "{ten.length > 0\n", "{ten.length > 99\n", 1)], r'✗ B2e'),
  ('BV-KHO-HET-DO', [(PC, "          : m.toi_da === 0\n            ? <div className=\"kho-pc-kho kho-am\">Kho chưa đủ làm phần nào</div>\n            : m.toi_da > 0 &&", "          : m.toi_da > 0 &&", 1)], r'✗ B2h'),
  ('VS-NOI-KHONG-QUY-PHAN', [(PC, "{m.me_ra ? ` = ${so(soGuiCua(m, n))} phần` : ''}", "{''}", 1)], r'✗ B2b'),
  # ── Màn · hộp công thức ──
  ('VS-HOP-KHONG-BANG', [(PC, "bang={bangNhan(monHop, soDang(chon, monHop), kho)}", "bang={null}", 1)], r'✗ B4[hi]'),
  ('VS-HOP-BANG-1-PHAN', [(PC, "bang={bangNhan(monHop, soDang(chon, monHop), kho)}", "bang={bangNhan(monHop, 0, kho)}", 1)], r'✗ B4h'),
  ('VS-HOP-SAI-ID', [(PC, "cachPha.theoId(monHop.san_pham_id)", "cachPha.theoId(0)", 1)], r'✗ B4h'),
  ('VS-HOP-THIEU-BUOC-NULL', [(PC, "|| { ten: monHop.ten, buoc: [] }", "|| null", 1)], r'✗ (B4i|B4h–j)'),
  ('BV-HOP-DONG', [(PC, "dong={() => setMoId(null)}", "dong={() => {}}", 1)], r'✗ B4j'),
  # ── Màn · Sổ cách pha ──
  ('BV-SO-VAO', [(PC, "onClick={() => setSoMo(true)}", "onClick={() => setSoMo(false)}", 1)], r'✗ B5[fghij]|✗ B5e–j'),
  ('BV-SO-NUT-TEN', [(PC, ">Sổ cách pha</button>", ">Sổ</button>", 1)], r'✗ B5e'),
  ('VS-SO-CO-CHAN', [(PC, "      {hop}\n    </div>\n  );", '      <div className="kho-chan" />\n      {hop}\n    </div>\n  );', 1)], r'✗ B5[gj]'),
  ('VS-SO-MAT-SO-DA-NHAP', [(PC, "onClick={() => setSoMo(true)}", "onClick={() => { setSoMo(true); setChon({}); }}", 1)], r'✗ B5j'),
  ('BV-SO-LOC', [(PC, "locSo(cachPha.ds, tim)", "cachPha.ds", 1)], r'✗ B5h'),
  ('VS-SO-MO-SAI-MON', [(PC, "onClick={() => setMoCachPha(m)}", "onClick={() => setMoCachPha(cachPha.ds[0])}", 1)], r'✗ B5i'),
  ('BV-SO-DANH-SACH', [(UC, "return { ds, theoId:", "return { ds: [], theoId:", 1)], r'✗ B5[fh]'),
  # ── Hộp (CachPha.jsx) ──
  ('VS-HOP-CU-CHEN-BANG', [(CPJ, "{!bang && mon.dong?.length > 0 && (", "{mon.dong?.length > 0 && (", 1)], r'✗ B4l'),
  ('BV-HOP-BANG', [(CPJ, "{bang && (", "{false && (", 1)], r'✗ B4[lmn]'),
  ('BV-HOP-CHUA-CO-CACH-PHA', [(CPJ, ": <p style={{ margin: 0, color: 'var(--phu)' }}>Chưa có cách pha — thêm ở Kho › Món &amp; công thức</p>}", ": null}", 1)], r'✗ B4n'),
  ('VS-HOP-LUON-OL', [(CPJ, "{mon.buoc.length > 0\n", "{true\n", 1)], r'✗ B4n'),
  ('VS-HOP-THIEU-KHONG-DO', [(CPJ, "className={d.thieu ? 'kho-am' : ''}", 'className=""', 1)], r'✗ B4m'),
  ('VS-HOP-DO-TAT-CA', [(CPJ, "className={d.thieu ? 'kho-am' : ''}", "className=\"kho-am\"", 1)], r'✗ B4m'),
  ('BV-HOP-KHO-CO', [(CPJ, "<td>{luong(d.co)} {d.don_vi}{d.thieu ? ' — thiếu' : ''}</td>", "<td>{d.thieu ? ' — thiếu' : ''}</td>", 1)], r'✗ B4l'),
  # ── Nối vào Kho (index.jsx) ──
  ('BV-INDEX-MO-TAB', [(IX, " moTab={doiTab} quanLy={quanLy} />", " quanLy={quanLy} />", 1)], r'✗ B1t'),
  ('BV-INDEX-QUAN-LY', [(IX, " moTab={doiTab} quanLy={quanLy} />", " moTab={doiTab} />", 1)], r'✗ B1t'),
  # ── CSS ──
  ('VS-CSS-LUOI-2-COT', [(CSS, "repeat(auto-fill, minmax(min(100%, 17rem), 1fr))", "repeat(2, 1fr)", 1)], r'✗ B2f'),
  ('VS-CSS-LUOI-TRAN-DIEN-THOAI', [(CSS, "minmax(min(100%, 17rem), 1fr)", "minmax(17rem, 1fr)", 1)], r'✗ B2f'),
  ('VS-CSS-NUT-40PX', [(CSS, ".kho-pc-the .kho-nut-so { min-width: 2.75rem; min-height: 2.75rem; }", ".kho-pc-the .kho-nut-so { min-width: 2.5rem; min-height: 2.5rem; }", 1)], r'✗ B2g'),
  ('VS-CSS-NUT-THIEU-CAO', [(CSS, ".kho-pc-the .kho-nut-so { min-width: 2.75rem; min-height: 2.75rem; }", ".kho-pc-the .kho-nut-so { min-width: 2.75rem; }", 1)], r'✗ B2g'),
]


def ban_sao(thay):
  """Chép server/ + client/src/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_phachegon1_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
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
  return [f for f in ra.split() if re.match(r'^cong_cu/thu_[^/]*\.js$', f) and os.path.exists(os.path.join(GOC, f))]


def so_ca(ra):
  m = re.findall(r'(\d+) đạt · (\d+) hỏng', sach(ra))
  return int(m[-1][0]) + int(m[-1][1]) if m else None


def chay_cay_goc(sha, bai):
  """Như cổng A11: cả cây của commit `sha` (git archive, KHÔNG .git) + chép đè `bai` HIỆN TẠI, chạy `bai` trong cây đó."""
  import io, tarfile
  tmp = tempfile.mkdtemp(prefix='dotbien_phachegon1_cay_')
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
