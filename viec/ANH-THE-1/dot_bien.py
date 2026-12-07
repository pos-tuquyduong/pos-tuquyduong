#!/usr/bin/env python3
"""ANH-THE-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/ANH-THE-1/dot_bien.py [tên...]             (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/ANH-THE-1/dot_bien.py --liet-ke             (chỉ in danh sách)
    python3 viec/ANH-THE-1/dot_bien.py --cay-goc <sha>       (bằng chứng ĐỎ như cổng A11: cả cây commit sha + bài thử hiện tại; --bai <file> chỉ một bài)
    python3 viec/ANH-THE-1/dot_bien.py --so-ca <sha>         (in "SỐ CA <bài>: <N>" của mọi bài đổi, chạy trên cây hiện tại)

Khuôn viec/NHU-CAU-1/dot_bien.py: chép server/ và client/src/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (mỗi chuỗi phải
khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy `node cong_cu/thu_ANHTHE1.js --may-chu <bản sao>/server` (màn đọc <bản sao>/client/src).
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng server/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BAI = 'cong_cu/thu_ANHTHE1.js'
U, MG, BK = 'server/utils/anhThe.js', 'server/nang_cap/071_anh_the.js', 'server/routes/backup.js'
GN, GC, TI, P = 'server/routes/goi-nap.js', 'server/routes/gift-card.js', 'server/routes/tiers.js', 'server/routes/products.js'
AM, API, BH = 'client/src/pages/BanHang/AnhMon.jsx', 'client/src/utils/api.js', 'client/src/pages/BanHang/BanHangMoi.jsx'
CGN, CGC, CHT = 'client/src/pages/CaiDat/GoiNap.jsx', 'client/src/pages/CaiDat/GiftCard.jsx', 'client/src/pages/CaiDat/HangThe.jsx'
KDM = 'client/src/pages/Kho/DanhSachMon.jsx'
PUT_SQL = "ON CONFLICT(loai, ma) DO UPDATE SET kieu = excluded.kieu, du_lieu = excluded.du_lieu, co = excluded.co, phien_ban = excluded.phien_ban, sua_luc = excluded.sua_luc"
DOC_SQL = "'SELECT kieu, du_lieu FROM pos_anh_the WHERE loai = ? AND ma = ? AND phien_ban = ?', [loai, Number(id), phienBan]"

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── Máy chủ · utils/anhThe.js ──
  ('BV-CONG-CHU-QUAN', [(U, "[authenticate, checkPermission('chi_chu_quan')]", "[authenticate]", 1)], r'✗ A2j '),
  ('VS-CONG-QUYEN-KHAC', [(U, "checkPermission('chi_chu_quan')", "checkPermission('manage_settings')", 1)], r'✗ A2j '),
  ('BV-KIEU-THAT', [(U, "Buffer.isBuffer(req.body) ? loaiAnh(req.body) : null", "Buffer.isBuffer(req.body) ? 'image/png' : null", 1)], r'✗ A2h '),
  ('VS-KIEU-THEO-KHAI', [(U, "Buffer.isBuffer(req.body) ? loaiAnh(req.body) : null", "Buffer.isBuffer(req.body) ? (req.headers['content-type'] || null) : null", 1)], r'✗ A2c '),
  ('VS-TRAN-NOI', [(U, "limit: GIOI_HAN_ANH })", "limit: GIOI_HAN_ANH + 1 })", 1)], r'✗ A2l '),
  ('VS-TRAN-SIET', [(U, "limit: GIOI_HAN_ANH })", "limit: GIOI_HAN_ANH - 1 })", 1)], r'✗ A2l '),
  ('BV-413', [(U, "if (e.type === 'entity.too.large') return res.status(413)", "if (false) return res.status(413)", 1)], r'✗ A2l '),
  ('BV-PHIEN-BAN-DOC', [(U, DOC_SQL, "'SELECT kieu, du_lieu FROM pos_anh_the WHERE loai = ? AND ma = ?', [loai, Number(id)]", 1)], r'✗ A2d '),
  ('VS-PHIEN-BAN-TIEN-TO', [(U, DOC_SQL, "\"SELECT kieu, du_lieu FROM pos_anh_the WHERE loai = ? AND ma = ? AND phien_ban LIKE ? || '%'\", [loai, Number(id), phienBan]", 1)], r'✗ A2d '),
  ('BV-LOAI-DOC', [(U, DOC_SQL, "'SELECT kieu, du_lieu FROM pos_anh_the WHERE ma = ? AND phien_ban = ?', [Number(id), phienBan]", 1)], r'✗ A2f '),
  ('BV-HEX-DOC', [(U, " || !/^[0-9a-f]+$/.test(phienBan)", "", 1)], r'✗ A2e '),
  ('BV-KHONG-THAY-GHI', [(U, "if (!goc) return khongThay(res);\n      const phienBan", "const phienBan", 1)], r'✗ A2n '),
  ('BV-KHONG-THAY-XOA', [(U, "if (!goc) return khongThay(res);\n      await db.run('DELETE", "await db.run('DELETE", 1)], r'✗ A2n '),
  ('VS-PHIEN-BAN-THEO-CO', [(U, ".update(req.body).digest", ".update(String(req.body.length)).digest", 1)], r'✗ A2b '),
  ('BV-GHI-DE', [(U, PUT_SQL, "ON CONFLICT(loai, ma) DO NOTHING", 1)], r'✗ A2h '),
  ('VS-LUU-LOAI-SAI', [(U, "[loai, Number(goc.id), kieu,", "['nap', Number(goc.id), kieu,", 1)], r'✗ A2c '),
  ('VS-XOA-MOI-LOAI', [(U, "'DELETE FROM pos_anh_the WHERE loai = ? AND ma = ?', [loai, Number(goc.id)]", "'DELETE FROM pos_anh_the WHERE ma = ?', [Number(goc.id)]", 1)], r'✗ A2o2 '),
  ('BV-NOSNIFF', [(U, ", 'X-Content-Type-Options': 'nosniff' }", " }", 1)], r'✗ A2c '),
  ('BV-NHO-LAU', [(U, "'Cache-Control': CACHE_ANH, ", "", 1)], r'✗ A2c '),
  ('VS-DOC-PHAI-DANG-NHAP', [(U, "router.get(`${tien}/anh/:id/:phienBan`, async", "router.get(`${tien}/anh/:id/:phienBan`, authenticate, async", 1)], r'✗ A2c '),
  ('BV-503-DOC', [(U, "loiMayChu(res, err, 'đọc ảnh thẻ')", "res.status(500).json({ error: 'Lỗi', code: 'LOI' })", 1)], r'✗ B3 '),
  ('BV-DS-DOC-DU-LIEU', [(U, "'SELECT ma, phien_ban FROM pos_anh_the WHERE loai = ?'", "'SELECT ma, phien_ban, du_lieu FROM pos_anh_the WHERE loai = ?'", 1)], r'✗ B1 '),
  ('VS-DS-MOI-LOAI', [(U, "'SELECT ma, phien_ban FROM pos_anh_the WHERE loai = ?'", "'SELECT ma, phien_ban FROM pos_anh_the WHERE loai = ? OR 1 = 1'", 1)], r'✗ A2a '),
  ('BV-DS-NUOT-LOI', [(U, "  } catch (e) { console.error('kemAnh (danh sách vẫn trả, không ảnh):', e.message); }", "  } catch (e) { throw e; }", 1)], r'✗ B4 '),
  ('BV-XOA-THEO-MA', [(U, "const xoaTheoMa = (tx, loai, id) => tx.run('DELETE FROM pos_anh_the WHERE loai = ? AND ma = ?', [loai, Number(id)]);", "const xoaTheoMa = async () => {};", 1)], r'✗ A7b '),
  # ── Máy chủ · bốn route ──
  ('BV-NAP-DS-ANH', [(GN, "res.json(await anhThe.kemAnh({ query }, 'nap', await dsGoiBat()));", "res.json(await dsGoiBat());", 1)], r'✗ A2a '),
  ('VS-NAP-TAT-CA-LOAI-SAI', [(GN, "await anhThe.kemAnh({ query }, 'nap', await query(`SELECT ${TRUONG}", "await anhThe.kemAnh({ query }, 'gift', await query(`SELECT ${TRUONG}", 1)], r'✗ A2g '),
  ('BV-GIFT-DS-ANH', [(GC, "{ data: await anhThe.kemAnh({ query }, 'gift', await G.menhGiaBat()) }", "{ data: await G.menhGiaBat() }", 1)], r'✗ A2a '),
  ('BV-GIFT-TAT-CA-ANH', [(GC, "{ data: await anhThe.kemAnh({ query }, 'gift', await G.tatCaMenhGia()) }", "{ data: await G.tatCaMenhGia() }", 1)], r'✗ A2g '),
  ('VS-HANG-LOAI-SAI', [(TI, "await anhThe.kemAnh({ query }, 'hang', tiers.map(", "await anhThe.kemAnh({ query }, 'nap', tiers.map(", 1)], r'✗ A2g '),
  ('BV-NHOM-GAN', [(P, "anhThe.gan(router, 'nhom', { db: { queryOne, run }, loiGhi });", "", 1)], r'✗ A2b '),
  ('BV-NHOM-XOA-ANH', [(P, "if (r.changes) await anhThe.xoaTheoMa(tx, 'nhom', goc.id);", "", 1)], r'✗ A7b '),
  # (VS-NHOM-XOA-ANH-LUON — bỏ `if (r.changes)` — ĐÃ BỎ: tương đương, vì {huy:true} làm giao dịch hoàn tác nên xoá thừa không có tác dụng; ghi ở trang_thai.md)
  # ── Bước 071 · sao lưu ──
  ('BV-071-BANG', [(MG, "CREATE TABLE IF NOT EXISTS pos_anh_the (", "CREATE TABLE IF NOT EXISTS pos_anh_the_x (", 1)], r'✗ A1a '),
  ('BV-071-CHECK', [(MG, " CHECK (loai IN ('nap', 'gift', 'hang', 'nhom'))", "", 1)], r'✗ A1c '),
  ('VS-071-KHOA-CHINH', [(MG, "PRIMARY KEY (loai, ma)", "PRIMARY KEY (ma)", 1)], r'✗ A1b '),
  ('BV-SAO-LUU-LIET-KE', [(BK, "'pos_am_thanh', 'pos_anh_the']", "'pos_am_thanh']", 1)], r'✗ A1f '),
  ('BV-SAO-LUU-LY-DO', [(BK, "// pos_anh_the (ANH-THE-1, chủ quán duyệt 07.12 cách 1): ảnh gói nạp / gift / hạng / nhóm ≤ 200 KB base64 — vượt ô Excel, cùng lý do pos_anh_mon; mất thì tải lại.\n", "", 1)], r'✗ A1h '),
  # ── Giao diện ──
  ('BV-UI-BIEU-TUONG-NAP', [(AM, "nap: Wallet,", "nap: CreditCard,", 1)], r'✗ A4a '),
  ('BV-UI-BIEU-TUONG-MAC-DINH', [(AM, ": bieuTuong || <HinhLy nhom={nhom}", ": <HinhLy nhom={nhom}", 1)], r'✗ A4c '),
  ('BV-UI-ANH-TAB', [(AM, "return anh && hong !== anh ? <img className=\"bh-tab-anh\"", "return false ? <img className=\"bh-tab-anh\"", 1)], r'✗ A7f '),
  ('BV-UI-CHI-CHU-CHON', [(AM, "{laChu\n        ? <label", "{true\n        ? <label", 1)], r'✗ A3b '),
  ('BV-UI-CHI-CHU-XOA', [(AM, "{laChu && anh && <button", "{anh && <button", 1)], r'✗ A3b '),
  ('BV-UI-XOA-MAY-CHU', [(AM, "await api.xoa(loai, ma); onDoi(null);", "onDoi(null);", 1)], r'✗ A3j '),
  ('VS-UI-TAI-SAI-CO', [(API, "thuNhoAnh(tep, ANH_MON)", "thuNhoAnh(tep, { ...ANH_MON, canh: 1000 })", 1)], r'✗ A3d '),
  ('BV-UI-API-PUT', [(API, "DUONG_ANH_THE[loai](ma), { method: 'PUT', headers", "DUONG_ANH_THE[loai](ma), { method: 'POST', headers", 1)], r'✗ A3e '),
  ('VS-UI-API-DUONG-GIFT', [(API, "gift: (ma) => `/gift-card/menh-gia/${ma}/anh`", "gift: (ma) => `/gift-card/${ma}/anh`", 1)], r'✗ A3e '),
  ('VS-UI-NAP-LOAI', [(CGN, '<OAnhThe api={anhTheApi} loai="nap"', '<OAnhThe api={anhTheApi} loai="gift"', 1)], r'✗ A3f '),
  ('BV-UI-NAP-DOI-ANH', [(CGN, "onDoi={(a) => doiAnh(g.id, a)}", "onDoi={() => {}}", 1)], r'✗ A3g '),
  ('VS-UI-NAP-AI-CUNG-SUA', [(CGN, "ten={g.ten} laChu={laChu} onDoi", "ten={g.ten} laChu={true} onDoi", 1)], r'✗ A3h '),
  ('VS-UI-GIFT-LOAI', [(CGC, '<OAnhThe api={anhTheApi} loai="gift"', '<OAnhThe api={anhTheApi} loai="nap"', 1)], r'✗ A3f '),
  ('BV-UI-GIFT-DOI-ANH', [(CGC, "onDoi={(a) => doiAnh(g.id, a)}", "onDoi={() => {}}", 1)], r'✗ A3g '),
  ('VS-UI-GIFT-AI-CUNG-SUA', [(CGC, "ten={g.ten} laChu={laChu} onDoi", "ten={g.ten} laChu={true} onDoi", 1)], r'✗ A3h '),
  ('VS-UI-HANG-LOAI', [(CHT, '<OAnhThe api={anhTheApi} loai="hang"', '<OAnhThe api={anhTheApi} loai="nap"', 1)], r'✗ A3f '),
  ('BV-UI-HANG-DOI-ANH', [(CHT, "onDoi={(a) => setAnhDoi((d) => ({ ...d, [h.id]: a }))}", "onDoi={() => {}}", 1)], r'✗ A3g '),
  ('VS-UI-HANG-AI-CUNG-SUA', [(CHT, "laChu={user?.role === 'owner'} onDoi", "laChu={true} onDoi", 1)], r'✗ A3h '),
  ('BV-UI-BH-NAP-ANH', [(BH, '<AnhMon anh={g.anh} kich={96} bieuTuong={<BieuTuongThe loai="nap"', '<AnhMon kich={96} bieuTuong={<BieuTuongThe loai="nap"', 1)], r'✗ A4e '),
  ('BV-UI-BH-GIFT-ANH', [(BH, '<AnhMon anh={g.anh} kich={96} bieuTuong={<BieuTuongThe loai="gift"', '<AnhMon kich={96} bieuTuong={<BieuTuongThe loai="gift"', 1)], r'✗ A4f '),
  ('BV-UI-BH-HANG-ANH', [(BH, '<AnhMon anh={tier.anh} kich={96}', '<AnhMon kich={96}', 1)], r'✗ A4g '),
  ('BV-UI-BH-THE-ANH', [(BH, '<AnhMon anh={t.anh} kich={96}', '<AnhMon kich={96}', 1)], r'✗ A4g '),
  ('BV-UI-BH-TAB-ANH', [(BH, '<AnhTab anh={anhNhom[n]}', '<AnhTab', 1)], r'✗ A7g '),
  ('BV-UI-BH-TAI-NHOM', [(BH, "api.get('/products/nhom')", "api.get('/products/nhom-khong-co')", 1)], r'✗ A7g '),
  # ── Vòng sửa 1 (soát /ra-soat: 3 đột biến tự chế của người soát còn SỐNG) ──
  ('VS-THU-TU-CONG-DOC-THAN', [(U, "...chuQuan, nhanAnh, async", "nhanAnh, ...chuQuan, async", 1)], r'✗ A2j2 '),
  ('VS-UI-BH-BAN-DO-KHOA-TEN', [(BH, "map((g) => [g.ma, g.anh])", "map((g) => [g.ten, g.anh])", 1)], r'✗ A7h '),
  ('VS-UI-BH-BAN-DO-BO-LOC', [(BH, "(r.data || []).filter((g) => g.anh).map(", "(r.data || []).map(", 1)], r'✗ A7h '),
  ('VS-UI-BH-BAN-DO-CAT-RONG', [(BH, ".filter((g) => g.anh).map((g) => [g.ma", ".filter((g) => g.anh).slice(0, 0).map((g) => [g.ma", 1)], r'✗ A7h '),
  # ── Vòng sửa 2 (soát /ra-soat vòng 2: lỗi nhẹ K3) ──
  ('BV-GHI-LOI-TU-CHE', [(U, "} catch (err) { loiGhi(res, err); }", "} catch (err) { res.status(500).json({ error: err.message }); }", 2)], r'✗ B5 '),
  ('VS-UI-HANG-XOA-ANH-HIEN-LAI', [(CHT, "h.id in anhDoi ? anhDoi[h.id] : h.anh", "anhDoi[h.id] ?? h.anh", 1)], r'✗ A3g2 HangThe'),
  ('VS-UI-AN-MON-NHAP-API', [(AM, "import { Wallet, Gift, CreditCard } from 'lucide-react';", "import { Wallet, Gift, CreditCard } from 'lucide-react';\nimport { anhTheApi } from '../../utils/api';", 1)], r'✗ A3z '),
  # ── Ô ảnh nhóm ở Kho › Món & công thức (DanhSachMon.jsx — Câu hỏi 2 phương án 2) ──
  ('BV-KHO-O-ANH-NHOM', [(KDM, '{nhomSua && <OAnhThe api={anhTheApi} loai="nhom" ma={nhomSua.ma} anh={anhNhom[nhomSua.ma] ?? null} ten={nhomSua.ten}', '{false && <OAnhThe api={anhTheApi} loai="nhom" ma={nhomSua.ma} anh={anhNhom[nhomSua.ma] ?? null} ten={nhomSua.ten}', 1)], r'✗ A7i '),
  ('VS-KHO-ANH-NHOM-AI-CUNG-SUA', [(KDM, "laChu={user?.role === 'owner'}", "laChu={true}", 1)], r'✗ A7l '),
  ('BV-KHO-DOC-ANH-NHOM', [(KDM, "api.get('/products/nhom').then(", "Promise.resolve({ data: [] }).then(", 1)], r'✗ A7n '),
  ('VS-KHO-BAN-DO-KHOA-TEN', [(KDM, "map((g) => [g.ma, g.anh])", "map((g) => [g.ten, g.anh])", 1)], r'✗ A7i '),
  ('VS-KHO-MA-SAI', [(KDM, 'loai="nhom" ma={nhomSua.ma}', 'loai="nhom" ma={nhomSua.id}', 1)], r'✗ A7i '),
  ('BV-KHO-DOI-ANH', [(KDM, "onDoi={(a) => setAnhNhom((m) => ({ ...m, [nhomSua.ma]: a }))}", "onDoi={() => {}}", 1)], r'✗ A7k '),
  ('VS-KHO-DOI-ANH-XOA-NHOM-KHAC', [(KDM, "setAnhNhom((m) => ({ ...m, [nhomSua.ma]: a }))", "setAnhNhom(() => ({ [nhomSua.ma]: a }))", 1)], r'✗ A7k '),
  ('VS-KHO-O-ANH-CA-NHOM-MOI', [(KDM, '{nhomSua && <OAnhThe api={anhTheApi} loai="nhom" ma={nhomSua.ma} anh={anhNhom[nhomSua.ma] ?? null} ten={nhomSua.ten}', '{nhap && <OAnhThe api={anhTheApi} loai="nhom" ma={nhap.ma} anh={null} ten={nhap.ten}', 1)], r'✗ A7m '),
]


def ban_sao(thay):
  """Chép server/ + client/src/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_anhthe1_')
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
    if r.returncode == 2 or 'BÀI SẬP' in ra or not re.search(r'TỔNG: \d+ đạt · \d+ hỏng', ra):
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
  tmp = tempfile.mkdtemp(prefix='dotbien_anhthe1_cay_')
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
