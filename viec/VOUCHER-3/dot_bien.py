#!/usr/bin/env python3
"""VOUCHER-3 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/VOUCHER-3/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/VOUCHER-3/dot_bien.py --liet-ke      (chỉ in danh sách)
    python3 viec/VOUCHER-3/dot_bien.py --help

Khuôn viec/VOUCHER-2/dot_bien.py: chép server/ + client/src/ + cong_cu/gia_lap/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink),
thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy bài của đột biến (cột thứ tư, mặc định 'v2'):
  v2 = cong_cu/thu_VOUCHER2.js --may-chu <bản sao>/server
  gl = cong_cu/thu_gia_lap.js --gia-lap <bản sao>/cong_cu/gia_lap --chi-du-lieu-tay   (bất biến I20 — ca dữ liệu tay; khuôn viec/LUOI-1/dot_bien.py)
  ds = cong_cu/thu_DOISOAT1.js --may-chu <bản sao>/server   (doiSoat.js nạp bat_bien.js của bản sao)
ĐỐI CHỨNG chạy MỖI bài mà các đột biến được chọn dùng.
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng server/ thật.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
O, U, V = 'server/routes/orders.js', 'server/utils/uuDai.js', 'server/utils/voucherCode.js'
D, ST, G = 'server/utils/donApp.js', 'server/routes/settings.js', 'server/utils/giuCho.js'
MK = 'server/utils/manKhach.js'
BB, DS = 'cong_cu/gia_lap/bat_bien.js', 'server/utils/doiSoat.js'
CV, BM, MV = 'client/src/pages/BanHang/ChipVoucher.jsx', 'client/src/pages/BanHang/BanHangMoi.jsx', 'client/src/pages/CaiDat/MauVoucher.jsx'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗[, bài: 'v2' | 'gl' | 'ds'])
DOT_BIEN = [
  # ── (1) MỘT nguồn số voucher / đơn ──
  ('BV-V3-TRAN-ORDERS', [(O, 'vouchers.length <= VOUCHER_TOI_DA.tran && vouchers.every(', 'vouchers.length <= 20 && vouchers.every(', 1)], r'✗ V3-1a '),
  ('BV-V3-TRAN-DONAPP', [(D, 'b.vouchers.length <= VOUCHER_TOI_DA.tran', 'b.vouchers.length <= 10', 1)], r'✗ V3-1a '),
  ('BV-V3-TRAN-CAIDAT', [(ST, '&& Number(settings.voucher_toi_da) <= VOUCHER_TOI_DA.tran)', '&& Number(settings.voucher_toi_da) <= 10)', 1)], r'✗ V3-1a '),
  ('VS-V3-TRAN-CONG-MOT', [(ST, '&& Number(settings.voucher_toi_da) <= VOUCHER_TOI_DA.tran)', '&& Number(settings.voucher_toi_da) <= VOUCHER_TOI_DA.tran + 1)', 1)], r'✗ V3-1d '),
  ('BV-V3-MACDINH-MAY-CHU', [(V, '? n : VOUCHER_TOI_DA.mac_dinh;', '? n : 3;', 1)], r'✗ V3-1b '),
  ('BV-V3-GET-N', [(ST, '    settingsObj.voucher_toi_da = String(await layToiDaVoucher());\n', '', 1)], r'✗ V3-1b '),
  ('BV-V3-TRAN-MAUVOUCHER', [(MV, 'max={tran}', 'max="10"', 1)], r'✗ V3-1c '),
  ('BV-V3-N-QUAY-MAY-CHU', [(BM, 'Number(caiDatHoaDon.voucher_toi_da) || 0;', 'Number(caiDatHoaDon.voucher_toi_da_cu) || 3;', 1)], r'✗ V3-X5 N mặc định'),
  # ── (3) phiên CK xét lượt của mã trong giao dịch ──
  ('BV-V3-GIU-LUOT', [(G, 'const daTieu = vc.find(voucherDaDung);', "const daTieu = vc.find((g) => g.trang_thai !== 'available');", 1)], r'✗ V3-3a '),
  ('VS-V3-GIU-LUOT-LON-HON', [(V, 'Number(v.used_count) >= Number(v.usage_limit));', 'Number(v.used_count) > Number(v.usage_limit));', 1)], r'✗ V3-3'),
  # ── (5) voucher theo món không phụ thuộc thứ tự giỏ ──
  ('BV-V3-THU-TU', [(U, '[...v.dong].sort((a, b) => soPhu(a) - soPhu(b) || (phu(a) < phu(b) ? -1 : phu(a) > phu(b) ? 1 : 0))', 'v.dong', 1)], r'✗ V3-5a '),
  ('VS-V3-HOA-THEO-VI-TRI', [(U, '|| (phu(a) < phu(b) ? -1 : phu(a) > phu(b) ? 1 : 0))', '|| a - b)', 1)], r'✗ V3-5f '),
  ('VS-V3-SAU-THEO-GUI', [(U, 'const sau = thuTu.slice(k + 1).filter((j) => vouchers[j].dong);', 'const sau = vouchers.map((x, j) => j).slice(i + 1).filter((j) => vouchers[j].dong);', 1)], r'✗ V3-5c '),
  # ── (6) voucher 0đ không bao giờ bị tiêu ──
  ('BV-V3-0D-TAO-DON', [(O, '    const loi0d = boVoucher0d(finalShippingFee);\n    if (loi0d) return res.status(400).json(loi0d);\n', '', 1)], r'✗ V3-6'),
  ('BV-V3-KHONG-GIAM-CA-DON', [(O, 'dsVoucher.findIndex((v, j) => !(uuDai.giam_voucher[j] > 0))', 'dsVoucher.findIndex((v, j) => v.dong && !v.ship && !(uuDai.giam_voucher[j] > 0))', 1)], r'✗ V3-6b '),
  ('BV-V3-KHONG-GIAM-SHIP', [(O, 'dsVoucher.findIndex((v, j) => !(uuDai.giam_voucher[j] > 0))', 'dsVoucher.findIndex((v, j) => !v.ship && !(uuDai.giam_voucher[j] > 0))', 1)], r'✗ V3-6c '),
  ('BV-V3-CAU-0D', [(O, 'const hetMon = !!v.dong && !v.ship && !(coSo > 0);', 'const hetMon = true;', 1)], r'✗ V3-6a '),
  ('BV-V3-HET-MON-CON', [(U, 'co_so[i] = v.dong ? v.dong.reduce((s, d) => s + conDong[d], 0) : con;', 'co_so[i] = v.dong ? Math.min(con, v.dong.reduce((s, d) => s + conDong[d], 0)) : con;', 1)], r'✗ V3-6h '),
  ('VS-V3-0D-TRUOC-AHA', [(O, '      const loiAha = boVoucher0d(finalShippingFee - giamAha);', '      const loiAha = null;', 1)], r'✗ V3-6e mã Ahamove'),
  # ── vòng soát 2: tạo phiên 0đ → 400; ngưỡng 0đ / 1đ (K5); voucher ĐÃ chọn mà lỗi trong vouchers_xet ──
  ('VS-V3-TAO-PHIEN-MEM', [(O, '        else if (!phien || phien.chiTinh) return l;\n', '        else if (!phien) return l;\n', 1)], r'✗ V3-7a '),
  ('VS-V3-NGUONG-1D', [(O, 'dsVoucher.findIndex((v, j) => !(uuDai.giam_voucher[j] > 0))', 'dsVoucher.findIndex((v, j) => !(uuDai.giam_voucher[j] > 1))', 1)], r'✗ V3-7c '),
  ('VS-V3-XET-NGUONG-1D', [(O, 'const l = u.giam_voucher[i] > 0 ? null', 'const l = u.giam_voucher[i] > 1 ? null', 1)], r'✗ V3-7b '),
  ('VS-V3-XET-BO-DA-CHON-LOI', [(O, '  for (const l of kv.loi) ra.set(String(l.ma).toUpperCase(), { ma: l.ma, dung_duoc: false, ly_do: l.ly_do, code: l.code });\n', '', 1)], r'✗ V3-7d '),
  # ── vòng sửa 4 (soát vòng 3): vòng bỏ 0đ bỏ HẾT; tính lại theo phí đã trừ mã Ahamove; ô mã cũ 0đ MỀM ──
  ('VS-V3-BO-0D-MOT-LAN', [(O, '        dsVoucher.splice(i, 1);\n        uuDai = uuDaiVoiPhi(phi);\n', '        dsVoucher.splice(i, 1);\n        uuDai = uuDaiVoiPhi(phi);\n        break;\n', 1)], r'✗ V3-7f '),
  ('VS-V3-PHI-BO-0D', [(O, '        dsVoucher.splice(i, 1);\n        uuDai = uuDaiVoiPhi(phi);\n', '        dsVoucher.splice(i, 1);\n        uuDai = uuDaiVoiPhi(finalShippingFee);\n', 1)], r'✗ V3-6i '),
  ('VS-V3-OMA-0D-CUNG', [(O, '        if (v.code.toUpperCase() === voucherOMa) { maLoi = { error: l.error, code: l.code }; voucherOMa = null; }\n        else if (phien?.tinhThu)', '        if (phien?.tinhThu)', 1)], r'✗ V3-7h '),
  ('VS-V3-CHOT-PHIEN-CUNG', [(O, '        else if (!phien || phien.chiTinh) return l;\n', '        else return l;\n', 1)], r'✗ V3-6g '),
  # ── mờ + lý do: máy chủ (tinh-thu / App / màn khách) ──
  ('BV-V3-XET-TINH-THU', [(O, 'voucher_loi: kv.loi, vouchers_xet: vouchersXet,', 'voucher_loi: kv.loi,', 1)], r'✗ V3-X1 '),
  ('BV-V3-LY-DO-0D', [(O, 'const l = u.giam_voucher[i] > 0 ? null : loiVoucher0d(x.v, u.co_so[i]);', 'const l = null;', 1)], r'✗ V3-X1 0đ'),
  ('VS-V3-XET-KHONG-DEM', [(O, 'const dem = { so: dsVoucher.length, phanTram:', 'const dem = { so: 0, phanTram:', 1)], r'✗ V3-X1 đủ N'),
  ('BV-V3-XET-APP', [(D, '      vouchers_xet: (ct.vouchers_xet || []).map(', '      vouchers_xet_bo: (ct.vouchers_xet || []).map(', 1)], r'✗ V3-X3 '),
  ('BV-V3-MAN-KHACH-CHAN', [(MK, 'else if (mo) return loi(409, mo.code, mo.ly_do);', 'else if (false) return null;', 1)], r'✗ V3-X4 màn khách: lật'),
  ('BV-V3-MAN-KHACH-LY-DO', [(MK, '...Object.fromEntries(Object.entries(S.mo || {}).map(([c, m]) => [c, m.ly_do])), ', '', 1)], r'✗ V3-X4 quầy hỏi chọn'),
  ('BV-V3-MAN-KHACH-THE-LY-DO', [(MK, 'loi: S.loi[v.code] || S.mo?.[maIn(v.code)]?.ly_do || null', 'loi: S.loi[v.code] || null', 1)], r'✗ V3-X4 màn khách \(trangThai\)'),
  # ── mờ + lý do: màn Bán hàng ──
  ('BV-V3-CHIP-MO', [(CV, 'disabled={!dangChon && (mo || (toiDa > 0 && chon.length >= toiDa))}', 'disabled={!dangChon && toiDa > 0 && chon.length >= toiDa}', 1)], r'✗ V3-X5 chip voucher'),
  # ── vòng soát 1: tải Cài đặt hỏng (N chưa biết = 0) → quầy KHÔNG chặn ──
  ('BV-V3-N-CHUA-BIET-CHIP', [(CV, '(toiDa > 0 && chon.length >= toiDa)', 'chon.length >= toiDa', 1)], r'✗ V3-X6 tải Cài đặt hỏng'),
  ('BV-V3-N-CHUA-BIET-LAT', [(BM, 'toiDaVoucher > 0 && c.length >= toiDaVoucher ? c', 'c.length >= toiDaVoucher ? c', 1)], r'✗ V3-X6 bấm chip'),
  ('VS-V3-CHIP-MO-VAN-CHON', [(BM, '    if (!vcChon.includes(code) && xetVc[code]?.dung_duoc === false) return;', '    if (false) return;', 1)], r'✗ V3-X5 ngay sau bấm chip mờ'),
  # ── NEO LẠI 10 đột biến của viec/VOUCHER-2/dot_bien.py mà VOUCHER-3 làm lạc (chuỗi neo đã đổi; viec/VOUCHER-2 ngoài Phạm vi) — cùng phép, cùng ca bắt ──
  ('VS-V3-N-NOI', [(O, 'dem.so >= dem.toiDa ?', 'dem.so > dem.toiDa ?', 1)], r'✗ C2 '),
  ('VS-V3-PHAN-TRAM-HAI', [(O, 'dem.phanTram >= 1 ?', 'dem.phanTram >= 2 ?', 1)], r'✗ C8 '),
  ('VS-V3-SHIP-LA-PHAN-TRAM', [(O, 'if (!x.v.ship && x.v.loai === "percent") dem.phanTram++;', 'if (x.v.loai === "percent") dem.phanTram++;', 1)], r'✗ E6 '),
  ('VS-V3-PHAN-TRAM-TRUOC', [(U, "(vouchers[a].loai === 'fixed' ? 0 : 1) - (vouchers[b].loai === 'fixed' ? 0 : 1)", "(vouchers[a].loai === 'fixed' ? 1 : 0) - (vouchers[b].loai === 'fixed' ? 1 : 0)", 1)], r'✗ C1 '),
  ('BV-V3-Q24-CON-DONG', [(U, '      const t = Math.min(tru, conDong[j]); conDong[j] -= t; tru -= t;\n', '', 1)], r'✗ Q24a '),
  ('VS-V3-Q24-CA-DON-TRU', [(U, '    if (!v.dong) return;\n', '', 1), (U, 'for (const j of [...v.dong].sort(', 'for (const j of [...(v.dong || dong.map((_, n) => n))].sort(', 1)], r'✗ V3-5e '),
  ('BV-V3-Q24-BAO', [(O, 'dsVoucher.findIndex((v, j) => !(uuDai.giam_voucher[j] > 0))', 'dsVoucher.findIndex(() => false)', 1)], r'✗ Q24a '),
  ('VS-V3-Q24-NGUONG', [(O, '!(uuDai.giam_voucher[j] > 0))', '!(uuDai.giam_voucher[j] > 10000))', 1)], r'✗ Q24d '),
  ('VS-V3-Q24-TINH-THU-CUNG', [(O, '        else if (phien?.tinhThu) kv.loi.push(l);\n', '', 1)], r'✗ Q24c '),
  ('VS-V3-GIU-CA-CHINH-NO', [(O, 'boPhienId: phien?.id || null };', 'boPhienId: null };', 1)], r'✗ Q16a CHÍNH'),
  # ── (4) bất biến I20 (cong_cu/gia_lap/bat_bien.js) + đối soát (server/utils/doiSoat.js) ──
  ('BV-V3-I20-SHIP', [(BB, '      if (Math.abs(so(r.ship) - so(r.giam_ship)) > 0.5) lech.push(', '      if (false) lech.push(', 1)], r'✗ I20 voucher ship 8\.000', 'gl'),
  ('BV-V3-I20-MON', [(BB, '        if (Math.abs(con - so(r.mon)) > 0.5) lech.push(', '        if (false) lech.push(', 1)], r'✗ I20 không mã chung: tổng giảm 30\.001', 'gl'),
  ('VS-V3-I20-NOI-BANG', [(BB, '        if (Math.abs(con - so(r.mon)) > 0.5) lech.push(', '        if (so(r.mon) > con + 0.5) lech.push(', 1)], r'✗ I20 không mã chung: tổng giảm 30\.001', 'gl'),
  ('BV-V3-I20-MA-CHUNG', [(BB, '      } else if (so(r.mon) > con + 0.5) lech.push(', '      } else if (false) lech.push(', 1)], r'✗ I20 có mã chung: voucher món 10\.000', 'gl'),
  ('BV-V3-I20-KHONG-VOUCHER', [(BB, '      if (!so(r.n)) return so(r.giam_ship) > 0 ? [', '      if (!so(r.n)) return false ? [', 1)], r'✗ I20 giảm phí giao không có voucher ship', 'gl'),
  ('VS-V3-I20-AM', [(BB, 'WHEN g.so_tien_giam < 0 OR g.so_tien_giam <> ROUND', 'WHEN g.so_tien_giam <> ROUND', 1)], r'✗ I20 số voucher âm', 'gl'),
  ('VS-V3-I20-HOAN', [(BB, "WHERE o.status NOT IN ('cancelled', 'refunded') GROUP BY o.id", "WHERE o.status <> 'cancelled' GROUP BY o.id", 1)], r'✗ I20 đơn đã hoàn', 'gl'),
  # V3-4 (thu_VOUCHER2): I20 trên đơn THẬT — ghi lúc tiêu lệch 1đ so với số giảm tính ra (ship / món) phải bị I20 bắt
  ('VS-V3-I20-GHI-SHIP', [(O, 'so_tien_giam = ?\n          WHERE id = ? AND status = \'available\'`, [orderId, now, uuDai.giam_voucher[i], v.grant_id])', 'so_tien_giam = ?\n          WHERE id = ? AND status = \'available\'`, [orderId, now, uuDai.giam_voucher[i] + (v.ship ? 1 : 0), v.grant_id])', 1)], r'✗ V3-4 '),
  ('VS-V3-I20-GHI-MON', [(O, 'so_tien_giam = ?\n          WHERE id = ? AND status = \'available\'`, [orderId, now, uuDai.giam_voucher[i], v.grant_id])', 'so_tien_giam = ?\n          WHERE id = ? AND status = \'available\'`, [orderId, now, uuDai.giam_voucher[i] + (v.ship ? 0 : 1), v.grant_id])', 1)], r'✗ V3-4 '),
  ('BV-V3-I20-KHOA', [(DS, "  I20: [[/^đơn (\\S+): /, 'ky', donMoiNhat]],\n", '', 1)], r'✗ C4 I20', 'ds'),
  ('BV-V3-I20-MOC', [(DS, "  I20: '2026-11-15',", "  I20: null,", 1)], r'✗ C4 I20', 'ds'),
]

BAI = {'v2': 'thu_VOUCHER2.js', 'gl': 'thu_gia_lap.js', 'ds': 'thu_DOISOAT1.js'}
CO = {'v2': ['--may-chu', 'server'], 'gl': ['--gia-lap', 'cong_cu/gia_lap', '--chi-du-lieu-tay'], 'ds': ['--may-chu', 'server']}
bai_cua = lambda d: d[3] if len(d) > 3 else 'v2'


def ban_sao(thay):
  """Chép server/ + client/src/ + cong_cu/gia_lap/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_voucher3_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
  shutil.copytree(os.path.join(GOC, 'cong_cu', 'gia_lap'), os.path.join(tmp, 'cong_cu', 'gia_lap'))   # Đối soát (doiSoat.js) nạp bat_bien.js tương đối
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


