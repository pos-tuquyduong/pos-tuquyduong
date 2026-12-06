#!/usr/bin/env python3
"""GIAO-MA-TAI-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/GIAO-MA-TAI-1/dot_bien.py [tên...]          (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/GIAO-MA-TAI-1/dot_bien.py --liet-ke          (chỉ in danh sách)

Khuôn viec/GIAO-LOI-1/dot_bien.py: chép server/, client/src/components, client/src/utils/api.js, client/dist/assets, cong_cu/gia_lap, HOP_DONG_API_KH.md
và bài thử ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules / client/node_modules nối symlink), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn —
không khớp là HỎNG, K3), chạy bài thử TRONG bản sao. BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC.
Xanh trọn = SỐNG.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
AH, GH, RT, KH = 'server/utils/ahamove.js', 'server/utils/giaoHang.js', 'server/routes/giao-hang.js', 'server/routes/kh/giao.js'
TL, LO, HD = 'client/src/components/ThanhLoiAhamove.jsx', 'client/src/components/Layout.jsx', 'HOP_DONG_API_KH.md'
BAI = 'cong_cu/thu_GIAOMATAI1.js'
CHEP_FILE = [BAI, HD, 'client/src/utils/api.js']
CHEP_THU_MUC = ['server', 'client/dist/assets', 'cong_cu/gia_lap', 'client/src/components']

TOKEN_TU_CHOI = "\n        .catch((e) => { throw e.code === 'AHAMOVE_TU_CHOI' ? khoaSai('token_tu_choi') : e; });   // bận / mất mạng lúc lấy token: giữ mã cũ"
TOKEN_RONG = "      if (typeof j?.token !== 'string' || !j.token.trim()) throw khoaSai('token_rong');"
LAN_HAI = "      if (e.status === 401 && lan > 0) throw khoaSai('401_lan_hai');"
LOG_KHOA = "  console.warn(`[GIAO] khoa_sai buoc=${buoc}`);\n"
THIEU_SO = "throw loi('AHAMOVE_THIEU_SO', 200)"
NHANH_KHOA = "  if (e.code === 'AHAMOVE_KHOA_SAI') return loi(502, 'AHAMOVE_KHOA_SAI', CHU_AHAMOVE.KHOA_SAI);\n"
CHU_THE = "code === 'AHAMOVE_KHOA_SAI' ? CHU_AHAMOVE.KHOA_SAI : "
CHU_KHOA = "hết hạn — báo chủ quán kiểm Cài đặt › Giao hàng',"
KM_AM = "    if (bp.km < 0) return loiAhamove({ code: 'AHAMOVE_BAN' });"
LA_LOI_AHA = "    if (!/^AHAMOVE_/.test(e?.code)) throw e;"
THIEU_SO_BAN = "e.code === 'AHAMOVE_THIEU_SO' ? { code: 'AHAMOVE_BAN' } : e"
LY_DO = "const LY_DO_AHAMOVE = { AHAMOVE_BAN: 'ban', AHAMOVE_MAT_MANG: 'mat_mang' };"
GHI_QUAY = "  if (kq.loi && nguon) gh.ghiLoiAhamove(kq.loi, nguon, khach);\n"
GHI_APP = "  gh.ghiLoiAhamove(kq.loi, nguon, 'k' + khachId);"
LOC_TUOI = "loiGanDay.filter((x) => conHan(x.ms, bayGio))"
CON_HAN = "bayGio - ms < CANH_BAO_PHUT * 60000"
TRAN = "  if (loiGanDay.length > CANH_BAO_TOI_DA) moc.boDi = loiGanDay.shift().ms;"
GHI_XE = "\n  'goi_xe', 'd' + Number(req.params.id)"
GHI_HUY = "\n  'huy_chuyen', 'd' + Number(req.params.id)"
SO_KHACH = "so_khach: new Set(ds.map((x) => x.khach).filter(Boolean)).size"
CUA = "router.get('/canh-bao', authenticate, (req, res) => res.json({ success: true, canh_bao: gh.docCanhBao() }));"
VE = "  if (!canhBao) return null;"
MAU = "`thanh-loi-aha ${khoaSai ? 'do' : 'vang'}`"
GAN = "        {coThanhAha && <ThanhLoiAhamove canhBao={canhBaoAha} />}\n"

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # A1 — khoá sai
  ('BV-token-rong', [(AH, TOKEN_RONG, "      if (!j?.token) throw loi('AHAMOVE_TU_CHOI');", 1)], r'✗ K1 lấy token trả 200'),
  ('BV-token-tu-choi', [(AH, TOKEN_TU_CHOI, '', 1)], r'✗ K2 lấy token bị Ahamove trả 401'),
  ('VS-token-moi-4xx', [(AH, "e.code === 'AHAMOVE_TU_CHOI' ? khoaSai", "e.code !== 'AHAMOVE_MAT_MANG' ? khoaSai", 1)], r'✗ H5 lấy token gặp Ahamove 503'),
  ('BV-401-lan-hai', [(AH, LAN_HAI, "      if (e.status === 401 && lan > 0) throw e;", 1)], r'✗ K3 Ahamove trả 401'),
  ('VS-401-lan-dau', [(AH, LAN_HAI, LAN_HAI.replace('lan > 0', 'lan >= 0'), 1)], r'✗ K8 token hết hạn'),
  ('BV-log-khoa', [(AH, LOG_KHOA, '', 1)], r'✗ K5 log đúng MỘT dòng'),
  ('BV-loiAhamove-khoa', [(GH, NHANH_KHOA, '', 1)], r'✗ K1 lấy token trả 200'),
  ('BV-chu-the-khoa', [(GH, CHU_THE, '', 1)], r'✗ K6 gọi xe khi khoá sai'),
  ('VS-doi-chu-khoa', [(GH, CHU_KHOA, "hết hạn — báo chủ quán',", 1)], r'✗ K1 lấy token trả 200'),
  ('BV-hop-dong', [(HD, '"AHAMOVE_LOI", "AHAMOVE_KHOA_SAI",', '"AHAMOVE_LOI",', 1)], r'✗ K9 hợp đồng'),
  # A2 — báo phí "ma"
  ('BV-thieu-so', [(AH, THIEU_SO, "throw loi('AHAMOVE_TU_CHOI', 200)", 1)], r'✗ M1 thiếu distance'),
  ('BV-thieu-so-ban', [(GH, THIEU_SO_BAN, 'e', 1)], r'✗ M1 thiếu distance'),
  ('VS-thieu-so-ly-do', [(GH, LY_DO, LY_DO.replace(" };", ", AHAMOVE_THIEU_SO: 'ban' };"), 1)], r'✗ G1 gọi xe khi báo phí thiếu số'),
  ('BV-km-am', [(GH, KM_AM, '', 1)], r'✗ M4 distance âm'),
  ('VS-km-0', [(GH, KM_AM, KM_AM.replace('bp.km < 0', 'bp.km <= 0'), 1)], r'✗ M6 km = 0'),
  # A3 — lỗi máy chủ quán
  ('BV-laLoiAha', [(GH, LA_LOI_AHA + '\n', '', 1)], r'✗ D1 quầy: ghi báo phí hỏng'),
  ('VS-laLoiAha-tat-ca', [(GH, LA_LOI_AHA, "    if (!/^AHAMOVE_X/.test(e?.code)) throw e;", 1)], r'✗ H2 Ahamove 503'),
  # A7 — cảnh báo gộp 15 phút
  ('BV-ghi-quay', [(RT, GHI_QUAY, '', 1)], r'✗ W0a lỗi Ahamove ở quầy'),
  ('BV-ghi-app', [(KH, GHI_APP, ';', 1)], r'✗ W0a lỗi Ahamove ở quầy'),
  ('BV-cua-canh-bao', [(RT, CUA, '', 1)], r'✗ W0a lỗi Ahamove ở quầy'),
  ('BV-het-han', [(GH, LOC_TUOI, 'loiGanDay.filter(() => true)', 1)], r'✗ W3a mốc \+1 giờ'),
  ('VS-nguong-le', [(GH, CON_HAN, CON_HAN.replace('ms < ', 'ms <= '), 1)], r'✗ W2 lỗi đầu'),
  ('VS-nguong-14', [(GH, 'const CANH_BAO_PHUT = 15;', 'const CANH_BAO_PHUT = 14;', 1)], r'✗ W2 lỗi đầu'),
  ('VS-dem-chua-cai', [(GH, 'const LOAI_LOI_AHA = { ', "const LOAI_LOI_AHA = { AHAMOVE_CHUA_CAI: 'Chưa cài Ahamove', ", 1)], r'✗ W5 báo phí thành công'),
  ('VS-khach-dem-lan', [(GH, SO_KHACH, 'so_khach: ds.filter((x) => x.khach).length', 1)], r'✗ W1 5 lỗi'),
  ('BV-ve-null', [(TL, VE, '  return null;', 1)], r'✗ W8b có cảnh báo'),
  ('VS-mau-do', [(TL, MAU, "`thanh-loi-aha ${n > 3 ? 'do' : 'vang'}`", 1)], r'✗ W8d khoá sai'),
  ('BV-layout-gan', [(LO, GAN, '', 1)], r'✗ W9 Layout.jsx'),
  # vòng sửa 1 (soát vòng 1: X-goi-xe-khong-ghi, X-huy-khong-ghi, X-khach-*-null, X-bo-tran-50, X-bo-trang-ban-hang SỐNG) — đưa đúng lỗi cũ trở lại
  ('BV-ghi-goi-xe', [(RT, GHI_XE, '', 1)], r'✗ W0b gọi xe khoá sai'),
  ('BV-ghi-huy', [(RT, GHI_HUY, '', 1)], r'✗ W0b gọi xe khoá sai'),
  ('VS-khach-quay-null', [(RT, GHI_XE, "\n  'goi_xe', null", 1)], r'✗ W0b gọi xe khoá sai'),
  ('VS-khach-huy-null', [(RT, GHI_HUY, "\n  'huy_chuyen', null", 1)], r'✗ W0b gọi xe khoá sai'),
  ('VS-khach-app-null', [(KH, GHI_APP, "  gh.ghiLoiAhamove(kq.loi, nguon, null);", 1)], r'✗ W0a lỗi Ahamove ở quầy'),
  ('BV-tran', [(GH, TRAN, '', 1)], r'✗ W11 đúng 500 lần'),
  ('VS-tran-50', [(GH, 'const CANH_BAO_TOI_DA = 500;', 'const CANH_BAO_TOI_DA = 50;', 1)], r'✗ W11 đúng 500 lần'),
  ('VS-tran-bo-moi', [(GH, 'loiGanDay.shift().ms', 'loiGanDay.pop().ms', 1)], r'✗ W11 đúng 500 lần'),
  ('VS-khoa-trong-mang', [(GH, 'khoa_sai: conHan(moc.khoaSai, bayGio)', "khoa_sai: ds.some((x) => x.loai === 'Khoá Ahamove sai')", 1)], r'✗ W11 đúng 500 lần'),
  ('BV-qua-tran-ui', [(TL, "${quaTran ? '+' : ''}", '', 1)], r'✗ W8e quá trần'),
  ('VS-layout-bo-ban-hang', [(LO, "location.pathname === '/' || ", '', 1)], r'✗ W9 Layout.jsx'),
  # vòng sửa 2 (soát vòng 2: X-goiy-quay, X-diemlay, X-kh-diachi, X-poll-bo, X-click-bo, X-token-trim SỐNG; khoá sai ở nền; phút viết cứng; catch rỗng)
  ('BV-ghi-goiy-quay', [(RT, "tra(res, await gh.goiY(req.query.q), 'goi_y')", 'tra(res, await gh.goiY(req.query.q))', 1)], r'✗ W0c lỗi Ahamove ở Gợi ý'),
  ('BV-ghi-diem-lay', [(RT, "tra(res, await gh.datDiemLay(req.body), 'diem_lay')", 'tra(res, await gh.datDiemLay(req.body))', 1)], r'✗ W0c lỗi Ahamove ở Gợi ý'),
  ('BV-ghi-goiy-app', [(KH, "if (kq.loi) return traLoi(res, kq, 'goi_y', req.khach.id);", 'if (kq.loi) return res.status(kq.loi.status).json(kq.loi.body);', 1)],
   r'✗ W0c lỗi Ahamove ở Gợi ý'),
  ('BV-token-trim', [(AH, " || !j.token.trim()", '', 1)], r'✗ K2c lấy token trả 200 token toàn khoảng trắng'),
  ('VS-token-khong-kiem-kieu', [(AH, "typeof j?.token !== 'string' || ", '', 1)], r'✗ K2d lấy token trả 200 token là SỐ'),
  ('BV-ghi-doc-lai', [(GH, "      ghiKhoaSaiNen(e);\n", '', 1)], r'✗ W0d khoá sai lúc đọc lại'),   # vòng 4: neo theo hàm chung
  ('BV-tra-phut', [(GH, 'phut: CANH_BAO_PHUT, ', '', 1)], r'✗ W1 5 lỗi'),
  ('VS-phut-viet-cung', [(TL, 'trong ${phut} phút qua', 'trong 15 phút qua', 1)], r'✗ W8f số phút lấy từ máy chủ'),
  ('BV-noi-doc-lai', [(TL, ", doc_lai: 'Đọc lại chuyến'", '', 1)], r'✗ W8c mở'),
  ('BV-nhip-hoi', [(LO, 'const h = setInterval(xem, NHIP_CANH_BAO_AHA_MS);', 'const h = null;', 1)], r'✗ W9c Layout hỏi lại'),
  ('VS-catch-rong', [(LO, '.catch(() => setCanhBaoAha(null))', '.catch(() => {})', 1)], r'✗ W9c Layout hỏi lại'),
  ('BV-nut-bam', [(TL, 'onClick={() => setMo(!mo)} ', '', 1)], r'✗ W9c Layout hỏi lại'),
  # vòng sửa 4 (soát vòng 3: X đọc sai trường, mất mạng lúc lấy token, phí huỷ / tin báo ở nền, nơi App, "chỉ khoá sai ở nền", hỏi ngay — SỐNG)
  ('VS-doc-sai-truong', [(LO, 'setCanhBaoAha(r.canh_bao ?? null)', 'setCanhBaoAha(r.canhBao ?? null)', 1)], r'✗ W9c Layout hỏi lại'),
  ('VS-token-mat-mang-khoa', [(AH, "e.code === 'AHAMOVE_TU_CHOI' ? khoaSai", "e.code !== 'AHAMOVE_BAN' ? khoaSai", 1)], r'✗ H6 lấy token gặp đứt mạng'),
  ('BV-ghi-phi-huy', [(GH, "'đọc Ahamove', e); ghiKhoaSaiNen(e); return null;", "'đọc Ahamove', e); return null;", 1)], r'✗ W0f khoá sai lúc đọc lại phí huỷ'),
  ('BV-ghi-tin-bao', [(GH, '{ ghiKhoaSaiNen(e); return buoc', '{ return buoc', 1)], r'✗ W0g khoá sai lúc đọc chuyến theo tin báo'),
  ('VS-nen-dem-moi-loi', [(GH, "if (e?.code === 'AHAMOVE_KHOA_SAI') ghiLoiAhamove", 'if (e?.code) ghiLoiAhamove', 1)], r'✗ W0e Ahamove bận lúc đọc lại'),
  ('VS-noi-app-sai', [(KH, "traLoi(res, kq, 'bao_phi', req.khach.id)", "traLoi(res, kq, 'goi_y', req.khach.id)", 1)], r'✗ W0a lỗi Ahamove ở quầy'),
  ('BV-hoi-ngay', [(LO, '    xem();\n    const h', '    const h', 1)], r'✗ W9c Layout hỏi lại'),
]


def ban_sao(thay):
  tmp = tempfile.mkdtemp(prefix='dotbien_gmt1_')
  for d in CHEP_THU_MUC:
    shutil.copytree(os.path.join(GOC, d), os.path.join(tmp, d), ignore=shutil.ignore_patterns('node_modules'))
  for f in CHEP_FILE:
    os.makedirs(os.path.dirname(os.path.join(tmp, f)) or tmp, exist_ok=True)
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
    if not re.search(r'\d+ đạt · \d+ hỏng', ra) or 'SẬP:' in ra:
      return ten, 'LẠC', 'bài sập: ' + (ra.strip().splitlines()[-1][:160] if ra.strip() else '')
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
    return ma == 0 and m is not None and m.group(2) == '0', (m.group(0) if m else ra[-160:])
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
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
