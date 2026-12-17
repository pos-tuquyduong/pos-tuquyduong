#!/usr/bin/env python3
"""MANKHACH-2a — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/MANKHACH-2a/dot_bien.py [tên...]             (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/MANKHACH-2a/dot_bien.py --liet-ke             (chỉ in danh sách)
    python3 viec/MANKHACH-2a/dot_bien.py --cay-goc <sha>       (bằng chứng ĐỎ như cổng A11: cả cây commit sha + bài thử hiện tại; --bai <file> chỉ một bài)
    python3 viec/MANKHACH-2a/dot_bien.py --so-ca <sha>         (in "SỐ CA <bài>: <N>" của mọi bài đổi, chạy trên cây hiện tại)

Khuôn viec/MAN-KHACH-MENU-1/dot_bien.py: chép server/ và client/src/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (mỗi
chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy `node <bài> --may-chu <bản sao>/server` (mặc định cong_cu/thu_MANKHACH2a.js).
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập (thoát 2 / "Bài thử sập") hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
Không đụng server/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BAI = 'cong_cu/thu_MANKHACH2a.js'
AT = 'server/utils/anhThe.js'
DS = 'server/utils/danhSachPhat.js'
MK = 'server/utils/manKhach.js'
RT = 'server/routes/man-khach.js'
CT, TR, CSS, MC = ('client/src/pages/ManKhach/chiaTrang.js', 'client/src/pages/ManKhach/TrangRanh.jsx',
                   'client/src/pages/ManKhach/manKhach.css', 'client/src/pages/ManKhach/ManChay.jsx')
CD, JSX, API = 'client/src/pages/CaiDat/manKhachDanhSach.js', 'client/src/pages/CaiDat/ManKhach.jsx', 'client/src/utils/api.js'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── A. kho ảnh loại mk (anhThe.js) ──
  ('BV-MOI-CAP-SO', [(AT, "if (p === 'moi' && pt === 'PUT') return", "if (false) return", 1)], r'✗ A[123] '),
  ('VS-MOI-DELETE', [(AT, "p === 'moi' && pt === 'PUT'", "p === 'moi'", 1)], r'✗ A5 '),
  ('VS-MOI-KHONG-CONG-1', [(AT, "SELECT COALESCE(MAX(ma), 0) + 1 AS n", "SELECT COALESCE(MAX(ma), 0) AS n", 1)], r'✗ A[12] '),
  ('VS-TIM-KHONG-KIEM-TON-TAI', [(AT, r'''&& db.queryOne("SELECT ma AS id FROM pos_anh_the_them WHERE loai = 'mk' AND ma = ?", [Number(p)]);''', "&& { id: Number(p) };", 1)], r'✗ A5 '),
  ('BV-MA-TRA-VE', [(AT, ", ma: Number(goc.id) });", " });", 1)], r'✗ A1 '),
  ('VS-QUYEN-QUAN-LY', [(AT, "checkPermission('chi_chu_quan')", "checkPermission('manage_settings')", 1)], r'✗ (Q1|Q3) '),
  ('VS-MO-CONG', [(AT, "const chuQuan = [authenticate, checkPermission('chi_chu_quan')];", "const chuQuan = [];", 1)], r'✗ (Q1|Q3) '),
  ('BV-GAN-ANH', [(RT, "anhThe.gan(router, 'mk', { db: { queryOne, run }, loiGhi });", ";", 1)], r'✗ A1 '),
  # ── L. link video → mã ──
  ('BV-LOAI-VIDEO', [(DS, "const LOAI_PHAT = ['anh', 'video'];", "const LOAI_PHAT = ['anh'];", 1)], r'✗ L1 '),
  ('BV-MA-YT-WATCH', [(DS, "else if (u.pathname === '/watch') ma = u.searchParams.get('v');", "else if (false) ma = u.searchParams.get('v');", 1)], r'✗ L1 '),
  ('VS-MA-YT-YOUTU-BE', [(DS, "if (u.hostname === 'youtu.be') ma = u.pathname.split('/')[1];", "if (false) ma = u.pathname.split('/')[1];", 1)], r'✗ L1 '),
  ('VS-MA-YT-SHORTS', [(DS, "(?:shorts|embed|live)", "(?:embed|live)", 1)], r'✗ L1 '),
  ('VS-MA-YT-EMBED', [(DS, "(?:shorts|embed|live)", "(?:shorts|live)", 1)], r'✗ L1 '),
  ('VS-MA-YT-LIVE', [(DS, "(?:shorts|embed|live)", "(?:shorts|embed)", 1)], r'✗ L1 '),
  ('VS-MA-DO-DAI', [(DS, "const MA_VIDEO = /^(?!videoseries$)[A-Za-z0-9_-]{11}$/;", "const MA_VIDEO = /^(?!videoseries$)[A-Za-z0-9_-]{5,}$/;", 1)], r'✗ L3 '),
  ('VS-MA-CHO-KY-TU-LA', [(DS, "const MA_VIDEO = /^(?!videoseries$)[A-Za-z0-9_-]{11}$/;", "const MA_VIDEO = /^[^/&?]{11}$/;", 1)], r'✗ L3 '),
  ('VS-MA-GIU-CHO', [(DS, "(?!videoseries$)", "", 1)], r'✗ L3 '),
  ('VS-LINK-THO', [(DS, "const href = linkYoutube(link.trim());", "const href = link.trim();", 1)], r'✗ L3 '),
  ('BV-KIEM-VIDEO-BAT-RONG', [(DS, "return t.bat ? 'Mục video đang bật phải có link YouTube' : null;", "return null;", 1)], r'✗ L3 '),
  ('VS-VIDEO-TAT-LINK-SAI-LOT', [(DS, "return maYoutube(t.link) ? null :", "return !t.bat || maYoutube(t.link) ? null :", 1)], r'✗ L6 '),
  ('BV-KIEM-LINK-VIDEO', [(DS, "return maYoutube(t.link) ? null :", "return true ? null :", 1)], r'✗ L[36] '),
  # ── D. luật mục ảnh ──
  ('BV-KIEM-ANH-BAT', [(DS, "if (t.bat && t.ma === undefined) return", "if (false) return", 1)], r'✗ D6 '),
  ('VS-MA-ANH-SO-LE', [(DS, "if (t.ma !== undefined && !laSoDuong(t.ma)) return", "if (false) return", 1)], r'✗ D6 '),
  ('VS-MA-ANH-0', [(DS, "Number.isInteger(n) && n >= 1;", "Number.isInteger(n) && n >= 0;", 1)], r'✗ D6 '),
  ('VS-BO-NEO-DAU', [(DS, "new RegExp(`^${GOC_ANH}", "new RegExp(`${GOC_ANH}", 1)], r'✗ D6 '),
  ('VS-BO-NEO-CUOI', [(DS, "{${DO_DAI_PHIEN_BAN}}$`)", "{${DO_DAI_PHIEN_BAN}}`)", 1)], r'✗ D6 '),
  ('VS-DUONG-ANH-SO-KHAC', [(DS, "/anh/${t.ma}/[0-9a-f]", r"/anh/\\d+/[0-9a-f]", 1)], r'✗ D6 '),
  ('BV-TRUNG-ANH', [(MK, "if (anhDaDung.has(t.ma)) return", "if (false) return", 1)], r'✗ D7 '),
  ('VS-TRAN-GOP-32', [(MK, "ds.length - soPhat > TOI_DA_TRANG", "ds.length > TOI_DA_TRANG", 1)], r'✗ D3 '),
  ('BV-TRAN-MUC', [(MK, "if (soPhat > TOI_DA_MUC_PHAT) return", "if (false) return", 1)], r'✗ D4 '),
  ('VS-TRAN-MUC-19', [(MK, "if (soPhat > TOI_DA_MUC_PHAT) return", "if (soPhat >= TOI_DA_MUC_PHAT) return", 1)], r'✗ D3 '),
  ('VS-TRAN-CU-13', [(MK, "ds.length - soPhat > TOI_DA_TRANG", "ds.length - soPhat > TOI_DA_TRANG + 1", 1)], r'✗ D4 '),
  ('VS-KIEM-MUC-BO-QUA-VIDEO', [(MK, "const loiPhat = LOAI_PHAT.includes(t.loai) ? kiemMuc(t) : null;", "const loiPhat = t.loai === 'anh' ? kiemMuc(t) : null;", 1)], r'✗ L3 '),
  ('BV-KIEM-MUC', [(MK, "const loiPhat = LOAI_PHAT.includes(t.loai) ? kiemMuc(t) : null;", "const loiPhat = null;", 1)], r'✗ (L3|D6) '),
  # ── N. nội dung màn khách trả ──
  ('VS-MUC-VE-CUOI', [(MK, "const trang = ds.filter((t) => t.bat).flatMap((t) => {", "const trang = [...ds.filter((t) => t.bat && !LOAI_PHAT.includes(t.loai)), ...ds.filter((t) => t.bat && LOAI_PHAT.includes(t.loai))].flatMap((t) => {", 1)], r'✗ D1 '),
  ('VS-TAT-VAN-PHAT', [(MK, "const trang = ds.filter((t) => t.bat).flatMap((t) => {", "const trang = ds.flatMap((t) => {", 1)], r'✗ D1 '),
  ('BV-BO-QUA-ANH-MAT', [(MK, "return anhCua.get(t.ma) ? [{ loai: 'anh', giay: t.giay, anh: anhCua.get(t.ma) }] : [];", "return [{ loai: 'anh', giay: t.giay, anh: anhCua.get(t.ma) }];", 1)], r'✗ N[12] '),
  ('BV-BO-QUA-VIDEO-HONG', [(MK, "return maYoutube(t.link) ? [{ loai: 'video'", "return true ? [{ loai: 'video'", 1)], r'✗ N4 '),
  ('VS-VIDEO-TRA-LINK', [(MK, "video: maYoutube(t.link) }]", "video: t.link }]", 1)], r'✗ L[12] '),
  ('VS-SO-GIAY', [(MK, "{ loai: 'anh', giay: t.giay,", "{ loai: 'anh', giay: 10,", 1)], r'✗ D2 '),
  ('VS-ANH-DUONG-CU', [(MK, "[{ loai: 'anh', giay: t.giay, anh: anhCua.get(t.ma) }] : [];", "[{ loai: 'anh', giay: t.giay, anh: t.anh }] : [];", 1)], r'✗ D2b '),
  # ── U / V. màn khách ──
  ('BV-CHIA-ANH', [(CT, "else if (t.loai === 'anh' && DUONG_ANH.test(t.anh || '')) ra.push(t);", "else if (false) ra.push(t);", 1)], r'✗ U[12] '),
  ('BV-CHIA-VIDEO', [(CT, "else if (t.loai === 'video' && MA_VIDEO.test(t.video || '')) ra.push(t);", "else if (false) ra.push(t);", 1)], r'✗ U[12] '),
  ('VS-ANH-NGOAI', [(CT, r"const DUONG_ANH = /^\/api\/pos\/man-khach\/muc\/anh\/\d+\/[0-9a-f]+$/;", "const DUONG_ANH = /^.+$/;", 1)], r'✗ U4 '),
  ('VS-VIDEO-LINK-THO', [(CT, "const MA_VIDEO = /^(?!videoseries$)[A-Za-z0-9_-]{11}$/;", "const MA_VIDEO = /^.+$/;", 1)], r'✗ U4 '),
  ('BV-MUTE', [(TR, "&mute=1", "", 1)], r'✗ V4 '),
  ('VS-MUTE-0', [(TR, "mute=1", "mute=0", 1)], r'✗ V4 '),
  ('BV-AUTOPLAY', [(TR, "?autoplay=1&", "?", 1)], r'✗ V4 '),
  ('VS-HOST-YOUTUBE', [(TR, "https://www.youtube-nocookie.com/embed/", "https://www.youtube.com/embed/", 1)], r'✗ V3 '),
  ('VS-IFRAME-LINK-THO', [(TR, "src={duongVideo(cur.video)}", "src={cur.video}", 1)], r'✗ V3 '),
  ('BV-SANDBOX', [(TR, ' sandbox="allow-scripts allow-same-origin allow-presentation"', "", 1)], r'✗ V5 '),
  ('VS-FULLSCREEN', [(TR, 'allow="autoplay; encrypted-media"', 'allow="autoplay; encrypted-media; fullscreen"', 1)], r'✗ V5 '),
  ('BV-PHU-CLASS', [(TR, "? 'mk-trang mk-trang-phu'", "? 'mk-trang'", 1)], r'✗ V1 '),
  ('BV-ANH-IMG', [(TR, ' src={anh}', "", 1)], r'✗ V1 '),
  ('VS-ANH-OBJECT-FIT', [(CSS, "width: 100%; object-fit: contain;", "width: 100%; object-fit: cover;", 1)], r'✗ V2 '),
  ('BV-CSS-PHU', [(CSS, ".mk-trang-phu { padding: 0; gap: 0; align-items: center; justify-content: center; }\n", "", 1)], r'✗ S2 '),
  ('VS-16-9', [(CSS, "aspect-ratio: 16 / 9;", "aspect-ratio: 4 / 3;", 1)], r'✗ S2 '),
  ('VS-RANH-LUC-THU', [(MC, "{(!tt || tt.che_do === 'ranh') && <TrangRanh nd={nd} />}", "<TrangRanh nd={nd} />", 1)], r'✗ T2 '),
  # ── C. thẻ Cài đặt › Màn khách ──
  ('BV-LAMSACH-ANH', [(CD, "...(t.ma != null ? { ma: Number(t.ma) } : {}), ", "", 1)], r'✗ C1 '),
  ('BV-LAMSACH-VIDEO', [(CD, "if (t.loai === 'video') return { ...g, link: String(t.link ?? '').trim() };", "if (t.loai === 'video') return g;", 1)], r'✗ C1 '),
  ('VS-LAMSACH-KHONG-CAT', [(CD, "link: String(t.link ?? '').trim() };", "link: t.link };", 1)], r'✗ C1 '),
  ('VS-KIEM-LINK-RONG', [(CD, "if (link ? !maYoutube(link) : t.bat)", "if (link ? !maYoutube(link) : false)", 1)], r'✗ C3 '),
  ('VS-KIEM-ANH', [(CD, "else if (t.loai === 'anh' && t.bat && !(Number(t.ma) >= 1))", "else if (false)", 1)], r'✗ C3 '),
  ('VS-XOA-ANH-CON-DUNG', [(CD, "filter((m) => !con.has(m))", "filter(() => true)", 1)], r'✗ C[45] '),
  ('BV-XOA-ANH', [(CD, "return [...maAnh(truoc)].filter((m) => !con.has(m));", "return [];", 1)], r'✗ C4 '),
  ('VS-MA-YT-CLIENT', [(CD, "const MA_VIDEO = /^(?!videoseries$)[A-Za-z0-9_-]{11}$/;", "const MA_VIDEO = /^(?!videoseries$)[A-Za-z0-9_-]{5,}$/;", 1)], r'✗ C3b '),
  ('VS-TEN-MIEN-CLIENT', [(CD, " || !TEN_MIEN_YOUTUBE.includes(u.hostname)", "", 1)], r'✗ C3b '),
  ('BV-LUU-LAMSACH', [(JSX, "JSON.stringify(lamSach(trang))", "JSON.stringify(trang)", 1)], r'✗ C6 '),
  ('VS-KIEM-MUC-QUAY', [(JSX, "const l = { ...kiemGiay(trang), ...kiemMuc(trang) };", "const l = { ...kiemGiay(trang) };", 1)], r'✗ C6 '),
  ('VS-KHONG-XOA-ANH', [(JSX, "const bo = maAnhBiXoa(daLuu.current, trang);", "const bo = [];", 1)], r'✗ C6 '),
  ('VS-NUOT-LOI', [(JSX, "const kq = await Promise.allSettled(bo.map((ma) => anhTheApi.xoa('mk', ma)));", "await Promise.all(bo.map((ma) => anhTheApi.xoa('mk', ma).catch(() => {}))); const kq = [];", 1)], r'✗ C8 '),
  ('BV-NUT-ANH', [(JSX, 'accept="image/*"', "", 2)], r'✗ C7 '),
  ('VS-TAI-DUONG-KHAC', [(JSX, "anhTheApi.tai('mk', i === undefined || trang[i].ma == null ? 'moi' : trang[i].ma, tep, true)", "anhTheApi.tai('mk', trang.length, tep, true)", 1)], r'✗ C7 '),
  ('VS-MA-GIU-CHO-CLIENT', [(CD, "(?!videoseries$)", "", 1)], r'✗ C3b '),
  ('VS-MA-GIU-CHO-MAN', [(CT, "(?!videoseries$)", "", 1)], r'✗ U4 '),
  ('VS-DOI-ANH-KHONG-MOI', [(JSX, "i === undefined || trang[i].ma == null ? 'moi' : trang[i].ma", "i === undefined ? 'moi' : trang[i].ma", 1)], r'✗ C10 '),
  ('VS-NUT-XEP-KHONG-KHOA', [(JSX, 'onClick={() => doi(i, -1)} disabled={dangTaiAnh} aria-label="Lên">', 'onClick={() => doi(i, -1)} aria-label="Lên">', 1)], r'✗ C10 '),
  ('VS-GHI-ANH-THEO-CHI-SO-CU', [(JSX, "j === i ? { ...t, ma: r.ma, anh: r.anh } : t", "j === i ? { ...t, anh: r.anh } : t", 1)], r'✗ C10 '),
  ('VS-QUAN-LY-THAY-NUT-ANH', [(JSX, "{t.loai === 'anh' && laChu && (", "{t.loai === 'anh' && (", 1)], r'✗ C10 '),
  ('VS-QUAN-LY-NUT-THEM-ANH', [(JSX, "{laChu && (\n          <label", "{(\n          <label", 1)], r'✗ C10 '),
  ('VS-QUAN-LY-XOA-ANH-KHO', [(JSX, "if (bo.length && laChu)", "if (bo.length)", 1)], r'✗ C10 '),
  ('BV-BO-LAC-CHU', [(JSX, "const laChu = user?.role === 'owner';", "const laChu = true;", 1)], r'✗ C10 '),
  ('BV-NAP-LAI-DA-LUU', [(JSX, "daLuu.current = trangMoi;", "", 1)], r'✗ C11 '),
  ('VS-XOA-ANH-TRUOC-KHI-LUU', [(JSX, "await api.put('/settings'", "await Promise.allSettled(bo.map((ma) => anhTheApi.xoa('mk', ma))); await api.put('/settings'", 1)], r'✗ C11 '),
  ('VS-XOA-ANH-BO-LOC-404', [(JSX, " && r.reason?.status !== 404", "", 1)], r'✗ C11 '),
  ('BV-DUONG-MK', [(API, "mk: (ma) => `/man-khach/muc/${ma}/anh` }", "mk: (ma) => `/man-khach/${ma}/anh` }", 1)], r'✗ C9 '),
  ('VS-TAI-MAC-DINH', [(API, "giuKhung = false", "giuKhung = true", 1)], r'✗ C9 '),
]


def ban_sao(thay):
  """Chép server/ + client/src/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_mankhach2a_')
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
  tmp = tempfile.mkdtemp(prefix='dotbien_mankhach2a_cay_')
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
