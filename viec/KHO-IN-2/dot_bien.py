#!/usr/bin/env python3
"""KHO-IN-2 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/KHO-IN-2/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/KHO-IN-2/dot_bien.py --liet-ke

Khuôn viec/IN-THU-1/dot_bien.py: chép server/ + client/src/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi
(mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy `node cong_cu/thu_KHOIN2.js --goc <bản sao>`.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG.
Bài thử gói XemPhieu.jsx của BẢN SAO bằng esbuild (vẽ thật) → đột biến phía quầy bị cả ca vẽ [V] lẫn ca nguồn [C] bắt.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
XEM, CSS = 'client/src/pages/Kho/XemPhieu.jsx', 'client/src/pages/Kho/inPhieuKho.css'
D, T = 'server/kho/duLieu.js', 'server/kho/tinh.js'
THANH_TIEN = "thanh_tien: tongTien([{ so_luong: luong, don_gia: d.don_gia == null ? null : Number(d.don_gia) }])"

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── bảng cột ──
  ('BV-1-bo-cot-han-dung', [(XEM, "{coHan && <th>Hạn dùng</th>}", "", 1)], r'✗ V2 '),
  ('BV-2-bo-cot-lo', [(XEM, "{coLo && <th>Lô</th>}{coHan && <th>Hạn dùng</th>}", "{coHan && <th>Hạn dùng</th>}", 1)], r'✗ V2 '),
  ('VS-3-in-cot-lo-han-rong-o-DH', [(XEM, "const coLo = dl.dong.some((d) => d.so_lo != null), coHan = dl.dong.some((d) => d.han_dung);", "const coLo = true, coHan = true;", 1)], r'✗ V2c '),
  # ── giá: chỉ phiếu nhận, chỉ người xem được giá ──
  ('VS-4-gia-theo-co-don-gia-in-ca-PS', [(XEM, "const coGia = p.loai === 'PN' && p.tong_thanh_tien !== undefined;", "const coGia = dl.dong.some((d) => d.don_gia != null);", 1)], r'✗ V4 '),
  ('VS-5-gia-chi-khi-tong-co-so', [(XEM, "const coGia = p.loai === 'PN' && p.tong_thanh_tien !== undefined;", "const coGia = p.loai === 'PN' && p.tong_thanh_tien != null;", 1)], r'✗ V3b '),
  ('VS-6-tong-cho-moi-loai-phieu', [(D, "  if (p.loai === 'PN') them.tong_thanh_tien =", "  them.tong_thanh_tien =", 1)], r'✗ S5 '),
  ('VS-7-thanh-tien-khong-lam-tron', [(D, THANH_TIEN, "thanh_tien: d.don_gia == null ? null : luong * Number(d.don_gia)", 1)], r'✗ S1 '),
  ('VS-8-tong-bo-dong-thieu-gia', [(D, "tongTien(ds.map((d) => ({ so_luong: 1, don_gia: d.thanh_tien })))", "ds.reduce((t, d) => t + (d.thanh_tien ?? 0), 0)", 1)], r'✗ S3 '),
  ('BV-9-nhan-vien-thay-thanh-tien', [(T, ", 'thanh_tien', 'tong_thanh_tien', 'don_vi_gia'];", ", 'don_vi_gia'];", 1)], r'✗ S4 '),
  ('BV-10-may-chu-khong-tra-thanh-tien', [(D, ", " + THANH_TIEN + " })", " })", 1)], r'✗ S1 '),
  # ── đầu phiếu / thông tin / liên / in lại ──
  ('VS-11-ten-quan-viet-cung', [(XEM, "{caiDat.store_name && <b>{caiDat.store_name}</b>}", "<b>{caiDat.store_name || 'TỨ QUÝ ĐƯỜNG'}</b>", 1)], r'✗ V1b '),
  ('VS-12-px-dung-ten-loai-chung', [(XEM, "(p.loai === 'PX' ? TEN_PX : TEN_LOAI[p.loai] || '')", "(TEN_LOAI[p.loai] || 'Phiếu xuất')", 1)], r'✗ V1 '),
  ('BV-13-bo-ly-do', [(XEM, "p.ly_do && ['Lý do', p.ly_do], ", "", 1)], r'✗ V10 '),
  ('BV-14-bo-nhan-lien', [(XEM, "{ban > 1 && <span className=\"kho-to-nhan\">{NHAN_LIEN[i] || `LIÊN ${i + 1}`}</span>}", "", 1)], r'✗ V7b '),
  ('VS-15-nhan-lien-ca-khi-1-lien', [(XEM, "{ban > 1 && <span className=\"kho-to-nhan\">", "{ban > 0 && <span className=\"kho-to-nhan\">", 1)], r'✗ V7 '),
  ('VS-16-in-lai-tu-lan-1', [(XEM, "{p.so_lan_in >= 2 && <div className=\"kho-in-lai\">", "{p.so_lan_in >= 1 && <div className=\"kho-in-lai\">", 1)], r'✗ V8 '),
  # ── ô ký ──
  ('BV-17-mat-ten-o-ky', [(XEM, "<span>{tenKy(truong)}</span>", "<span></span>", 1)], r'✗ V6 '),
  ('VS-18-o-ky-PN-dung-bo-chung', [(XEM, "  PN: [['Người giao'], ['Người nhận', 'nguoi_tao'], ['Quản lý / chủ quán', 'nguoi_duyet']],\n", "", 1)], r'✗ V6 '),
  ('VS-19-ten-chu-null', [(XEM, ": (truong && p[truong]) || '');", ": truong ? String(p[truong]) : '');", 1)], r'✗ V6d '),
  # ── khổ / in ──
  ('VS-20-ghep-hai-lien-A4-tro-lai', [(XEM, "<div className={`kho-to-in ${kho}`}>", "<div className={`kho-to-in ${kho}${kho === 'a4' && ban > 1 ? ' doi' : ''}`}>", 1)], r'✗ V9 '),
  ('BV-21-bo-an-phan-khac-khi-in', [(XEM, "kieu.textContent = KHO_IN[kho] + AN_KHAC;", "kieu.textContent = KHO_IN[kho];", 1)], r'✗ C2 '),
  ('VS-22-to-in-luon-ve-tren-man', [(XEM, "{kho && createPortal(<ToInPhieu", "{createPortal(<ToInPhieu", 1)], r'✗ C1 '),
  ('BV-23-bo-lap-dau-bang', [(CSS, "  .kho-to-in thead { display: table-header-group; }\n", "", 1)], r'✗ C3 '),
  ('BV-24-A4-khong-gian-ca-to', [(CSS, "  .kho-to-in.a4 .kho-lien { min-height: 262mm; }\n", "", 1)], r'✗ C4 '),
  ('VS-25-px-mat-bang-con', [(XEM, "<table><thead><tr><th className=\"t\">Nguyên liệu</th><th className=\"s\">1 phần</th><th className=\"s\">Cả mẻ</th></tr></thead>", "<table><thead><tr><th className=\"t\">Nguyên liệu</th><th className=\"s\">Cả mẻ</th></tr></thead>", 1)], r'✗ V2e '),
  # ── tờ gọn (dựng Chromium: 40 dòng A5 4 tờ → 3 tờ) ──
  ('VS-26-goc-tro-lai-anywhere', [(CSS, "sans-serif; overflow-wrap: break-word; }", "sans-serif; overflow-wrap: anywhere; }", 1)], r'✗ C7 '),
  ('BV-27-bo-mot-dong-o-lo-han', [(XEM, "<td className=\"n\">{d.so_lo", "<td>{d.so_lo", 1)], r'✗ C7 '),
  ('BV-28-cot-ten-mon-px-khong-nhan-cho-thua', [(XEM, "<thead><tr><th className=\"t\">Món</th>", "<thead><tr><th>Món</th>", 1)], r'✗ C7 '),
  # ── vòng sửa 1 (soát độc lập): chữ in đen · hạn thành phẩm có giờ · lô phiếu xuất · đơn vị giá ──
  ('BV-29-bo-mau-den-to-in', [(CSS, "  .kho-to-in, .kho-to-in * { visibility: visible; color: #000; }", "  .kho-to-in, .kho-to-in * { visibility: visible; }", 1)], r'✗ C8 '),
  ('BV-30-han-bang-dong-mat-gio', [(XEM, "{hanIn(d.han_dung)}</td>", "{ngay(d.han_dung)}</td>", 1)], r'✗ V2f '),
  ('VS-31-han-px-phan-B-mat-gio', [(XEM, "hạn ${hanIn(m.han_dung)}", "hạn ${ngay(m.han_dung)}", 1)], r'✗ V2f '),
  ('VS-32-gio-ca-cho-han-go-theo-ngay', [(XEM, "/T(?!23:59:59)\\d\\d:\\d\\d/", "/T\\d\\d:\\d\\d/", 1)], r'✗ V2f '),
  ('VS-37-gio-chi-cho-thanh-pham-tro-lai', [(XEM, "{hanIn(d.han_dung)}</td>", "{d.san_pham_id != null ? hanIn(d.han_dung) : ngay(d.han_dung)}</td>", 1)], r'✗ V2f '),
  ('BV-38-o-quan-ly-in-ten-nguoi-tu-duyet', [(XEM, "truong === 'nguoi_duyet' && p.nguoi_duyet === p.nguoi_tao && !p.duyet_quan_ly ? '' : ", "", 1)], r'✗ V6e '),
  ('VS-39-tu-duyet-xoa-ca-ten-nguoi-nhan', [(XEM, "truong === 'nguoi_duyet' && p.nguoi_duyet === p.nguoi_tao && !p.duyet_quan_ly ? ''", "p.nguoi_duyet === p.nguoi_tao && !p.duyet_quan_ly ? ''", 1)], r'✗ V6e '),
  ('VS-40-chu-quan-ly-tu-duyet-cung-trong', [(XEM, " && !p.duyet_quan_ly ? ''", " ? ''", 1)], r'✗ V6e '),
  ('BV-41-may-chu-khong-bao-vai-duyet', [('server/kho/duong.js', "  p.phieu.duyet_quan_ly = VAI_QUAN_LY.includes(vaiDuyet);\n", "", 1)], r'✗ V6e '),
  ('VS-42-moi-nguoi-duyet-deu-la-quan-ly', [('server/kho/duong.js', "p.phieu.duyet_quan_ly = VAI_QUAN_LY.includes(vaiDuyet);", "p.phieu.duyet_quan_ly = Boolean(vaiDuyet);", 1)], r'✗ V6e '),
  ('BV-33-may-chu-khong-tra-lo-px', [(D, ", lo: loDaTru(Number(t.nguyen_lieu_id))", "", 1)], r'✗ S6 '),
  ('VS-34-khong-gan-so-lo-cho-px', [('server/kho/duong.js', "[...(p.dong || []), ...(p.tong || []).flatMap((t) => t.lo || [])]", "p.dong || []", 1)], r'✗ S6 '),
  ('BV-35-px-khong-cot-lo', [(XEM, "{coLo && <th>Lô</th>}<th className=\"s\">Cần lấy</th>", "<th className=\"s\">Cần lấy</th>", 1),
    (XEM, "{coLo && <td className=\"n\">{loCua(n).length", "{false && <td className=\"n\">{loCua(n).length", 1)], r'✗ V2g '),
  ('BV-36-nhan-vien-thay-don-vi-gia', [(T, "'tong_thanh_tien', 'don_vi_gia'];", "'tong_thanh_tien'];", 1)], r'✗ S4 '),
]


def ban_sao(thay):
  """Chép server/ + client/src/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_khoin2_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  shutil.copytree(os.path.join(GOC, 'cong_cu', 'gia_lap'), os.path.join(tmp, 'cong_cu', 'gia_lap'))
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


def lenh(tmp):
  return ['node', os.path.join(GOC, 'cong_cu', 'thu_KHOIN2.js'), '--goc', tmp]


def chay(ten, thay, mau):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    r = subprocess.run(lenh(tmp), cwd=GOC, capture_output=True, text=True, timeout=300)
    ra = (r.stdout or '') + (r.stderr or '')
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if not re.search(r'\d+ đạt · \d+ hỏng', ra):
      return ten, 'LẠC', 'bài sập (không in dòng tổng): ' + (ra.strip().splitlines()[-1][:160] if ra.strip() else '')
    if r.returncode == 0:
      return ten, 'SỐNG', 'bài xanh trọn'
    if any('bài thử sập' in l for l in hong):
      return ten, 'LẠC', 'bài sập giữa chừng: ' + next(l for l in hong if 'bài thử sập' in l)[:140]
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
    m = re.search(r'(\d+) đạt · (\d+) hỏng', ra)
    return r.returncode == 0 and m is not None and m.group(2) == '0', (m.group(0) if m else ra[-200:])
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
