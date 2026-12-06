#!/usr/bin/env python3
"""QUET-2 — đột biến cho MỖI chỗ vá phần máy chủ: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/QUET-2/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/QUET-2/dot_bien.py --liet-ke      (chỉ in danh sách)
    python3 viec/QUET-2/dot_bien.py --help

Khuôn viec/VOUCHER-2/dot_bien.py: chép server/ + client/src + cong_cu/gia_lap ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink), thay chuỗi (mỗi
chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy cong_cu/thu_QUET2.js với `--may-chu <bản sao>/server` (giao diện: thu_QUET2b.js với `--client <bản sao>/client/src`).
BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt. Bài sập hoặc đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng server/ thật.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
M, RM = 'server/utils/manKhach.js', 'server/routes/man-khach.js'
TJ, BM, CV = 'client/src/pages/BanHang/tinh.js', 'client/src/pages/BanHang/BanHangMoi.jsx', 'client/src/pages/ManKhach/ManChonVoucher.jsx'
CD = 'client/src/pages/CaiDat/ManKhach.jsx'
MC, MT = 'client/src/pages/ManKhach/ManChay.jsx', 'client/src/pages/ManKhach/ManThu.jsx'

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗[, bài: 'MC' máy chủ (mặc định) | 'GD' giao diện])
DOT_BIEN = [
  # ── A1: chế độ chon_voucher, không lộ mã / SĐT ──
  ('BV-Q2-CHE-DO', [(M, '  if (!S || !S.ds.length) return goc;\n', '  return goc;\n', 1)], r'✗ T1 '),
  ('VS-Q2-TRA-MA-THE', [(M, '.map((v) => ({ id: v.id, mo_ta: v.mo_ta, chon:', '.map((v) => ({ id: v.id, code: v.code, mo_ta: v.mo_ta, chon:', 1)], r'✗ T1a '),
  ('VS-Q2-HIEN-MA', [(M, 'return v.ship ? `Voucher giảm phí giao${muc}` : `Voucher giảm${muc}`;', 'return `Voucher ${v.ma}`;', 1)], r'✗ T3a '),
  # ── A2: một nguồn — cùng khách giữ chọn của máy chủ ──
  ('VS-Q2-QUAY-DE', [(M, '  if (!S || S.phone !== phone) {\n', '  if (true) {\n', 1)], r'✗ T2a '),
  # ── A3: tối đa N, voucher hỏng bỏ ở nguồn chung, lời không mang mã ──
  ('VS-Q2-TRAN-N', [(M, 'else if (S.chon.length >= toiDa) return', 'else if (S.chon.length > toiDa) return', 1)], r'✗ T6 '),
  ('BV-Q2-BO-VOUCHER-LOI', [(M, 'S.chon = S.chon.filter((c) => !hong.some(', 'S.chon = S.chon.filter((c) => true || !hong.some(', 1)], r'✗ T5 '),
  ('VS-Q2-LOI-LO-MA', [(M, "String(l.error).replace(new RegExp(`Voucher\\\\s*${maIn(l.ma)}\\\\s*:?\\\\s*|${maIn(l.ma)}`, 'gi'), '').trim();", 'String(l.error);', 1)], r'✗ T5 '),
  # ── A4: khoá khi thu (QR và mọi cách trả) ──
  ('VS-Q2-DOI-KHI-THU', [(M, '  if (S.khoa || dangThu) return loi(409,', '  if (S.khoa) return loi(409,', 1)], r'✗ T7 '),
  ('BV-Q2-KHOA-THU', [(M, '  S.khoa = true;\n', '', 1)], r'✗ T15a '),
  ('BV-Q2-CHOT-SO-SANH', [(M, '  if (gui.size !== S.chon.length || S.chon.some(', '  if (false && S.chon.some(', 1)], r'✗ T15 '),
  ('VS-Q2-CHOT-HOA-THUONG', [(M, 'const gui = new Set((Array.isArray(chon) ? chon : []).map(maIn));', 'const gui = new Set(Array.isArray(chon) ? chon : []);', 1)], r'✗ T15a '),
  # soát vòng 1: so bằng tập — đưa lại ĐÚNG lỗi cũ (độ dài thô + includes)
  ('VS-Q2-CHOT-TRUNG', [(M, '  if (gui.size !== S.chon.length || S.chon.some((c) => !gui.has(c))) {', '  if ((Array.isArray(chon) ? chon : []).length !== S.chon.length || [...gui].some((c) => !S.chon.includes(c))) {', 1)], r'✗ T15d '),
  ('VS-Q2-THU-SAU-CHON', [(M, '  if (dangThu) {\n', '  if (dangThu && !laySong(quayId)) {\n', 1)], r'✗ T7 '),
  # soát vòng 1: voucher gõ ở ô mã (discount_code) — đường song song của câu 4
  ('BV-Q2-O-MA', [(M, ' : laVcOMa ? await tenDongVoucher({ ma: ct.discount_code }) : `Mã ${ct.discount_code}`;', ' : `Mã ${ct.discount_code}`;', 1)], r'✗ T7c '),
  ('VS-Q2-O-MA-LO-MA', [(M, 'laVcOMa ? await tenDongVoucher({ ma: ct.discount_code })', 'laVcOMa ? `Voucher ${ct.discount_code}`', 1)], r'✗ T7c '),
  ('BV-Q2-PHIEN-GIU', [(M, '{ tong: phien.tong, id: phien.id, taoLuc: phien.tao_luc }', '{ tong: phien.tong }', 1)], r'✗ T7a '),
  # ── A5: chỉ voucher của khách đang chọn; đổi khách xoá chọn; quay_id lạ ──
  ('BV-Q2-KIEM-CHU', [(M, "  if (!v) return loi(403, 'VOUCHER_KHONG_CUA_KHACH'", "  if (false) return loi(403, 'VOUCHER_KHONG_CUA_KHACH'", 1)], r'✗ T8 '),
  ('BV-Q2-XOA-DOI-KHACH', [(M, '  if (!S || S.phone !== phone) {\n', '  if (!S) {\n', 1)], r'✗ T8d '),
  ('VS-Q2-GIEO-NGOAI', [(M, '.map(maIn).filter((c) => ds.some((v) => v.code === c));', '.map(maIn);', 1)], r'✗ T8d '),
  ('VS-Q2-TAO-S-QUAY-LA', [(M, "async function baoGio(quayId, than, nguoi) {\n  if (!await queryOne(", "async function baoGio(quayId, than, nguoi) {\n  if (false && await queryOne(", 1)], r'✗ T8f '),
  # ── A6: công tắc ──
  ('BV-Q2-CONG-TAC', [(M, '  if (!await choKhachCham()) return loi(403,', '  if (false) return loi(403,', 1)], r'✗ T9a '),
  ('VS-Q2-CONG-TAC-MAC-DINH', [(M, "(await caiDat('man_khach_chon_voucher')) !== '0';", "(await caiDat('man_khach_chon_voucher')) === '1';", 1)], r'✗ T9b '),
  ('VS-Q2-TAT-HIEN-HET', [(M, 'S.ds.filter((v) => choCham || S.chon.includes(v.code))', 'S.ds.filter(() => true)', 1)], r'✗ T9 '),
  ('BV-Q2-KIEM-CAI-DAT', [(M, "  if ('man_khach_chon_voucher' in settings &&", "  if (false &&", 1)], r'✗ T9c '),
  # ── sống · nhịp chạm · cổng ──
  ('BV-Q2-CHUA-CO-GIO', [(M, '  if (!S) return { ...trangThaiChon(null), chua_co_gio: true };', '  if (!S) return trangThaiChon(null);', 1)], r'✗ T10a '),
  ('BV-Q2-SONG', [(M, 'bayMs() - S.luc <= SONG_GIAY * 1000 ? S : null', 'S', 1)], r'✗ T10 '),
  ('VS-Q2-NHIP-CHAM', [(M, 'if (bayMs() - truoc < NHIP_CHAM_MS) return', 'if (bayMs() - truoc < 0) return', 1)], r'✗ T16 '),
  ('BV-Q2-CONG-QUAY', [(RM, "router.post('/quay/gio', authenticate, bao(", "router.post('/quay/gio', bao(", 1)], r'✗ T11 '),
  ('BV-Q2-CONG-MAN', [(RM, "router.post('/voucher', canKhoaMan, bao(", "router.post('/voucher', (req, _r, n) => { req.manKhach = { id: 0, quay_id: '' }; n(); }, bao(", 1)], r'✗ T11 '),
  # ── giao diện (thu_QUET2b.js, --client <bản sao>/client/src) ──
  ('BV-Q2-GD-BAO-GIO-NAP', [(TJ, 'if (qr || !khach?.phone || !gio.length || layGoiNap(gio)) return null;', 'if (qr || !khach?.phone || !gio.length) return null;', 1)], r'✗ T13a ', 'GD'),
  ('VS-Q2-GD-BAO-GIO-QR', [(TJ, 'if (qr || !khach?.phone || !gio.length || layGoiNap(gio)) return null;', 'if (!khach?.phone || !gio.length || layGoiNap(gio)) return null;', 1)], r'✗ T13a ', 'GD'),
  ('VS-Q2-GD-LAN-BANG', [(TJ, '!(Number(kq.lan) > lanDaBiet)', '!(Number(kq.lan) >= lanDaBiet)', 1)], r'✗ T12a ', 'GD'),
  ('BV-Q2-GD-LAN', [(TJ, ' || !(Number(kq.lan) > lanDaBiet)) return null;', ') return null;', 1)], r'✗ T12a ', 'GD'),
  ('BV-Q2-GD-VE-NULL', [(CV, "export default function ManChonVoucher({ cv, onCham, dang = null, bao = '' }) {\n", "export default function ManChonVoucher({ cv, onCham, dang = null, bao = '' }) {\n  return null;\n", 1)], r'✗ T14 ', 'GD'),
  ('VS-Q2-GD-DAY-TAT-HET', [(CV, 'disabled={!t.chon && day}', 'disabled={day}', 1)], r'✗ T14f ', 'GD'),
  ('VS-Q2-GD-TAT-VAN-CHAM', [(CV, '    return cv.cho_cham\n', '    return true\n', 1)], r'✗ T14g ', 'GD'),
  ('VS-Q2-GD-TU-TRU', [(CV, '{vnd(cv.tong)}', '{vnd(cv.tam_tinh - (cv.giam || []).reduce((s, g) => s + g.tien, 0))}', 1)], r'✗ T14d ', 'GD'),
  ('BV-Q2-GD-CHOT', [(BM, 'xetChotVoucher(await manKhach.chotVoucher(vcChon))', 'xetChotVoucher({})', 1)], r'✗ N3 ', 'GD'),
  # soát vòng 1: quyết định lúc bấm thu + báo lại giỏ là hàm thuần (trước: dò chuỗi, `if (false && …)` vẫn xanh)
  ('VS-Q2-GD-CHOT-VO-HIEU', [(BM, '        if (d) {\n', '        if (false && d) {\n', 1)], r'✗ N3 ', 'GD'),
  ('BV-Q2-GD-CHOT-DUNG', [(TJ, "  if (!l || l.code !== 'VOUCHER_VUA_DOI') return null;\n", '  return null;\n', 1)], r'✗ T15f ', 'GD'),
  ('VS-Q2-GD-CHOT-CHAN-BAN', [(TJ, "  if (!l || l.code !== 'VOUCHER_VUA_DOI') return null;\n", '  if (!l) return null;\n', 1)], r'✗ T15g ', 'GD'),
  ('VS-Q2-GD-CHOT-NAP', [(TJ, '!!coManKhach && !laNap;', '!!coManKhach;', 1)], r'✗ T15e ', 'GD'),
  ('BV-Q2-GD-BAO-LAI', [(TJ, "!!kq && kq.chua_co_gio === true;", 'false;', 1)], r'✗ T10b ', 'GD'),
  ('VS-Q2-GD-HOI-NAP', [(BM, '&& !qr && !layGoiNap(gio);', '&& !qr;', 1)], r'✗ N5a ', 'GD'),
  # soát vòng 2: hai chiều đồng bộ quầy ↔ máy chủ là hàm thuần + khoá lúc thu theo bản đang có
  ('VS-Q2-GD-LAT-TAI-CHO', [(BM, '    if (!latQuaMayChu(coManKhach)) { latTaiCho(code); return; }\n', '    if (true) { latTaiCho(code); return; }\n', 1)], r'✗ N4 ', 'GD'),
  ('BV-Q2-GD-NHAN-NHIP', [(BM, "      else if (viec === 'nhan') nhanVc(luot, r.kq);\n", '', 1)], r'✗ N5 ', 'GD'),
  ('BV-Q2-GD-LAT-MAY-CHU', [(TJ, 'export const latQuaMayChu = (coManKhach) => !!coManKhach;', 'export const latQuaMayChu = () => false;', 1)], r'✗ T12c ', 'GD'),
  ('VS-Q2-GD-LAT-MANG-LA-LOI', [(TJ, "  if (!r?.loi) return 'tai_cho';\n", '', 1)], r'✗ T12d ', 'GD'),
  ('VS-Q2-GD-LAT-KHONG-BAO-LAI', [(TJ, "  if (r?.loi?.code === 'KHONG_CON_GIO') return 'tai_cho_bao_lai';\n", '', 1)], r'✗ T12d ', 'GD'),
  ('BV-Q2-GD-HOI-NHAN', [(TJ, "  return r?.kq ? 'nhan' : null;\n", '  return null;\n', 1)], r'✗ T12e ', 'GD'),
  ('VS-Q2-GD-NHIP-CHAM', [(TJ, 'export const NHIP_HOI_VC_MS = 1500;', 'export const NHIP_HOI_VC_MS = 3000;', 1)], r'✗ T12f ', 'GD'),
  ('BV-Q2-GD-CHON-LAI', [(BM, ' setVcLoi({}); setLanBaoGio((n) => n + 1); };', ' setVcLoi({}); };', 1)], r'✗ N8 ', 'GD'),
  ('VS-Q2-CHOT-THEO-SONG', [(M, '  const S = boNhoChonVc.get(quayId);   // khoá theo bản ĐANG CÓ', '  const S = laySong(quayId);   // khoá theo bản ĐANG CÓ', 1)], r'✗ T15h '),
  # vòng sửa 4 (soát vòng 3): phần nối ở quầy — m1…m7 của người soát + MỘT cổng nhận + phí giao + lật khi giỏ quá hạn
  ('BV-Q2-GD-NHAN-BAO-GIO', [(BM, '      if (r.kq) nhanVc(luot, r.kq);\n    }, DO_TRE_TINH_MS);', '    }, DO_TRE_TINH_MS);', 1)], r'✗ N9 ', 'GD'),
  ('BV-Q2-GD-PHU-THUOC', [(BM, '}, [khoaGio, !!qr, coManKhach, lanBaoGio]);', '}, [khoaGio, !!qr, coManKhach]);', 1)], r'✗ N9 ', 'GD'),
  ('BV-Q2-GD-FINALLY', [(BM, 'dangGuiRef.current = false; setDangGui(false); setLanBaoGio((n) => n + 1);', 'dangGuiRef.current = false; setDangGui(false);', 1)], r'✗ N10 ', 'GD'),
  ('VS-Q2-GD-LUOT-BO', [(TJ, '  if (luot !== luotHienTai) return null;\n', '', 1)], r'✗ T12g ', 'GD'),
  ('BV-Q2-GD-LUOT-TANG', [(BM, 'const boVoucher = () => { luotVc.current++; ', 'const boVoucher = () => { ', 1)], r'✗ N8 ', 'GD'),
  ('BV-Q2-GD-HOI-NGAY', [(MC, 'setDang(null); hoiNgay.current();', 'setDang(null);', 1)], r'✗ N6 ', 'GD'),
  ('VS-Q2-GD-HOI-QR', [(BM, '&& !qr && !layGoiNap(gio);', '&& !layGoiNap(gio);', 1)], r'✗ N5a ', 'GD'),
  ('VS-Q2-GD-EP-BO', [(TJ, 'nhanChonMayChu(ep ? -Infinity : lanDaBiet, kq)', 'nhanChonMayChu(lanDaBiet, kq)', 1)], r'✗ T12g ', 'GD'),
  ('VS-Q2-GD-409-TU-GAN', [(BM, 'nhanVc(luotThu, { chon: d.chon, ly_do: d.loi, lan: d.lan }, true);', 'setVcChon(d.chon || vcChon);', 1)], r'✗ N3 ', 'GD'),
  ('BV-Q2-GD-NHAN-CONG', [(BM, 'nhanTraLoi({ luot, luotHienTai: luotVc.current,', 'nhanTraLoi({ luot, luotHienTai: luot,', 1)], r'✗ N10 ', 'GD'),
  ('BV-Q2-GD-PHI-GIAO-CV', [(CV, '        {cv.phi_giao > 0 && <div className="mk-dong"><span>Phí giao</span><span>{vnd(cv.phi_giao)}</span></div>}\n', '', 1)], r'✗ T14k ', 'GD'),
  ('BV-Q2-GD-PHI-GIAO-THU', [(MT, '        {thu.phi_giao > 0 && <div className="mk-dong"><span>Phí giao</span><span>{vnd(thu.phi_giao)}</span></div>}\n', '', 1)], r'✗ T14l ', 'GD'),
  ('BV-Q2-PHI-GIAO', [(M, 'hien.phi_giao = Math.round((ct.shipping_fee || 0) + (ct.giam_ship || 0));', 'hien.phi_giao = 0;', 1)], r'✗ T17 '),
  ('VS-Q2-PHI-GIAO-THU', [(M, 'tam_tinh: h.tam_tinh, phi_giao: h.phi_giao || 0, giam:', 'tam_tinh: h.tam_tinh, giam:', 1)], r'✗ T17 '),
  ('BV-Q2-LAT-HET-HAN', [(M, 'const S = tuQuay ? boNhoChonVc.get(quayId) : laySong(quayId);', 'const S = laySong(quayId);', 1)], r'✗ T18 '),
  ('VS-Q2-LAT-HET-HAN-MAN', [(M, 'const S = tuQuay ? boNhoChonVc.get(quayId) : laySong(quayId);', 'const S = boNhoChonVc.get(quayId);', 1)], r'✗ T18 '),
  ('BV-Q2-GD-CONG-TAC', [(CD, ", man_khach_chon_voucher: choChon ? '1' : '0' } });", " } });", 1)], r'✗ N7 ', 'GD'),
  ('VS-Q2-GD-CONG-TAC-MAC-DINH', [(CD, "s.man_khach_chon_voucher !== '0'", "s.man_khach_chon_voucher === '1'", 1)], r'✗ N7 ', 'GD'),
]

BAI = {'MC': 'thu_QUET2.js', 'GD': 'thu_QUET2b.js'}
TONG = r'\d+ đạt · \d+ hỏng'


def ban_sao(thay):
  """Chép server/ + cong_cu/gia_lap ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_quet2_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules', '*.db'))
  shutil.copytree(os.path.join(GOC, 'cong_cu', 'gia_lap'), os.path.join(tmp, 'cong_cu', 'gia_lap'))
  shutil.copytree(os.path.join(GOC, 'client', 'src'), os.path.join(tmp, 'client', 'src'))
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


