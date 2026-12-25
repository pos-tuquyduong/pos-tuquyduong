#!/usr/bin/env python3
"""KH-THEM-TT-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/KH-THEM-TT-1/dot_bien.py [tên...]           (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/KH-THEM-TT-1/dot_bien.py --liet-ke          (chỉ in danh sách)

Khuôn viec/LOI-NHO-1/dot_bien.py: chép server/ + cong_cu/ + client/src + HOP_DONG_API_KH.md ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối
symlink), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy bài thử TRONG bản sao (`node <tạm>/cong_cu/<bài>` — bài
đọc server/ + client/src cạnh nó). BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
Không đụng server/ thật, data/, Turso.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
IX, DA, DH = 'server/routes/kh/index.js', 'server/utils/donApp.js', 'server/utils/dongHoaDon.js'
TT, RH, HK = 'server/routes/thanh-toan.js', 'server/routes/hoaDon.js', 'HOP_DONG_API_KH.md'
HP = 'server/utils/helpers.js'   # soát vòng 1: cheSdt dời về đây
BN = 'cong_cu/khop/bang_noi.js'   # Q6: bảng xếp lá của thu_KHOPTIEN2
HN = "['hoan_ngoai[].cach', CHU], ['hoan_ngoai[].luc', GIO],   // KH-THEM-TT-1 (v67): người nhận (SĐT che)"
B, BH = 'thu_KHTHEMTT1.js', 'thu_HOPDONG_KH.js'

MON = 'uu_dai_dot: uuDaiKhach(p, dsHang),'
CO = '\n    uu_dai_dot: uuDaiKhach({ ...p, price: c.gia }, dsHang) })) : null,'
CHE = 'sdt_nhan_che: c.sdt_nhan ? cheSdt(c.sdt_nhan) : null,'
NGAN = 'return m ? `${m[1]}****${m[2]}` : `****${s.slice(-3)}`; };'
CHUA = ',\n      nguoi_nhan: null, sdt_nhan_che: null } : null;'
SAU = 'da_tra_sau_hoan: Math.max(0, sauHoan ?? tom.da_tra)'
DK = "WHERE order_id = ? AND customer_phone = ? AND type = 'adjust' AND points < 0`, [o.id, o.customer_phone]"
NEU = 'if (thuHoi > 0 && cuoi >= 0) {'
SO = "dinhDangSo(-thuHoi).replace('−', '-')"
CAU = 'SELECT product_id, unit_price, flash_unit_price, dot_unit_price, ten_dot, tier_unit_price'
GAN = '...(the[i] == null && nhan[i] ? { nhan_uu_dai: nhan[i] } : {})'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗, bài)
DOT_BIEN = [
  # ── 1 · /menu uu_dai_dot ──
  ('BV-UUDAIDOT', [(IX, '  ' + MON, '  ', 1)], r'✗ (1a|1b|1c) ', B),                                    # bỏ khoá ở món
  ('BV-UUDAIDOT-CO', [(IX, CO, '\n    })) : null,', 1)], r'✗ 1d ', B),                                        # bỏ khoá ở cỡ
  ('VS-UUDAIDOT-GV', [(IX, MON, 'uu_dai_dot: uuDaiKhach(p, dsHang, gv),', 1)], r'✗ (1a|1b) ', B),          # truyền Giờ vàng → lẫn giá Giờ vàng
  ('VS-UUDAIDOT-KHONGHANG', [(IX, MON, 'uu_dai_dot: uuDaiKhach(p, []),', 1)], r'✗ (1a2|1a3) ', B),         # quên giá hạng của đợt
  # ── 3 · giao.nguoi_nhan / sdt_nhan_che ──
  ('VS-SDT-THO', [(DA, CHE, 'sdt_nhan_che: c.sdt_nhan || null,', 1)], r'✗ (3a|3a2) ', B),                  # trả SĐT không che
  ('VS-SDT-NGAN', [(HP, NGAN, 'return m ? `${m[1]}****${m[2]}` : s; };', 1)], r'✗ 3c ', B),               # sai dạng → lộ chuỗi gốc
  ('BV-NGUOINHAN', [(DA, 'nguoi_nhan: c.ten_nhan || null, ', '', 1)], r'✗ 3a ', B),
  ('VS-NGUOINHAN-RONG', [(DA, 'nguoi_nhan: c.ten_nhan || null', 'nguoi_nhan: c.ten_nhan', 1)], r'✗ 3b ', B),   # tên rỗng ra "" thay null
  ('BV-GIAO-CHUACO', [(DA, CHUA, ' } : null;', 1)], r'✗ 3d ', B),                                         # đơn App chưa trả thiếu khoá
  # ── 4 · da_tra_sau_hoan ──
  ('BV-DATRA', [(DA, ', ' + SAU, '', 1)], r'✗ (4a|4b) ', B),
  ('VS-DATRA-TONG', [(DA, SAU, 'da_tra_sau_hoan: Math.max(0, tom.da_tra)', 1)], r'✗ 4b ', B),             # không trừ khoản hoàn
  ('VS-DATRA-AM', [(DA, SAU, 'da_tra_sau_hoan: (sauHoan ?? tom.da_tra)', 1)], r'✗ 4d ', B),                # để âm
  ('VS-DATRA-APP', [(DA, SAU, 'da_tra_sau_hoan: Math.max(0, sauHoan ?? tom.tong)', 1)], r'✗ 4e ', B),      # đơn App chưa trả ra tổng
  # ── 5 · dòng diem_thu_hoi ──
  ('BV-THUHOI', [(DH, NEU, 'if (false) {', 1)], r'✗ (5a|5b|5c) ', B),
  ('VS-THUHOI-DONKHAC', [(DH, DK, "WHERE customer_phone = ? AND type = 'adjust' AND points < 0`, [o.customer_phone]", 1)], r'✗ 5d ', B),   # lấy điểm trừ của đơn khác
  ('VS-THUHOI-0', [(DH, NEU, 'if (cuoi >= 0) {', 1)], r'✗ 5d ', B),                                         # dòng "0" khi không thu
  ('VS-THUHOI-AN', [(DH, NEU, 'if (thuHoi > 0) {', 1)], r'✗ 5g ', B),                                       # quán ẩn mục điểm vẫn thêm
  ('VS-THUHOI-VITRI', [(DH, 'viTri >= 0 ? viTri : cuoi + 1', 'cuoi + 1', 1)], r'✗ 5a ', B),                # đứng sau "Điểm hiện có"
  ('VS-THUHOI-SO', [(DH, SO, 'dinhDangSo(-thuHoi)', 1)], r'✗ 5a ', B),                                      # dấu trừ khác bill
  # ── 6 · nhan_uu_dai ──
  ('BV-NHAN', [(DH, GAN, '...({})', 1)], r'✗ (6a|6b|6c|6d) ', B),
  ('VS-NHAN-GIAHOMNAY', [(DH, CAU, 'SELECT product_id, (SELECT price FROM pos_products p WHERE p.id = product_id) AS unit_price, flash_unit_price, dot_unit_price, ten_dot, tier_unit_price', 1)], r'✗ 6b2 ', B),
  ('VS-NHAN-TENMOI', [(DH, CAU, 'SELECT product_id, unit_price, flash_unit_price, dot_unit_price, (SELECT ten FROM pos_dot_giam g WHERE g.id = dot_id) AS ten_dot, tier_unit_price', 1)], r'✗ 6b2 ', B),
  ('VS-NHAN-KHONGGIAM', [(DH, '`Giá hạng ${hang} ${pt(cuoi)}` : null;', '`Giá hạng ${hang} ${pt(cuoi)}` : `Giá gốc ${pt(goc)}`;', 1)], r'✗ 6e ', B),
  ('VS-NHAN-DOTHANG', [(DH, 'cuoi != null && cuoi < dot && hang ?', 'false ?', 1)], r'✗ 6c ', B),          # đợt + hạng chỉ in % đợt
  ('VS-NHAN-TOPPING', [(DH, GAN, '...(the[i] == null && !m.topping && nhan[i] ? { nhan_uu_dai: nhan[i] } : {})', 1)], r'✗ 6f ', B),
  # ── K5 · tờ in quầy / dòng cũ không đổi ──
  ('VS-K5-DOIDONG', [(DH, 'gach: m.tien_goc, ghi_chu: the[i] || m.ghi_chu,', "gach: '', ghi_chu: the[i] || m.ghi_chu,", 1)], r'✗ K5a ', B),
  ('VS-K5-TOIN', [(RH, 'thanh_tien_goc: goc * sl, thanh_tien: (hang ?? goc) * sl,', "thanh_tien_goc: goc * sl, thanh_tien: (hang ?? goc) * sl, nhan_uu_dai: 'x',", 1)], r'✗ K5b ', B),
  # ── 7 · hợp đồng v67 ──
  ('BV-HD-V67', [(HK, '"don.tra_qua_chao_mung", "don.da_tra_sau_hoan", ', '"don.tra_qua_chao_mung", ', 1)], r'✗ v67', BH),
  # ── 8 · soát vòng 1 ──
  ('VS-HD-HOANNGOAI', [(HK, 'MỌI khoản hoàn có duyệt', 'các khoản hoàn có duyệt', 1)], r'✗ v67', BH),       # đưa lại câu cũ (= hoan_ngoai[])
  ('BV-CHE-HELPERS', [(HP, '  coTaiKhoan,\n  cheSdt\n};', '  coTaiKhoan\n};', 1)], r'✗ (S3|3a) ', B),           # helpers không xuất cheSdt
  ('VS-CHE-ROUTE', [(DA, "chuoiSoHd, cheSdt } = require('./helpers');", "chuoiSoHd } = require('./helpers');\nconst { cheSdt } = require('../routes/thanh-toan');", 1),
                    (TT, "module.exports = router;", "module.exports = router;\nmodule.exports.cheSdt = cheSdt;", 1)], r'✗ S3 ', B),   # lại nạp route để lấy cheSdt
  # ── 9 · Q6: bảng xếp lá bang_noi.js ──
  ('BV-BANG-NGUOINHAN', [(BN, "['giao.nguoi_nhan', CHU], ", '', 1)], r'✗ B[12] ', B),                       # bỏ lá giao.nguoi_nhan
  ('BV-BANG-SDTCHE', [(BN, "['giao.sdt_nhan_che', CHU], ", '', 1)], r'✗ B[12] ', B),                        # bỏ lá giao.sdt_nhan_che
  ('BV-BANG-DATRA', [(BN, "  'don.da_tra_sau_hoan': SUY,", '  ', 1)], r'✗ B[12] ', B),                       # bỏ lá da_tra_sau_hoan
  ('BV-BANG-THUHOI', [(BN, "[B('diem_thu_hoi')]: SUY, ", '', 1)], r'✗ B[12] ', B),                          # bỏ lá dòng diem_thu_hoi
  ('BV-BANG-NHAN', [(BN, "[B('mon', 'nhan_uu_dai')]: CHU,", '', 1)], r'✗ B[12] ', B),                       # bỏ lá nhan_uu_dai
  ('VS-BANG-CHUTHICH', [(BN, HN, "  // KH-THEM-TT-1 (v67): người nhận (SĐT che) ['hoan_ngoai[].cach', CHU], ['hoan_ngoai[].luc', GIO],", 1)],
   r'✗ B[12] ', B),                                                                                        # đưa lại lỗi cũ: chú thích nuốt 2 lá
  # ── 10 · chủ quán 25.12: chữ ghi chú dòng diem_thu_hoi ──
  ('VS-CHU-THUHOI', [(DH, "ghi_chu: 'Đã trừ sẵn trong số Cộng đơn này'", "ghi_chu: 'Đã trừ trong điểm của đơn này'", 1)], r'✗ 5a2 ', B),   # code về chữ cũ
  ('VS-HD-CHUTHUHOI', [(HK, 'ghi_chu: "Đã trừ sẵn trong số Cộng đơn này"', 'ghi_chu: "Đã trừ trong điểm của đơn này"', 1)], r'✗ v67', BH),  # hợp đồng về chữ cũ
]


def ban_sao(thay):
  """Chép server/ + cong_cu/ + client/src + HOP_DONG_API_KH.md ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_khthemtt1_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'cong_cu'), os.path.join(tmp, 'cong_cu'), ignore=shutil.ignore_patterns('node_modules'))
  os.symlink(os.path.join(GOC, 'node_modules'), os.path.join(tmp, 'node_modules'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  shutil.copy(os.path.join(GOC, 'HOP_DONG_API_KH.md'), os.path.join(tmp, 'HOP_DONG_API_KH.md'))
  shutil.copy(os.path.join(GOC, 'client', 'package.json'), os.path.join(tmp, 'client', 'package.json'))   # ES module cho hoaDon.js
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
  r = subprocess.run(['node', os.path.join(tmp, 'cong_cu', bai)], cwd=tmp, capture_output=True, text=True, timeout=300)
  return r.returncode, re.sub(r'\x1b\[\d+m', '', (r.stdout or '') + (r.stderr or ''))


def chay(ten, thay, mau, bai):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    ma, ra = chay_bai(tmp, bai)
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if not re.search(r'\d+ đạt · \d+ hỏng', ra):
      return ten, 'LẠC', 'bài sập (không in dòng tổng): ' + (ra.strip().splitlines()[-1][:160] if ra.strip() else '')
    if ma == 0:
      return ten, 'SỐNG', 'bài xanh trọn'
    khop = [l for l in hong if re.search(mau, l)]
    ids = ' '.join(dict.fromkeys(re.findall(r'✗ (\S+)', '\n'.join(hong))))   # in MỌI ca đỏ — bảng ghi đúng ca thật sự đỏ
    return (ten, 'BẮT', f'{khop[0][:90]} · đỏ: {ids}') if khop else (ten, 'LẠC', f'đỏ nhưng không khớp {mau}: ' + ' | '.join(h[:60] for h in hong[:3]))
  except subprocess.TimeoutExpired:
    return ten, 'LẠC', 'quá hạn 300 s'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def doi_chung(bai):
  tmp, _ = ban_sao([])
  try:
    ma, ra = chay_bai(tmp, bai)
    m = re.search(r'(\d+) đạt · (\d+) hỏng', ra)
    return ma == 0 and m is not None and m.group(2) == '0', (m.group(0) if m else ra[-200:])
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  if '--liet-ke' in sys.argv:
    for t, *_ in DOT_BIEN: print(t)
    sys.exit(0)
  chon = [a for a in sys.argv[1:] if not a.startswith('--')]
  ds = [d for d in DOT_BIEN if not chon or d[0] in chon]
  if chon and len(ds) != len(chon):
    sys.exit('tên không có trong danh sách: ' + ', '.join(set(chon) - {d[0] for d in ds}))
  for bai in sorted({d[3] for d in ds}):
    ok, dong = doi_chung(bai)
    print(f'ĐỐI CHỨNG {bai} (bản chưa đột biến): {"XANH" if ok else "ĐỎ"} · {dong}')
    if not ok:
      sys.exit('đối chứng đỏ — không chạy đột biến (K3)')
  with ThreadPoolExecutor(max_workers=3) as ex:
    kq = list(ex.map(lambda d: chay(*d), ds))
  for ten, tt, ghi in kq: print(f'{tt:5} {ten} — {ghi}')
  dem = {t: sum(1 for _, x, _ in kq if x == t) for t in ('BẮT', 'SỐNG', 'HỎNG', 'LẠC')}
  print(f'TỔNG {len(kq)} đột biến · BẮT {dem["BẮT"]} · SỐNG {dem["SỐNG"]} · HỎNG {dem["HỎNG"]} · LẠC {dem["LẠC"]}')
  sys.exit(0 if dem['BẮT'] == len(kq) else 1)
