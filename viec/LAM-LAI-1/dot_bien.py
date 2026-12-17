#!/usr/bin/env python3
"""LAM-LAI-1 — đột biến cho MỖI chỗ vá: VS- (vá sai cách) và BV- (bỏ vá). Chạy ở GỐC kho:
    python3 viec/LAM-LAI-1/dot_bien.py [tên...]      (không tên = chạy hết; có ĐỐI CHỨNG trước)
    python3 viec/LAM-LAI-1/dot_bien.py --liet-ke      (chỉ in danh sách)
    python3 viec/LAM-LAI-1/dot_bien.py --help

Khuôn viec/XOA-TB-1/dot_bien.py: chép server/ + client/src/ ra thư mục tạm (BẢN CHÉP THẬT — chỉ node_modules nối symlink; đích ghi kiểm realpath
nằm trong thư mục tạm, K5), thay chuỗi (mỗi chuỗi phải khớp ĐÚNG số lần ghi sẵn — không khớp là HỎNG, K3), chạy cong_cu/thu_LAMLAI1.js
`--may-chu <bản sao>/server` (bài đọc client/src cạnh server của bản sao). BẮT = thoát ≠ 0 VÀ có dòng `✗` khớp mẫu ĐÚNG ca phải bắt.
Bài sập / đỏ không khớp mẫu = LẠC. Xanh trọn = SỐNG. Không đụng server/ thật.
"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
LL, DL, PS, BH = 'server/kho/lamLai.js', 'server/kho/duongLamLai.js', 'server/kho/phatSinh.js', 'server/kho/banHang.js'
KD, VD, HD, RP = 'server/kho/duLieu.js', 'server/viec/duLieu.js', 'server/utils/hangDoiIn.js', 'server/routes/reports.js'
CL, IP = 'client/src/utils/lamLai.js', 'client/src/utils/inPhieu.js'
KC, XP = 'client/src/pages/Kho/chung.js', 'client/src/pages/Kho/XemPhieu.jsx'
TI, TM, OD = 'client/src/utils/tramIn.js', 'client/src/pages/TramIn/index.jsx', 'client/src/pages/Orders.jsx'
HL = 'client/src/components/HopLamLai.jsx'
HUY_BAN = "  return tx.run(`UPDATE kho_phieu SET trang_thai = 'huy', ly_do = ?, nguoi_huy = ?, huy_luc = ? WHERE don_hang_id = ? AND su_co = ? AND trang_thai = 'da_duyet'`,"

# (tên, [(file, chuỗi gốc, chuỗi thay, số lần khớp)], mẫu phải thấy trong dòng ✗)
DOT_BIEN = [
  # ── thân yêu cầu + chống bấm hai lần ──
  ('BV-ma-gui', [(DL, "if (!(typeof b.ma_gui === 'string' && MAU_MA_GUI.test(b.ma_gui)))", 'if (false)', 1)], r'✗ A3 '),
  ('BV-chong-trung', [(DL, 'motLan({ ma: b.ma_gui,', 'motLan({ ma: null,', 1)], r'✗ G1 '),
  ('BV-ly-do', [(LL, "    if (!LY_DO[x.ly_do]) return { loi: [400, 'THIEU_LY_DO', 'Chọn lý do cho từng món'] };\n", '', 1)], r'✗ A2 '),
  ('VS-ghi-chu-khoang-trang', [(LL, ".replace(/\\s+/g, ' ').trim().slice(0, GHI_CHU_TOI_DA)", '.slice(0, GHI_CHU_TOI_DA)', 1)], r'✗ (A2|C6) '),
  ('BV-dong-topping', [(LL, 'i.dong_cha_id == null && Number(i.product_id) > 0))) {', 'Number(i.product_id) > 0))) {', 1)], r'✗ A3 '),
  ('BV-don-huy-khi-tao', [(LL, "  if (DON_HONG.includes(o.status)) return huy(409, 'DON_DA_HUY'", "  if (false) return huy(409, 'DON_DA_HUY'", 1)], r'✗ E10b '),
  ('BV-app-chua-nhan', [(LL, "  if (await appChuaNhan(tx, orderId)) return huy(409, 'CHUA_NHAN'", "  if (false) return huy(409, 'CHUA_NHAN'", 1)], r'✗ A5 '),
  ('BV-mon-khong-con-ban', [(LL, "  if (mat) return huy(409, 'MON_KHONG_CON_BAN'", "  if (false) return huy(409, 'MON_KHONG_CON_BAN'", 1)], r'✗ C4b '),
  # ── trần số ly ──
  ('BV-chan-so-ly', [(LL, '+ ? <= i.quantity`', '+ ? <= i.quantity + 99`', 1)], r'✗ G[23] '),
  # ── trừ kho như bán ──
  ('VS-so-ly-tru-nham', [(LL, 'return cha ? [{ ...cha, quantity: Number(d.so_ly) },', 'return cha ? [{ ...cha, quantity: Number(cha.quantity) },', 1)], r'✗ C1b? '),
  ('BV-he-so-co', [(LL, '...(i.dong_cha_id == null ? { co_ma: i.co_ma } : {})', '...{}', 1)], r'✗ C1b? '),
  ('BV-topping', [(LL, '* Number(d.so_ly) }))] : [];', '* Number(d.so_ly) })).slice(0, 0)] : [];', 1)], r'✗ C1b? '),
  ('BV-phieu-gan-don', [(LL, 'donHangId: null,', 'donHangId: l.don_hang_id,', 1)], r'✗ C1b? '),
  ('VS-huy-don-tra-kho', [(BH, HUY_BAN, "  await tx.run(\"UPDATE kho_phieu SET trang_thai = 'huy' WHERE id IN (SELECT phieu_id FROM kho_lam_lai WHERE don_hang_id = ?)\", [orderId]);\n" + HUY_BAN, 1)],
   r'✗ G4 '),
  ('VS-bo-qua-kho-van-tru', [(BH, 'if (await dangBanKhongKiem(tx)) return { bo_qua_kho: true };', 'if (suCo === SU_CO_BAN && await dangBanKhongKiem(tx)) return { bo_qua_kho: true };', 1)],
   r'✗ C2 '),
  ('BV-ghi-bo-qua-kho', [(LL, '[kho.id || null, kho.bo_qua_kho ? 1 : 0,', '[kho.id || null, 0,', 1)], r'✗ C2 '),
  ('BV-chan-huy-phieu-lam-lai', [(KD, "  if (cu?.su_co === 'lam_lai') {", '  if (false) {', 1)], r'✗ G5 '),
  # ── hạn mức dùng nội bộ chung ──
  ('BV-han-muc-chung', [(LL, 'tong + await phatSinh.daDungHanMuc(tx, user.username, luc.slice(0, 10), luc)', 'tong', 1)], r'✗ E[25] '),
  ('BV-han-muc-chung-phieu', [(PS, 'tong + await daDungHanMuc(tx, nguoi, luc.slice(0, 10), luc)', 'tong + await daDungNoiBo(tx, nguoi, luc.slice(0, 10))', 1)], r'✗ E5b '),
  ('VS-han-muc-nhan-hon', [(LL, 'tong == null ? null : tong + await phatSinh', 'tong == null ? null : tong + 1 + await phatSinh', 1)], r'✗ E1 '),
  ('VS-thieu-gia-qua', [(LL, 'const tong = giaDong.some((g) => g == null) ? null : giaDong.reduce((t, g) => t + g, 0);',
                         'const tong = giaDong.reduce((t, g) => t + (g || 0), 0);', 1)], r'✗ E3 '),
  ('BV-chu-lam-lai', [(LL, "const vuot = user.role !== 'owner' && !tinh", 'const vuot = !tinh', 1)], r'✗ E4 '),
  ('BV-het-han-tra-so-ly', [(KD, "AND y.trang_thai = 'cho' AND y.het_han > ?)))", "AND y.trang_thai = 'cho' AND ? IS NOT NULL)))", 1)], r'✗ E8 '),
  ('BV-het-hieu-luc-tra-so-ly', [(KD, "AND y.trang_thai = 'cho' AND y.het_han > ?)))", 'AND y.het_han > ?)))', 1)], r'✗ E10 '),
  # ── duyệt: người được chọn ──
  ('BV-kiem-duyet-chon', [(VD, '  if (!(await csdl.queryOne(`SELECT 1 AS c FROM pos_yeu_cau WHERE id = ? AND ${CHON}`, [id, nguoi, vaiTro]))) {', '  if (false) {', 1)],
   r'✗ E6a '),
  ('BV-hop-chon', [(VD, "WHERE trang_thai = 'cho' AND ${CHON} ORDER BY id`, [luc, nguoi, vaiTro]", "WHERE trang_thai = 'cho' ORDER BY id`, [luc]", 1)], r'✗ E9 '),
  ('BV-tom-tat-chon', [(VD, '\n    AND ${CHON} ORDER BY id`, [...duoc, luc, nguoi, nguoi, vaiTro]', ' ORDER BY id`, [...duoc, luc, nguoi]', 1)], r'✗ E9 '),
  ('BV-duyet-lam-viec', [(VD, "  if (y.loai === 'lam_lai') {", '  if (false) {', 1)], r'✗ E6b '),
  ('BV-duyet-het-hieu-luc', [(VD, "if (['DON_DA_HUY', 'MON_KHONG_CON_BAN'].includes(r.loi?.[1])) return", 'if (false) return', 1)], r'✗ E10c? '),
  ('BV-tu-choi-luot', [(VD, "if (k.y.loai === 'lam_lai') await tx.run(", 'if (false) await tx.run(', 1)], r'✗ E7 '),
  # ── in ──
  ('BV-tram-lenh-lam-lai', [(LL, 'const tram = await H.themLenhLamLai(', 'const tram = false && await H.themLenhLamLai(', 1)], r'✗ B1 '),
  ('VS-to-so-lenh-sau', [(HD, '(m.to_so = ${L}.to_so OR (m.to_so = 0 AND ${L}.to_so >= 0))', '(m.to_so = ${L}.to_so OR m.to_so = 0)', 1)], r'✗ B4b '),
  ('BV-don-app-to-so', [(HD, 'l.${KHONG_GIFT} AND l.to_so >= 0)', 'l.${KHONG_GIFT})', 1)], r'✗ B7 '),
  ('BV-tram-to-lam-lai', [(HD, ': so(l.to_so) < 0 ? await duLieuLamLai(-so(l.to_so)) : await duLieuVe(l.order_id);', ': await duLieuVe(l.order_id);', 1)], r'✗ B2 '),
  ('BV-in-lai-lan', [(HD, 'nguoi, toSo < 0 ? cu : soLanIn]);', 'nguoi, soLanIn]);', 1)], r'✗ B4[cd] '),
  # ── vòng sửa 1 (soát độc lập lần 1) ──
  ('BV-dong-trung', [(LL, "  if (new Set(dong.map((d) => d.dong_id)).size !== dong.length) return", '  if (false) return', 1)], r'✗ A3 '),
  ('BV-nguoi-duyet-sai', [(LL, 'if (vuot && !duyet) return huy(400,', 'if (false) return huy(400,', 1)], r'✗ E2 '),
  ('BV-nguoi-duyet-cai-dat', [(VD, '.filter((n) => tinh.duocDuyet(n.role, cd));', ';', 1)], r'✗ E11 '),
  ('BV-nhat-ky-don', [(LL, '  await ghiNhatKy(orderId, SU_CO, vuot ?', '  if (false) await ghiNhatKy(orderId, SU_CO, vuot ?', 1)], r'✗ (C7|E2c) '),
  ('BV-loai-lam-lai-tram', [(HD, 'for (const loai of await loaiLamLai(tx))', "for (const loai of ['pha_che', 'tem'])", 1)], r'✗ B8 '),
  ('BV-loai-lam-lai-trinh-duyet', [(HD, 'for (const loai of await loaiLamLai({ queryOne }))', "for (const loai of ['pha_che', 'tem'])", 1)], r'✗ B8 '),
  ('BV-dem-lan-trinh-duyet', [(HD, 'to.push({ loai, lan, in_lai: lan > 1 });', 'to.push({ loai, lan: 1, in_lai: false });', 1)], r'✗ (B6c|B8d) '),
  ('BV-tram-dang-bat', [(DL, 'if (id && (await H.docTram()).ma_bam) {', 'if (false) {', 1)], r'✗ B8 '),
  ('BV-su-co-khong-sua', [(KC, "SU_CO_KHONG_SUA = ['ban_hang', 'lam_lai'];", "SU_CO_KHONG_SUA = ['ban_hang'];", 1)], r'✗ A6 '),
  ('VS-xem-phieu-so-rieng', [(XP, '!SU_CO_KHONG_SUA.includes(p.su_co)', "p.su_co !== 'ban_hang'", 1)], r'✗ A6 '),
  # ── vòng sửa 2 (soát độc lập lần 2) ──
  ('VS-dem-lan-moi-loai', [(HD, 'WHERE order_id = ? AND loai = ? AND to_so = ?)`,', "WHERE order_id = ? AND ? <> '' AND to_so = ?)`,", 1)],
   r'✗ (B6c|B6e|B8d) '),
  ('BV-in-chi-luot-da-lam', [(HD, "FROM kho_lam_lai WHERE id = ? AND trang_thai = 'da_lam'\", [id]);\n  const du = l ?",
    'FROM kho_lam_lai WHERE id = ?", [id]);\n  const du = l ?', 1)], r'✗ E2d '),
  ('BV-thieu-hang-truoc-han-muc', [(LL, '  if (thieu) return huy(thieu.status,', '  if (false) return huy(thieu.status,', 1)], r'✗ C3c '),
  ('BV-khong-to', [(LL, 'khong_to: !(await H.loaiLamLai(tx)).length', 'khong_to: false', 1)], r'✗ B8c '),
  ('BV-tram-in-loc-lam-lai', [(TI, 'includes(l.trang_thai) && Number(l.to_so) >= 0;', 'includes(l.trang_thai);', 1)], r'✗ B9 '),
  ('VS-tram-in-loc-rieng', [(TM, 'const cho = lenhChoCuaDon(ds, orderId);',
    "const cho = ds.filter((l) => l.order_id === orderId && ['cho', 'loi'].includes(l.trang_thai));", 1)], r'✗ B9 '),
  ('VS-tram-in-don-cho-rieng', [(TM, 'const donCho = donChoIn(ds).filter(',
    "const donCho = [...new Map(ds.filter((l) => ['cho', 'loi'].includes(l.trang_thai)).map((l) => [l.order_id, l])).values()].filter(", 1)], r'✗ B9 '),
  # ── vòng sửa 3 (soát độc lập lần 3) ──
  ('BV-mon-khi-duyet', [(LL, "  if (mat) return { loi: [409, 'MON_KHONG_CON_BAN', mat] };", "  if (false) return { loi: [409, 'MON_KHONG_CON_BAN', mat] };", 1)], r'✗ E10c '),
  ('BV-het-hieu-luc-mon', [(VD, "['DON_DA_HUY', 'MON_KHONG_CON_BAN'].includes(r.loi?.[1])", "['DON_DA_HUY'].includes(r.loi?.[1])", 1)], r'✗ E10c '),
  ('VS-chan-bill-chua-thu', [(LL, "if (DON_HONG.includes(o.status)) return huy(409, 'DON_DA_HUY',",
    "if (DON_HONG.includes(o.status) || (await tx.queryOne('SELECT payment_status AS p FROM pos_orders WHERE id = ?', [orderId])).p !== 'paid') return huy(409, 'DON_DA_HUY',", 1)],
   r'✗ A8 '),
  ('BV-dai-lam-lai', [(IP, 'dai: `${LAM_LAI} · ${don.lam_lai.nguoi} · ${gioDon(don)}`, ', '', 1)], r'✗ (B6b|B4d) '),
  ('BV-nut-app-chua-nhan', [(OD, '&& !choNhan(selectedOrder) && (', '&& (', 1)], r'✗ A7 '),
  ('BV-in-chi-ly-lam-lai', [(HD, 'const items = lyLamLai(dong, ve.order.items);', 'const items = ve.order.items;', 1)], r'✗ (B6a|B2) '),
  ('BV-tem-lam-lai', [(IP, "const dau = don?.lam_lai ? cat([LAM_LAI, lyDoLamLai(don, m)].filter(Boolean).join(' · ')) : dauDon;", 'const dau = dauDon;', 1)],
   r'✗ (B6b|B2) '),
  ('BV-phieu-pha-che-lam-lai', [(IP, "chan: 'Không thu thêm tiền' }", "chan: '' }", 1)], r'✗ B6b '),
  # ── vòng sửa 4 (soát độc lập lần 4 — chat soát thay) ──
  ('BV-xep-lenh-khi-tram-bat', [(DL, 'const xep = await H.xepLenhLamLaiChuaIn(id, req.user.username);', 'const xep = null;', 1)], r'✗ B10b '),
  ('VS-xep-lenh-ca-luot-da-in', [(HD, "if (!l || await queryOne('SELECT 1 AS c FROM pos_lenh_in WHERE order_id = ? AND to_so = ? LIMIT 1', [l.don_hang_id, -id])) return null;",
    'if (!l) return null;', 1)], r'✗ B10c '),
  ('BV-xep-chi-luot-da-lam', [(HD, "FROM kho_lam_lai WHERE id = ? AND trang_thai = 'da_lam'\", [id]);\n  if (!l || await",
    'FROM kho_lam_lai WHERE id = ?", [id]);\n  if (!l || await', 1)], r'✗ B10c '),
  ('BV-chua-in', [(LL, 'chua_in: !!Number(l.chua_in) }))', 'chua_in: false }))', 1)], r'✗ B10a '),
  ('VS-nut-in-chua-in', [(CL, '(!tram || !!l.chua_in)', '!tram', 1)], r'✗ A4b '),
  ('BV-nut-in-khoa', [(HL, "nut('In', () => inLuot(l.id), false, dang)", "nut('In', () => inLuot(l.id))", 1)], r'✗ A4b '),
  ('VS-tram-in-loc-thu-trong-vi-tu', [(TI, 'includes(l.trang_thai) && Number(l.to_so) >= 0;', "includes(l.trang_thai) && Number(l.to_so) >= 0 && l.nguon !== 'thu';", 1)], r'✗ B9 '),
  ('VS-doi-soat-mot-ngay', [(LL, 'ORDER BY l.luc, d.id`, [tu, den]);', 'ORDER BY l.luc, d.id`, [den, den]);', 1)], r'✗ F6 '),
  ('VS-doi-soat-bien-dau', [(LL, "substr(l.luc, 1, 10) BETWEEN ? AND ? ORDER BY l.luc, d.id", "substr(l.luc, 1, 10) BETWEEN date(?, '+1 day') AND ? ORDER BY l.luc, d.id", 1)], r'✗ F6 '),
  # ── hộp làm lại ở quầy (phép thuần) ──
  ('VS-tran-so-ly-khach', [(CL, 'Math.max(1, Math.min(conLamLai(dong), c.so_ly + buoc))', 'Math.max(1, Math.min(Number(dong.so_ly), c.so_ly + buoc))', 1)], r'✗ A4 '),
  ('BV-khac-ghi-chu-khach', [(CL, "(c.ly_do !== 'khac' || !!String(c.ghi_chu || '').trim())", 'true', 1)], r'✗ A4 '),
  # ── Đối soát: khối Hao hụt ──
  ('BV-quyen-doi-soat', [(RP, "router.get('/doi-soat/hao-hut', authenticate, checkPermission('view_reports'), async", "router.get('/doi-soat/hao-hut', authenticate, async", 1)], r'✗ F3 '),
  ('VS-doi-soat-dem-cho-duyet', [(LL, "WHERE l.trang_thai = 'da_lam' AND substr(l.luc, 1, 10)", "WHERE l.trang_thai <> 'tu_choi' AND substr(l.luc, 1, 10)", 1)], r'✗ F[14] '),
  ('VS-doi-soat-lan-lam-lai', [(LL, 'p.su_co NOT IN (?, ?)', "p.su_co NOT IN (?, ? || 'x')", 1)], r'✗ F2 '),
  ('BV-an-gia-von', [(LL, 'l.nguoi, l.luc, l.nguoi_duyet, (SELECT', 'l.nguoi, l.luc, l.nguoi_duyet, l.gia_von, (SELECT', 1)], r'✗ G3b '),
]
BAI = 'thu_LAMLAI1.js'


def ban_sao(thay):
  """Chép server/ + client/src/ ra thư mục tạm, áp các thay thế. Trả (thư mục, lỗi|None)."""
  tmp = tempfile.mkdtemp(prefix='dotbien_lamlai1_')
  shutil.copytree(os.path.join(GOC, 'server'), os.path.join(tmp, 'server'), ignore=shutil.ignore_patterns('node_modules'))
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


def chay_bai(tmp):
  r = subprocess.run(['node', os.path.join(GOC, 'cong_cu', BAI), '--may-chu', os.path.join(tmp, 'server')], cwd=GOC, capture_output=True, text=True, timeout=300)
  return r, re.sub(r'\x1b\[\d+m', '', (r.stdout or '') + (r.stderr or ''))


TONG = r'(\d+) đạt · (\d+) hỏng'


def chay(ten, thay, mau):
  tmp, loi = ban_sao(thay)
  try:
    if loi:
      return ten, 'HỎNG', loi
    r, ra = chay_bai(tmp)
    hong = [l.strip() for l in ra.splitlines() if '✗' in l]
    if not re.search(TONG, ra):
      return ten, 'LẠC', 'bài sập (không in dòng tổng): ' + (ra.strip().splitlines()[-1][:160] if ra.strip() else '')
    if r.returncode == 0:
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
    r, ra = chay_bai(tmp)
    m = re.search(TONG, ra)
    return r.returncode == 0 and m is not None and m.group(2) == '0', (m.group(0) if m else ra[-200:])
  finally:
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
  if '--help' in sys.argv or '-h' in sys.argv:
    print(__doc__); sys.exit(0)
  if '--liet-ke' in sys.argv:
    for d in DOT_BIEN: print(f'{d[0]:32} · mẫu {d[2]}')
    sys.exit(0)
  ten = [a for a in sys.argv[1:] if not a.startswith('--')]
  lam = [d for d in DOT_BIEN if not ten or d[0] in ten]
  if ten and len(lam) != len(set(ten)):
    print('✗ tên lạ: ' + ', '.join(sorted(set(ten) - {d[0] for d in lam}))); sys.exit(2)
  ok, tom = doi_chung()
  print(f'ĐỐI CHỨNG {BAI} (bản sao chưa đột biến): {"xanh" if ok else "ĐỎ"} — {tom}')
  if not ok:
    print('✗ đối chứng đỏ — kết quả đột biến vô nghĩa'); sys.exit(2)
  with ThreadPoolExecutor(max_workers=4) as ex:
    kq = list(ex.map(lambda d: chay(*d), lam))
  for t, tt, ly in kq: print(f'  {tt:5} {t:32} {ly}')
  bat = sum(1 for _, tt, _ in kq if tt == 'BẮT')
  print(f'\nĐỘT BIẾN LAM-LAI-1: {bat}/{len(kq)} bị bắt')
  sys.exit(0 if bat == len(kq) else 1)