def chay_bai(tmp, bai='MC'):
  co = ['--may-chu', os.path.join(tmp, 'server')] if bai == 'MC' else ['--client', os.path.join(tmp, 'client', 'src')]
  r = subprocess.run(['node', os.path.join(GOC, 'cong_cu', BAI[bai])] + co, cwd=GOC, capture_output=True, text=True, timeout=400)
  return r, re.sub(r'\x1b\[\d+m', '', (r.stdout or '') + (r.stderr or ''))


def chay(ten, thay, mau, bai='MC'):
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
    m = re.search(r'(\d+) đạt · (\d+) hỏng', ra)
    return r.returncode == 0 and m is not None and m.group(2) == '0', (m.group(0) if m else ra[-200:])
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  if '--liet-ke' in sys.argv:
    for d in DOT_BIEN: print(f'{d[0]:28} → {BAI[(d + ("MC",))[3]]} · mẫu {d[2]}')
    sys.exit(0)
  ten = [a for a in sys.argv[1:] if not a.startswith('--')]
  lam = [d for d in DOT_BIEN if not ten or d[0] in ten]
  if ten and len(lam) != len(set(ten)):
    print('✗ tên lạ: ' + ', '.join(sorted(set(ten) - {d[0] for d in lam}))); sys.exit(2)
  for bai in sorted({(d + ('MC',))[3] for d in lam}):
    ok, tom = doi_chung(bai)
    print(f'ĐỐI CHỨNG {BAI[bai]} (bản sao chưa đột biến): {"xanh" if ok else "ĐỎ"} — {tom}')
    if not ok:
      print('✗ đối chứng đỏ — kết quả đột biến vô nghĩa'); sys.exit(2)
  with ThreadPoolExecutor(max_workers=4) as ex:
    kq = list(ex.map(lambda d: chay(*d), lam))
  for t, tt, ly in kq: print(f'  {tt:5} {t:28} {ly}')
  bat = sum(1 for _, tt, _ in kq if tt == 'BẮT')
  print(f'\nĐỘT BIẾN QUET-2: {bat}/{len(kq)} bị bắt')
  sys.exit(0 if bat == len(kq) else 1)