def chay_bai(tmp, bai='v2'):
  co = [x if x.startswith('--') else os.path.join(tmp, x) for x in CO[bai]]
  r = subprocess.run(['node', os.path.join(GOC, 'cong_cu', BAI[bai])] + co, cwd=GOC, capture_output=True, text=True, timeout=600)
  return r, re.sub(r'\x1b\[\d+m', '', (r.stdout or '') + (r.stderr or ''))


TONG = r'\d+ đạt · \d+ hỏng'


def chay(ten, thay, mau, bai='v2'):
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
    return ten, 'LẠC', 'quá hạn 600 s'
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


def doi_chung(bai='v2'):
  tmp, _ = ban_sao([])
  try:
    r, ra = chay_bai(tmp, bai)
    m = re.search(r'(\d+) đạt · (\d+) hỏng', ra)
    return r.returncode == 0 and m is not None and m.group(2) == '0', (m.group(0) if m else ra[-200:])
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  if '--liet-ke' in sys.argv:
    for d in DOT_BIEN: print(f'{d[0]:28} → {BAI[bai_cua(d)]} · mẫu {d[2]}')
    sys.exit(0)
  ten = [a for a in sys.argv[1:] if not a.startswith('--')]
  lam = [d for d in DOT_BIEN if not ten or d[0] in ten]
  if ten and len(lam) != len(set(ten)):
    print('✗ tên lạ: ' + ', '.join(sorted(set(ten) - {d[0] for d in lam}))); sys.exit(2)
  for b in sorted({bai_cua(d) for d in lam}):
    ok, tom = doi_chung(b)
    print(f'ĐỐI CHỨNG {BAI[b]} (bản sao chưa đột biến): {"xanh" if ok else "ĐỎ"} — {tom}')
    if not ok:
      print('✗ đối chứng đỏ — kết quả đột biến vô nghĩa'); sys.exit(2)
  with ThreadPoolExecutor(max_workers=4) as ex:
    kq = list(ex.map(lambda d: chay(*d), lam))
  for t, tt, ly in kq: print(f'  {tt:5} {t:28} {ly}')
  bat = sum(1 for _, tt, _ in kq if tt == 'BẮT')
  print(f'\nĐỘT BIẾN VOUCHER-3: {bat}/{len(kq)} bị bắt')
  sys.exit(0 if bat == len(kq) else 1)
